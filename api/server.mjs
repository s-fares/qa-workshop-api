import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

export const seedProducts = [
  { id: 'keyboard', name: 'Keyboard', price: 150, stock: 10 },
  { id: 'mouse', name: 'Mouse', price: 80, stock: 20 },
  { id: 'monitor', name: 'Monitor', price: 1200, stock: 5 },
];
const accounts = { student: 'editor', viewer: 'viewer' };
const ttl = 3600_000;
const maximumBody = 16_384;

class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    Object.assign(this, { status, code, details });
  }
}

function send(res, status, body, headers = {}) {
  res.writeHead(status, {
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...(status === 204 ? {} : { 'Content-Type': 'application/json; charset=utf-8' }),
    ...headers,
  });
  res.end(status === 204 ? undefined : JSON.stringify(body));
}

async function jsonBody(req) {
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) {
    throw new ApiError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Send Content-Type: application/json.');
  }
  const chunks = [];
  let size = 0;
  let tooLarge = false;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maximumBody) tooLarge = true;
    if (!tooLarge) chunks.push(chunk);
  }
  if (tooLarge) throw new ApiError(413, 'BODY_TOO_LARGE', 'The JSON body must be at most 16 KiB.');
  let data;
  try { data = JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw new ApiError(400, 'INVALID_JSON', 'The request body must contain valid JSON.'); }
  if (!data || Array.isArray(data) || typeof data !== 'object') {
    throw new ApiError(400, 'INVALID_BODY', 'The request body must be a JSON object.');
  }
  return data;
}

function validateProduct(data, partial = false) {
  const errors = [];
  const keys = Object.keys(data);
  for (const field of keys) {
    if (!['name', 'price', 'stock'].includes(field)) errors.push({ field, message: 'Unknown or immutable field.' });
  }
  if (keys.length === 0) errors.push({ field: 'body', message: 'Provide at least one product field.' });
  if (!partial || Object.hasOwn(data, 'name')) {
    if (typeof data.name !== 'string' || data.name.trim().length < 1 || data.name.trim().length > 80) {
      errors.push({ field: 'name', message: 'Name must contain 1 to 80 characters.' });
    }
  }
  if (!partial || Object.hasOwn(data, 'price')) {
    if (typeof data.price !== 'number' || !Number.isFinite(data.price) || data.price < 0 || data.price > 1_000_000) {
      errors.push({ field: 'price', message: 'Price must be a number from 0 to 1000000.' });
    }
  }
  if (!partial || Object.hasOwn(data, 'stock')) {
    if (!Number.isSafeInteger(data.stock) || data.stock < 0 || data.stock > 1_000_000) {
      errors.push({ field: 'stock', message: 'Stock must be an integer from 0 to 1000000.' });
    }
  }
  if (errors.length) throw new ApiError(400, 'VALIDATION_ERROR', 'Product validation failed.', errors);
  return { ...data, ...(Object.hasOwn(data, 'name') ? { name: data.name.trim() } : {}) };
}

function allow(req, methods) {
  if (!methods.includes(req.method)) {
    const error = new ApiError(405, 'METHOD_NOT_ALLOWED', `Use ${methods.join(' or ')}.`);
    error.allow = methods.join(', ');
    throw error;
  }
}

export function createWorkshopServer({ now = Date.now } = {}) {
  // Each token owns its own product collection. Parallel students cannot alter one another's data.
  const sessions = new Map();
  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      const path = url.pathname;
      for (const [token, session] of sessions) if (session.expiresAt <= now()) sessions.delete(token);

      const assets = {
        '/openapi.json': ['openapi.json', 'application/json; charset=utf-8'],
        '/docs': ['public/docs.html', 'text/html; charset=utf-8'],
      };
      if (Object.hasOwn(assets, path)) {
        allow(req, ['GET']);
        const [file, contentType] = assets[path];
        const content = await readFile(new URL(file, import.meta.url));
        res.writeHead(200, { 'Content-Type': contentType, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
        return res.end(content);
      }
      if (path === '/') {
        allow(req, ['GET']);
        return send(res, 200, { service: 'qa-workshop-api', docs: '/docs', health: '/api/health' });
      }
      if (path === '/api/health') {
        allow(req, ['GET']);
        return send(res, 200, { status: 'ok', service: 'qa-workshop-api' });
      }
      if (path === '/api/auth/login') {
        allow(req, ['POST']);
        const { username, password } = await jsonBody(req);
        if (typeof username !== 'string' || !Object.hasOwn(accounts, username) || password !== 'workshop123') {
          throw new ApiError(401, 'INVALID_CREDENTIALS', 'Use a valid workshop account.');
        }
        const token = randomUUID();
        const user = { username, role: accounts[username] };
        sessions.set(token, { user, products: structuredClone(seedProducts), expiresAt: now() + ttl });
        return send(res, 200, { token, tokenType: 'Bearer', expiresIn: ttl / 1000, user });
      }
      if (path !== '/api/products' && !/^\/api\/products\/[^/]+$/.test(path) && path !== '/api/reset') {
        throw new ApiError(404, 'NOT_FOUND', 'This endpoint does not exist.');
      }
      const token = /^Bearer (\S+)$/.exec(req.headers.authorization || '')?.[1];
      const session = sessions.get(token);
      if (!session) throw new ApiError(401, 'UNAUTHORIZED', 'A valid Bearer token is required.');
      if (req.method !== 'GET' && session.user.role !== 'editor') {
        throw new ApiError(403, 'FORBIDDEN', 'The viewer account cannot change products.');
      }
      if (path === '/api/reset') {
        allow(req, ['POST']);
        session.products = structuredClone(seedProducts);
        return send(res, 200, { message: 'Your workspace was reset.', count: session.products.length });
      }
      if (path === '/api/products') {
        allow(req, ['GET', 'POST']);
        if (req.method === 'POST') {
          const product = { id: randomUUID(), ...validateProduct(await jsonBody(req)) };
          session.products.push(product);
          return send(res, 201, product, { Location: `/api/products/${product.id}` });
        }
        const q = (url.searchParams.get('q') || '').toLowerCase();
        const sort = url.searchParams.get('sort') || 'name';
        if (!['name', 'price-asc', 'price-desc'].includes(sort)) {
          throw new ApiError(400, 'INVALID_QUERY', 'Sort must be name, price-asc or price-desc.');
        }
        const products = session.products.filter(p => p.name.toLowerCase().includes(q));
        products.sort(sort === 'name' ? (a, b) => a.name.localeCompare(b.name)
          : (a, b) => sort === 'price-asc' ? a.price - b.price : b.price - a.price);
        return send(res, 200, { items: products, total: products.length });
      }
      allow(req, ['GET', 'PUT', 'PATCH', 'DELETE']);
      const id = path.split('/').at(-1);
      const index = session.products.findIndex(p => p.id === id);
      if (index < 0) throw new ApiError(404, 'PRODUCT_NOT_FOUND', 'This product does not exist in your workspace.');
      if (req.method === 'GET') return send(res, 200, session.products[index]);
      if (req.method === 'PUT') {
        const replacement = validateProduct(await jsonBody(req));
        session.products[index] = { id: session.products[index].id, ...replacement };
        return send(res, 200, session.products[index]);
      }
      if (req.method === 'PATCH') {
        const updates = validateProduct(await jsonBody(req), true);
        session.products[index] = { ...session.products[index], ...updates };
        return send(res, 200, session.products[index]);
      }
      session.products.splice(index, 1);
      return send(res, 204);
    } catch (error) {
      const status = error instanceof ApiError ? error.status : 500;
      if (status === 500) console.error(error);
      send(res, status, { error: {
        code: error.code || 'INTERNAL_ERROR',
        message: status === 500 ? 'An unexpected error occurred.' : error.message,
        ...(error.details ? { details: error.details } : {}),
      } }, error.allow ? { Allow: error.allow } : {});
    }
  });
  server.requestTimeout = 15_000;
  return server;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT || 3001);
  const host = process.env.HOST || '127.0.0.1';
  const server = createWorkshopServer();
  server.on('error', error => { console.error(`Cannot start workshop API: ${error.message}`); process.exitCode = 1; });
  server.listen(port, host, () => console.log(`Workshop API: http://${host}:${server.address().port} (docs: /docs)`));
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => {
    server.close();
    server.closeAllConnections();
  });
}

const newman = require('newman');
const path = require('node:path');
const fs = require('node:fs');

const reports = path.resolve(__dirname, '../reports/newman');
fs.mkdirSync(reports, { recursive: true });
const collection = JSON.parse(fs.readFileSync(path.join(__dirname, 'http-methods.postman_collection.json'), 'utf8'));
collection.variable.find(variable => variable.key === 'baseUrl').value = process.env.WORKSHOP_BASE_URL || 'http://127.0.0.1:3001';

newman.run({
  collection,
  reporters: ['cli', 'json'],
  reporter: { json: { export: path.join(reports, 'http-methods.json') } },
  timeoutRequest: 5000,
}, (error, summary) => {
  if (error) { console.error(error.message); process.exitCode = 1; return; }
  process.exitCode = summary.run.failures.length ? 1 : 0;
});

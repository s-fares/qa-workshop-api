# Postman and Newman examples

Import **http-methods.postman_collection.json** into Postman. It is the only
collection; its baseUrl variable defaults to http://127.0.0.1:3001. No environment
file is needed. From the workshop root, start the API with `npm start`.

Run requests in order:

1. GET products: its pre-request script logs in and saves a fresh token.
2. POST a product: saves the returned productId.
3. PUT replacement product: sends name, price and stock using that ID.
4. DELETE the product: deletes that same ID.

Authentication is inherited from the collection's Bearer token variable.
Rerunning GET creates a fresh workspace; rerun POST before PUT or DELETE.
The setup scripts only manage variables. There are **no pm.test assertions**;
students write the 14 scenarios in `../WORKSHOP_TEST_CASES.md` themselves.

## Newman

From the workshop root, run `npm run test:postman`. It starts and stops a temporary
API automatically. No global Newman installation is needed.

To use an already-running API instead, run `npm test` from this folder. The
runner accepts WORKSHOP_BASE_URL, defaulting to http://127.0.0.1:3001.
The JSON report is `../reports/newman/http-methods.json`.

Newman reports request and script failures. Until students add assertions,
a successful run does not check expected status codes or response data.
Keep collection format 2.1 when exporting for the pinned Newman 6.2.1.

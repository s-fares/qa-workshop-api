# API Workshop Student Test Cases

Implement **10 happy paths** and **4 sad paths** using Postman/Newman or Karate.
The supplied files demonstrate GET, POST, PUT and DELETE syntax only. Students
must write the assertions and scenarios below themselves.

## Setup and independence

- Base URL for manual work: `http://127.0.0.1:3001` after `npm start`.
- Obtain a fresh token for each scenario with `POST /api/auth/login` and a JSON
  body containing `username` and `password`.
- Editor account: `student` / `workshop123`. Read-only account: `viewer` /
  `workshop123`. These are dummy classroom credentials.
- Send `Authorization: Bearer <token>` on product and reset requests, and
  `Content-Type: application/json` when sending JSON bodies.
- Each login creates separate data. Reuse that token within the scenario.
- Capture server-generated product IDs. Create your own products for update and
  delete scenarios rather than depending on another test.

Fresh seed data:

| ID | Name | Price in MAD | Stock |
| --- | --- | --- | --- |
| keyboard | Keyboard | 150 | 10 |
| mouse | Mouse | 80 | 20 |
| monitor | Monitor | 1200 | 5 |

## Ten happy paths

| ID | Scenario | Preconditions and requests | Expected result |
| --- | --- | --- | --- |
| TC01 | Login with valid credentials | POST `/api/auth/login` with the student account. | 200; a nonempty string token, tokenType `Bearer`, expiresIn `3600`, and user role `editor`. The token can access the product list. |
| TC02 | List the products | Login, then GET `/api/products`. | 200; `items` contains three seed products and `total` is 3. Each product has a string id/name, numeric price and integer stock. |
| TC03 | Retrieve one product | Login, then GET `/api/products/keyboard`. | 200; id `keyboard`, name `Keyboard`, price 150 and stock 10. |
| TC04 | Search without case sensitivity | Login, then GET `/api/products?q=MOUSE`. | 200; total 1; the only result is Mouse, priced at 80 MAD. |
| TC05 | Sort by ascending price | Login, then GET `/api/products?sort=price-asc`. | 200; all three seed products remain, with prices `[80, 150, 1200]`. |
| TC06 | Sort by descending price | Login, then GET `/api/products?sort=price-desc`. | 200; all three seed products remain, with prices `[1200, 150, 80]`. |
| TC07 | Create and retrieve a product | Login. POST `/api/products` with name `Workshop headphones`, price 250 and stock 5. Capture its id and GET `/api/products/{id}`. | POST returns 201 and a Location header pointing to the new product. GET returns 200 with the same id, name, price and stock. The product count is now 4. |
| TC08 | Replace a product with PUT | Login and create a product. PUT `/api/products/{id}` with name `Updated headphones`, price 275 and stock 8. Then retrieve it. | PUT and GET return 200. All three editable fields contain the replacement values. The existing id stays unchanged and no extra product is created. |
| TC09 | Delete a product | Login and create a product. DELETE `/api/products/{id}`, then GET the same id. | DELETE returns 204 with an empty body. The following GET returns 404 with `PRODUCT_NOT_FOUND`, confirming deletion. Only the seed products remain. |
| TC10 | Reset the workspace | Login, create a product and delete the seed keyboard. POST `/api/reset`, then GET `/api/products`. | Reset returns 200 with count 3. The original three seed products and values return. The newly created product is absent, and the same token still works. |

## Four sad paths

| ID | Scenario | Preconditions and requests | Expected result |
| --- | --- | --- | --- |
| TC11 | Access products without a token | GET `/api/products` with no Authorization header. | 401; error code `UNAUTHORIZED`; no product data is returned. |
| TC12 | Create a product with a negative price | Login. POST `/api/products` with name `Invalid product`, price -1 and stock 5. Retrieve the list afterward. | 400; `VALIDATION_ERROR`; details include a `price` field error. The product count and seed data are unchanged. |
| TC13 | Send an incomplete PUT replacement | Login and create a product. PUT `/api/products/{id}` with only `price: 275`, omitting name and stock. Retrieve it afterward. | 400; `VALIDATION_ERROR`; details include name and stock errors. None of the existing product fields change. PUT requires every editable field. |
| TC14 | Create a product as a viewer | Login as viewer, then POST a valid product to `/api/products`. Retrieve the viewer's list afterward. | 403; error code `FORBIDDEN`. The viewer still has exactly the three seed products. |

## Submission requirements

For every scenario, provide preconditions, requests, expected status/body and
meaningful assertions. Check both the HTTP status and the relevant response data.
For rejected writes, verify that stored data did not change. Keep scenarios
independent and clean up any created products when appropriate.

PUT is a full replacement of name, price and stock. PATCH remains available for
partial updates, but the four-method examples intentionally use PUT.

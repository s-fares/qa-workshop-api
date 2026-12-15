Feature: GET POST PUT DELETE examples

Background:
  # Setup: obtain a token for an isolated workspace.
  * url baseUrl
  Given path 'api', 'auth', 'login'
  And request { username: 'student', password: 'workshop123' }
  When method post
  Then status 200
  * def token = response.token
  * configure headers = { Authorization: '#("Bearer " + token)' }

Scenario: Four HTTP method examples
  # GET: list products.
  Given path 'api', 'products'
  When method get
  Then status 200

  # POST: create a product and save its ID.
  Given path 'api', 'products'
  And request { name: 'Example headphones', price: 250, stock: 5 }
  When method post
  Then status 201
  * def productId = response.id

  # PUT: replace all editable fields while preserving the ID.
  Given path 'api', 'products', productId
  And request { name: 'Updated headphones', price: 275, stock: 8 }
  When method put
  Then status 200

  # DELETE: remove the example product.
  Given path 'api', 'products', productId
  When method delete
  Then status 204

# Karate HTTP method examples

The only example feature is
`src/test/resources/workshop/http-methods.feature`. Its Background logs in;
its single scenario demonstrates GET, POST, PUT and DELETE with basic status
checks. POST captures the product ID for PUT and DELETE. There are no completed
student scenarios; implement those in `../WORKSHOP_TEST_CASES.md`.

Use JDK 17+ and Maven 3.8+. From the workshop root:

```bash
npm run test:karate
```

The command starts a temporary API, runs Maven offline using the included cache,
and stops the API. For a source-only copy, populate the cache online before
class with `npm run test:karate:online`.

`src/test/resources/karate-config.js` supplies the base URL and timeouts.
`src/test/java/workshop/WorkshopTest.java` is the JUnit entry point and discovers
features under `classpath:workshop`. The Maven configuration pins Karate 1.5.2.
Keep these support files when adding your scenarios.

HTML report: `target/karate-reports/karate-summary.html`.
JUnit reports: `target/surefire-reports/`.

For raw Maven, first start the manual API on port 3001. From the workshop root:

```bash
mvn -o -f karate/pom.xml -Dmaven.repo.local=.maven-repository test
```

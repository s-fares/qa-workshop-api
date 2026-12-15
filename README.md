# API automation workshop

A local practice API with **one Postman collection** and **one Karate feature**.
Each demonstrates GET, POST, PUT and DELETE. The previous completed test suites
have been removed. Students implement the **10 happy paths and 4 sad paths** in
[WORKSHOP_TEST_CASES.md](WORKSHOP_TEST_CASES.md).


Before class, follow [STUDENT_SETUP.md](STUDENT_SETUP.md) for installation links,
Windows/macOS setup, offline preparation and Jenkins prerequisites.
After writing your tests, follow [JENKINS_JOB_SETUP.md](JENKINS_JOB_SETUP.md)
to run them manually and on a schedule.

## Start the API

From the `api-workshop` folder:

```bash
npm start
```

API: http://127.0.0.1:3001 — endpoint reference: http://127.0.0.1:3001/docs.
Stop with Ctrl+C. The API needs Node.js 20+ and no dependency installation.

## Postman

Import only `postman/http-methods.postman_collection.json`. No environment file
is required. Start the API, then run the four requests in order: **GET → POST →
PUT → DELETE**. The GET pre-request script logs in; POST saves the product ID.
Rerunning GET starts a fresh workspace. The collection includes request examples
and setup scripts, with no completed test assertions.

## Karate and Newman

Run these commands from the workshop root:

```bash
npm run test:postman
npm run test:karate
npm test
```

Each command starts a temporary API on a free port and stops it afterward.
`npm test` runs the four-request Postman example, then the single Karate example.
Karate checks basic response statuses; students add the full scenario assertions.
Newman reports request/script failures, but has no assertions until students add
them. Its success alone does not validate the API response data.

Karate needs **JDK 17+ and Maven 3.8+** on PATH. The classroom ZIP includes Newman
packages and `.maven-repository/`, and Karate runs Maven offline by default.
Node, Java, Maven and the optional Postman desktop app must be installed before
class on Windows and macOS. Extract the full ZIP before running it.

## Accounts and data

| Username | Password | Access |
| --- | --- | --- |
| student | workshop123 | Read, create, update, delete and reset |
| viewer | workshop123 | Read only |

These are dummy classroom accounts. Each login creates its own workspace with
Keyboard (150 MAD), Mouse (80 MAD) and Monitor (1200 MAD). Reuse that login's
Bearer token throughout a request chain. Tokens expire after 60 minutes;
restarting the API discards all data. `POST /api/reset` restores your seed data.
PUT requires name, price and stock; PATCH remains available for partial updates.

## Reports

- Newman: `reports/newman/http-methods.json`.
- Karate: `karate/target/karate-reports/karate-summary.html`.
- JUnit: `karate/target/surefire-reports/`.

## Preparing a source-only copy

While connected, run:

```bash
npm run setup:postman
npm run test:karate:online
npm test
```

Copy the whole folder, including `postman/node_modules/` and
`.maven-repository/`, for offline use. Rehearse on the classroom machines with
the internet disconnected. Keep the pinned versions during the workshop.

If PowerShell blocks `npm.ps1`, use Command Prompt or run
`node scripts/run-api-suite.mjs all`. If port 3001 is occupied, stop the previous
manual API; the automatic runners select a free port. If requests return 401,
run GET again in the Postman example to obtain a fresh token and restart the chain.

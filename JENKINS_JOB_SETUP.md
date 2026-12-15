# Run your API tests on a Jenkins schedule

Follow [STUDENT_SETUP.md](STUDENT_SETUP.md) first. This exercise creates one
**Freestyle job** that runs your finished Postman/Newman and Karate tests from
your existing local project folder.

## 1. Make sure Jenkins will run your latest tests

- Export your completed Postman collection as **Collection v2.1**, replacing
  `postman/http-methods.postman_collection.json`. The Newman runner reads this
  exact file; edits saved only inside Postman will not reach Jenkins.
- Include your Postman assertions using `pm.test` and save your Karate scenarios
  under `karate/src/test/resources/workshop/`. Features tagged `@ignore` are skipped.
- From the project root, run `npm test` and fix any failures first.
- Keep `postman/node_modules/` and `.maven-repository/` from the preparation step.

The test command starts and stops its own temporary API. No separate `npm start`
is needed. Jenkins must run under a user who can access the project and find
Node/npm, Java 21 and Maven on PATH.

## 2. Create the job

1. Start Jenkins and open [localhost:8080](http://localhost:8080).
2. Select **New Item**, name it `api-workshop-tests`, select **Freestyle project**,
   then click **OK**.
3. Leave **Source Code Management** set to **None**: this exercise uses the
   local folder you already prepared. Save/export changes there before each run.
4. Leave concurrent builds disabled so two runs do not overwrite the same reports.
5. Under **Build Steps**, click **Add build step** and choose the option below
   for your operating system.

### Windows: Execute Windows batch command

Replace `YOUR_NAME` and adjust the folder if you cloned the project elsewhere:

```bat
cd /d "C:\Users\YOUR_NAME\Documents\Projects\api-workshop" || exit /b 1
call npm test
exit /b %ERRORLEVEL%
```

### macOS: Execute shell

Adjust the folder if your project is elsewhere:

```sh
cd "$HOME/Documents/Projects/api-workshop" || exit 1
npm test
```

These commands run both tools. For separate jobs, replace `npm test` with
`npm run test:postman` or `npm run test:karate` (keep `call` on Windows).

## 3. Try a manual build

Click **Save**, then **Build Now**. Open the build number and **Console Output**.
Expect your Postman assertions and Karate scenarios to pass, ending with
`Finished: SUCCESS`. Failed assertions should produce `Finished: FAILURE`.

To check that failures reach Jenkins, temporarily break one assertion, save or
export it, build again, then restore it and confirm the next build passes.
With the combined command, a Newman failure stops the run before Karate starts.

## 4. Add the schedule

Open **Configure → Build Triggers → Build periodically** and enter:

```text
H/5 * * * *
```

Click **Save**. Jenkins will schedule a build every five minutes, using a
starting minute based on the job name. It does not necessarily run immediately
after saving. Keep Jenkins running and the computer awake.

For a daily schedule during the 09:00 hour, use `H 9 * * *` instead. Times follow
the Jenkins server's timezone. These schedules run regardless of code changes.
Uncheck **Build periodically** when you finish the exercise.

See the [official Jenkins cron syntax](https://www.jenkins.io/doc/book/pipeline/syntax/#jenkins-cron-syntax).

## 5. Read the results

Use **Console Output** for each build's status and assertion failures. Generated
files are in your **local project folder**, because the build command changes
to that folder:

| Tool | Report |
| --- | --- |
| Newman | `reports/newman/http-methods.json` |
| Karate | `karate/target/karate-reports/karate-summary.html` |

Open the Karate HTML report locally. Files are overwritten by later runs;
Jenkins retains each build's console log according to its retention settings.

If Jenkins reports a missing command, restart it from the same terminal
environment where `node --version`, `java -version` and `mvn -version` work.
If dependencies are missing, repeat the online preparation in STUDENT_SETUP.md
under the same user and in the same project folder used by the job.

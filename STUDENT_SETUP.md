# Student setup: Postman, Karate and Jenkins

Complete this setup **before the session, while you have internet access**.
The workshop uses a local API, Postman/Newman, Karate and scheduled Jenkins jobs.

## 1. Install these tools

| Tool | Workshop version | Official installation link | Purpose |
| --- | --- | --- | --- |
| Postman desktop app | Current desktop release | [Download Postman](https://www.postman.com/downloads/) | Write and run API requests and tests |
| Node.js and npm | Node.js **22 LTS** | [Download Node.js](https://nodejs.org/en/download/) — select version 22 | Run the API and Newman |
| Eclipse Temurin JDK | **21 LTS**, package type **JDK** | [Download Java 21](https://adoptium.net/temurin/releases/?version=21) | Run Karate and Jenkins |
| Apache Maven | **3.9 or newer in the 3.x series** | [Download Maven](https://maven.apache.org/download.cgi) · [Installation guide](https://maven.apache.org/install.html) | Build and run Karate |
| Visual Studio Code | Current release | [Download VS Code](https://code.visualstudio.com/download) | Edit the project files |
| Git | Current release; optional if using a ZIP | [Install Git](https://git-scm.com/install/) | Clone the workshop repository |
| Jenkins | **LTS**, Generic Java package `.war` | [Download Jenkins](https://www.jenkins.io/download/) | Schedule automated runs |

Install Jenkins on your computer if you will create jobs yourself. If the
instructor demonstrates Jenkins on their computer only, you can skip that part.

Use Java **21** for this session. The Karate project targets Java 17 bytecode,
which Java 21 can run; current Jenkins requires Java 21 or 25.
See the [Jenkins Java support policy](https://www.jenkins.io/doc/book/platform-information/support-policy-java/).

### Windows installation

1. Install Node.js 22 using its Windows `.msi` installer; include npm and PATH support.
2. Install Temurin JDK 21 using its Windows `.msi` installer. Enable the
   `JAVA_HOME` and PATH options if offered. `JAVA_HOME` must point to the JDK
   folder, not its `bin` folder.
3. Download Maven's **binary ZIP**, extract it, and move/rename the extracted
   folder to `C:\Tools\maven`. Confirm that `C:\Tools\maven\bin\mvn.cmd` exists.
4. Open **Edit environment variables for your account**, edit `Path`, and add
   `C:\Tools\maven\bin`. If the Java installer did not configure Java, also set
   `JAVA_HOME` to your installed JDK 21 folder and add `%JAVA_HOME%\bin` to Path.
5. Install Postman, VS Code and, if cloning, Git using their Windows installers.
6. Close and reopen your terminal before checking the commands below.

Use **Command Prompt** for the npm commands in this guide. This avoids the
PowerShell `npm.ps1` execution-policy issue without changing your policy.
If using PowerShell, use `npm.cmd` instead of `npm` when that issue occurs.

### macOS installation

1. Install Node.js 22 using its macOS `.pkg` installer.
2. Install Temurin JDK 21 using its macOS `.pkg` installer. Choose **aarch64/ARM64**
   for Apple Silicon, or **x64** for an Intel Mac.
3. Download Maven's **binary archive**, extract it, and move/rename the extracted
   folder to `~/Tools/maven`. Confirm that `~/Tools/maven/bin/mvn` exists.
4. Add these lines to `~/.zshrc` using your editor:

   ```bash
   export JAVA_HOME=$(/usr/libexec/java_home -v 21)
   export PATH="$JAVA_HOME/bin:$HOME/Tools/maven/bin:$PATH"
   ```

5. Reload the terminal configuration:

   ```bash
   source ~/.zshrc
   ```

6. Install Postman and VS Code using their macOS downloads. For Git, follow
   the official macOS installation instructions linked above if it is missing.

## 2. Verify the installation

Open a new terminal and run:

```bash
node --version
npm --version
java -version
javac -version
mvn -version
git --version
```

Expect Node **v22.x**, Java and javac **21.x**, and Maven **3.9+** in the 3.x
series. Maven's output must also show Java **21**. npm is installed with Node.
Skip the Git check if you are using a ZIP. Resolve any command-not-found errors
before the session.

## 3. Get the project and prepare dependencies

Clone the [workshop repository](https://github.com/s-fares/qa-workshop-api)
into a folder named `api-workshop` so the paths in these guides match:

```bash
git clone https://github.com/s-fares/qa-workshop-api.git api-workshop
cd api-workshop
```

Alternatively, download the repository ZIP, extract it, and open a terminal in
the extracted folder containing `package.json`. Do not run commands inside the ZIP.

**For a fresh clone or a repository ZIP**, run these commands in order while online:

```bash
npm run setup:postman
npm run test:karate:online
npm test
```

The first command installs the pinned Newman dependency. The second downloads
Karate and Maven dependencies into the project's `.maven-repository/` folder.
The final command runs both examples using the local dependency cache.
The runners start and stop a temporary API automatically.

Git excludes `postman/node_modules/` and `.maven-repository/`, so **cloning alone
does not prepare an offline computer**. A classroom ZIP supplied separately by
the instructor may already include these folders. Keep both folders on your
computer after setup; do not commit them to the repository.

## 4. Prepare Postman

Start the API from the project root:

```bash
npm start
```

Leave that terminal open. Open the [local API reference](http://127.0.0.1:3001/docs)
in your browser, then in the Postman desktop app:

1. Complete any first-launch prompts while online.
2. Import `postman/http-methods.postman_collection.json`. No environment file is needed.
3. Confirm the collection's `baseUrl` is `http://127.0.0.1:3001`.
4. Run **GET → POST → PUT → DELETE** in that order, or use the collection runner.

GET's pre-request script logs in and saves a token; POST captures the product ID.
Rerunning GET creates a fresh workspace, so restart the request chain afterward.
Expected method responses are **200, 201, 200 and 204** respectively.
The supplied Postman scripts manage setup variables; students add the assertions.

Stop the manual API with **Ctrl+C** when finished.

## 5. Prepare Karate

From the project root:

```bash
npm run test:karate
```

Expect **one passing example scenario**. This command starts its own API and
runs Maven offline; a separate `npm start` is not needed.

- Example: `karate/src/test/resources/workshop/http-methods.feature`.
- Report: `karate/target/karate-reports/karate-summary.html`.
- Student exercises: [WORKSHOP_TEST_CASES.md](WORKSHOP_TEST_CASES.md).

## 6. Prepare Jenkins

Download the **LTS Generic Java package (.war)** from the Jenkins link above.
Save it as `jenkins.war` in a separate folder **outside the workshop repository**.
Open a terminal in that folder and run:

```bash
java -jar jenkins.war --httpPort=8080
```

Open [Jenkins on localhost:8080](http://localhost:8080), then:

1. Unlock Jenkins using the initial password and file location shown in the terminal.
2. Complete the setup wizard and create your login while online.
3. Install the suggested plugins before class. If using Jenkinsfiles, confirm
   **Pipeline** and **Pipeline: Declarative** are installed.
4. Confirm that you can sign in and create a **Freestyle project**. This is enough
   for the workshop's simple scheduled command runs.

See the [official WAR setup instructions](https://www.jenkins.io/doc/book/installing/war-file/).
Keep the terminal open while Jenkins is running. To stop it, press **Ctrl+C**;
use the same folder and command to start it again later.

The workshop job will run `npm test` from the prepared project folder. Run
Jenkins under the same user and terminal environment where Node, Java and Maven
work, so its jobs can find those tools and access the local dependency cache.
Keep the computer awake and Jenkins running for scheduled builds.

## 7. Final check before class

- [ ] All tool version commands work; Maven uses Java 21.
- [ ] The project is extracted or cloned, and dependency preparation is complete.
- [ ] `npm test` completes successfully with Wi-Fi disconnected.
- [ ] The imported Postman collection runs against the local API while offline.
- [ ] Jenkins starts, you can log in, and its required plugins are already installed.
- [ ] You have your charger and can keep the computer awake during the scheduling exercise.

You do not need a global Newman installation or a separate Karate application:
the project supplies Newman through npm and Karate through Maven.

## After writing your test cases

Follow [JENKINS_JOB_SETUP.md](JENKINS_JOB_SETUP.md) to create a Jenkins job,
run your completed tests and schedule automatic builds.

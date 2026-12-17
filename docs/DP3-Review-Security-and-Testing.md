# DP3 – Review of Security and Testing

| | |
|---|---|
| **Student** | Yusuf Ozturk |
| **Project** | Storyboord (private project) – https://github.com/yusufoz61/storyboord |
| **Stack** | Vue 3 + TypeScript (frontend) · Spring Boot 4 / Java 25 (backend) · GitHub Actions · Docker · Render |
| **Learning outcomes** | Design & Realisation (OR1, OR4) · Analyse & Advise (AA2, AA4) |
| **Date** | December 2026 |

---

## 1. Introduction

In an earlier sprint I built a CI/CD pipeline for my project. I got feedback on it. In this document I show, step by step, how I used that feedback to improve my **testing** and **security**.

For every step I write:

- **What I did** – the change, with a short piece of code.
- **Result** – the proof that it works (screenshot or test output).

At the end I reflect on what I learned.

---

## 2. Starting point: feedback on my CI/CD

*Table 1 – Feedback on my CI/CD and what I did with it*

| # | Feedback | Action point | Status | Where |
|---|---|---|---|---|
| 1 | Add a stage that makes CI fail when coverage is too low | Coverage gate with a minimum of 70 %, as a separate step | ✅ Done | [Step 1](#step-1--coverage-gate) |
| 2 | Write more qualitative tests, like in real projects | Also test error cases and edge cases, not only "it works" | ✅ Done | [Step 2](#step-2--better-tests-error-and-edge-cases) |
| 3 | More unit tests | A test for every new function or feature | ✅ Done | [Step 3](#step-3--more-unit-tests-for-every-feature) |
| 4 | End-to-end test from frontend to backend | Vue page shows `/api/health`, Playwright checks it with both apps running | ❌ Not done | [Section 5](#5-what-i-did-not-do-and-why) |
| 5 | Other types of tests, like a smoke test | After each deploy, check that `/api/health` returns `UP` | ✅ Done | [Step 4](#step-4--smoke-test-after-every-deploy) |

Security was not part of this feedback, but it is part of this data point. I describe it in [Step 5](#step-5--security-testing).

---

## 3. What I did, step by step

### Step 1 – Coverage gate

**What I did**

A coverage report alone does not stop anything. So I added a **gate**: the pipeline now fails when less than 70 % of the code is tested. I did this for both the frontend and the backend, each as its own step in the pipeline.

I chose **70 %** because it is high enough to stop "untested" code, but not so high that I start writing useless tests only to reach a number.

*Table 2 – Coverage gates*

| Part | Tool | Configuration | Pipeline step |
|---|---|---|---|
| Frontend | Vitest + `@vitest/coverage-v8` | `thresholds` in `frontend/vitest.config.ts` | `frontend-unit` → *Coverage gate (min 70 %)* |
| Backend | JaCoCo (Gradle) | `jacocoTestCoverageVerification` in `backend/build.gradle` | `backend-test` → *Coverage gate (min 70 %)* |

Frontend (`frontend/vitest.config.ts`):

```ts
coverage: {
  provider: 'v8',
          include: ['src/**/*.{ts,vue}'],
          exclude: ['src/main.ts', 'src/**/*.test.ts'],
          thresholds: { lines: 70, functions: 70, branches: 70, statements: 70 },
},
```

Backend (`backend/build.gradle`):

```groovy
jacocoTestCoverageVerification {
  dependsOn 'test', 'integrationTest'
  executionData fileTree(layout.buildDirectory).include('jacoco/*.exec')
  violationRules {
    rule {
      limit { counter = 'LINE'; value = 'COVEREDRATIO'; minimum = 0.70 }
    }
  }
}
```

**Result**

The frontend has **86 % line coverage**, so the gate passes:

*Output 1 – Frontend coverage summary (`npm run test:coverage`)*

```
 Test Files  4 passed (4)
      Tests  14 passed (14)

Statements   : 82.79% ( 77/93 )
Branches     : 74.72% ( 68/91 )
Functions    : 73.91% ( 17/23 )
Lines        : 86.3% ( 63/73 )
```

A gate is only useful if it really blocks. So I **tested the gate itself**: for one run I set the minimum to 90 %. All tests still passed, but the command failed with exit code 1. In the pipeline, this stops the deploy.

*Output 2 – The gate blocks when coverage is too low (minimum temporarily 90 %)*

```
      Tests  14 passed (14)
ERROR: Coverage for lines (86.3%) does not meet global threshold (90%)
exit code: 1
```

*Figure 1 – Backend coverage gate in the pipeline*
![Backend coverage gate step in GitHub Actions](images/actions-coverage-gate.png)
> *[Add screenshot after the push: the step "Coverage gate (min 70 %)" in the `backend-test` job.]*

---

### Step 2 – Better tests: error and edge cases

**What I did**

My old tests mostly checked the "happy path". I added tests for:

- **Edge cases**: the values exactly on a limit (for example 59 and 60 seconds, or exactly the maximum length).
- **Error cases**: input that is wrong and must be rejected.

I started with my existing function `formatDuration` (it turns seconds into `m:ss`).

*Table 3 – New tests for `formatDuration` (`frontend/src/shotList.test.ts`)*

| Type | Test | Input | Expected |
|---|---|---|---|
| Happy path | formats seconds as m:ss | `125` | `2:05` |
| Edge case | handles zero | `0` | `0:00` |
| Edge case | exactly one minute | `60` | `1:00` |
| Edge case | decimals | `1.5` | `0:01` |
| Error case | negative number | `-1` | error |
| Error case | not a number | `NaN` | error |

**Result**

I first ran the new tests against the **old** code. Two tests failed. So the new tests found **real bugs** that my old tests missed:

*Output 3 – New tests on the old code*

```
 ✓ formatDuration > formats seconds as m:ss
 ✓ formatDuration > handles zero
 ✓ formatDuration > handles exactly one minute
 × formatDuration > rounds decimals down to whole seconds
   → expected '0:1.5' to be '0:01'
 ✓ formatDuration > rejects negative numbers
 × formatDuration > rejects NaN
   → expected [Function] to throw an error
      Tests  2 failed | 4 passed (6)
```

With `1.5` the old code showed `0:1.5`, and with `NaN` it showed `NaN:NaN`. I fixed the function:

```ts
export function formatDuration(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds)) throw new Error('Duration must be a number')
  if (totalSeconds < 0) throw new Error('Duration cannot be negative')
  const whole = Math.floor(totalSeconds)
  const minutes = Math.floor(whole / 60)
  const seconds = whole % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}
```

After the fix, all 6 tests pass.

---

### Step 3 – More unit tests for every feature

**What I did**

The frontend was almost empty, so there was not much to test. I built the first two screens from my Figma designs as Vue components. For every new feature I wrote tests directly.

*Figure 2 – Figma design: public homepage*
![Figma design of the homepage](images/figma-home.png)

*Figure 3 – Built in Vue: homepage (`HomeView.vue` + `AppHeader.vue`)*
![Homepage built in Vue](images/app-home.png)

*Figure 4 – Figma design: sign in / create account*
![Figma design of the account page](images/figma-account.png)

*Figure 5 – Built in Vue: account page after submitting an empty form (`AuthForm.vue`)*
![Account page with validation errors](images/app-account-errors.png)

The form checks the input before it is sent (name, email, password). I put this logic in a separate file, `src/auth/validation.ts`, so I can unit test it without a browser.

I did not try to test everything. I chose a few tests per feature that check the **important** behaviour: the boundaries, the error cases and the security rules.

*Table 4 – New tests per feature*

| Feature | Test file | Type | Tests | What is tested |
|---|---|---|---|---|
| Form validation | `src/auth/validation.test.ts` | Unit | 4 | Empty name, invalid email addresses, password exactly on the minimum length, no password rules shown on sign in |
| Account form | `src/components/AuthForm.test.ts` | Component | 3 | Errors on an empty form and nothing is sent, values are trimmed, sign-in mode hides the name field |
| Header | `src/components/AppHeader.test.ts` | Component | 1 | Right tagline for the current page |
| Duration | `src/shotList.test.ts` | Unit | 6 | See Step 2 |
| Health endpoint | `backend/.../HealthControllerTest.java` | Unit (Mockito) | 3 | Controller alone, with a mock `StatusService` |
| Main user flows | `frontend/e2e/home.spec.ts` | E2E (Playwright, frontend only) | 6 | Home → create story, home → account, errors on empty form, sign-in mode, unknown page |

The backend test `HealthControllerTest` is a **real** unit test: it does not start Spring. `StatusService` is replaced by a mock, so I only test the controller.

```java
private final StatusService statusService = mock(StatusService.class);
private final HealthController controller = new HealthController(statusService, "abc123");

@Test
void returnsStatusFromServiceAndVersion() {
    when(statusService.statusFor(true)).thenReturn("UP");
    assertEquals(Map.of("status", "UP", "version", "abc123"), controller.health());
}
```

**Result**

- Frontend: **14 unit and component tests**, all green (Output 1).
- Browser: **6 end-to-end tests**, all green:

*Output 4 – Playwright end-to-end tests (`npm run test:e2e`)*

```
  ✓  1 home page shows the start screen
  ✓  2 a visitor can start a story without an account
  ✓  3 the account page shows errors for an empty form
  ✓  4 sign in mode hides the name field
  ✓  5 a valid form shows a status message
  ✓  6 unknown page does not crash the app
  6 passed (4.1s)
```

- Backend: 6 unit tests in the `test` task.
  > *[Add the result of `./gradlew test` here, or a screenshot of the report.]*

---

### Step 4 – Smoke test after every deploy

**What I did**

A smoke test is a very short check after a deploy: *"Is the app alive?"* I wrote a script, `.github/scripts/smoke-test.sh`. It runs after the deploy to staging, after the deploy to production, and after a rollback.

While designing it, I found a problem: right after the deploy hook, Render is still running the **old** version. The old version also answers `UP`. So a simple check would pass, even if the new version never starts.

My solution: the health endpoint now also returns the **version** (the commit SHA). The Docker image gets the SHA as a build argument. The smoke test waits until the new version is live.

```json
GET /api/health  →  { "status": "UP", "version": "9f3c1e…" }
```

*Table 5 – What the smoke test checks*

| Check | Why |
|---|---|
| HTTP 200 from `/api/health` | The server is reachable |
| `status` is `UP` | The app works |
| `version` is the commit that was just deployed | The **new** version runs, not the old one |
| Max 30 tries, 10 seconds apart (5 min) | Render needs time to deploy and to start (cold start) |

The pipeline order is now:

```
lint + type-check ─┐
frontend-unit ─────┤   (unit tests + coverage gate)
backend-test ──────┼── docker ── deploy-staging ── smoke test ── deploy-production ── smoke test
e2e ───────────────┘
```

Production is **only** deployed when the smoke test on staging is green.

**Result**

I tested the script on my own computer with a small fake server. It gives the right answer in all three situations:

*Output 5 – Smoke test, tested locally*

```
$ smoke-test.sh http://localhost:8099 abc123   # new version is live
Attempt 1/3: status=UP version=abc123
Smoke test passed
exit code: 0

$ smoke-test.sh http://localhost:8099 def456   # old version still running
Attempt 1/3: status=UP version=abc123
Attempt 2/3: status=UP version=abc123
Attempt 3/3: status=UP version=abc123
Smoke test FAILED
exit code: 1

$ smoke-test.sh http://localhost:8098 abc123   # server is down
Attempt 1/3: status=none version=none
...
Smoke test FAILED
exit code: 1
```

*Figure 6 – Smoke test in the pipeline*
![Smoke test step in GitHub Actions](images/actions-smoke-test.png)
> *[Add screenshot after the push: the step "Smoke test staging" with "Smoke test passed".]*

---

### Step 5 – Security testing

**What I did**

**a) Security integration tests.** My backend uses *deny by default*: every endpoint needs a login, except `/api/health`. Before, I tested this only for one case (GET without login). I added `SecurityConfigIT` with 5 tests.

*Table 6 – Security integration tests (`backend/src/test/java/org/yzuv/storyboord/SecurityConfigIT.java`)*

| Test | Request | Expected | What it proves |
|---|---|---|---|
| `postWithoutLoginIsUnauthorized` | POST, no login | 401 | Writing is also blocked, not only reading |
| `deleteWithoutLoginIsUnauthorized` | DELETE, no login | 401 | Deleting is blocked |
| `authenticatedUserPassesSecurityLayer` | GET, logged in (`@WithMockUser`) | 404 | A logged-in user gets **through** security. Without this test, a config that blocks *everything* would also pass. |
| `unauthorizedResponseLeaksNothing` | GET, no login | 401 + empty body | No stack trace or details for an attacker |
| `securityHeadersArePresent` | GET `/api/health` | `nosniff`, `X-Frame-Options: DENY`, `no-store` | Spring's security headers are really sent |

I test endpoints that **do not exist yet** on purpose. That proves the rule is *"everything is closed unless I open it"*. New endpoints are safe from the start.

**b) Safe input in the frontend.** The new account form (Step 3) follows security advice:

*Table 7 – Security measures in the account form*

| Measure | Source |
|---|---|
| Password: minimum **15** characters, maximum 64 | NIST SP 800-63B rev. 4 via the OWASP Authentication Cheat Sheet |
| Password is never trimmed, logged or stored in the frontend | OWASP Authentication Cheat Sheet |
| On **sign in** the password rules are not shown, so an attacker learns nothing | OWASP Authentication Cheat Sheet (generic error messages) |
| Validation in the browser is for usability only; the backend must check everything again | OWASP Input Validation Cheat Sheet |

At first I used a minimum of **8** characters, because that is common advice. When I checked the source, I found that NIST changed this: 8 is only enough **with** a second factor (MFA). My app has no MFA, so I changed it to **15**. Because my tests use the constant `PASSWORD_MIN`, I only had to change one line.

**c) Fix in the pipeline (script injection).** In `rollback.yml` the input `tag` was pasted straight into the shell command. Someone could add their own commands there, in a job that has the production secret. GitHub's documentation calls this a **script injection**. I fixed it in two ways:

```yaml
env:
  TAG: ${{ github.event.inputs.tag }}      # 1. input as a variable, not as code
run: |
  if [[ ! "$TAG" =~ ^[0-9a-f]{40}$ ]]; then  # 2. only a real commit SHA is allowed
    echo "Tag must be a full commit SHA"; exit 1
  fi
```

**d) One URL and secret per environment.** Staging and production used the same secret. Now every GitHub Environment (`staging`, `production`) has its own `RENDER_BACKEND_HOOK` secret and its own `BACKEND_URL` variable. The smoke test uses this URL.

**Result**

*Figure 7 – Gradle report: all integration tests pass, including the 5 new security tests*
![Gradle integration test report: 7 tests, 0 failures, 100% successful](images/securityIT.png)

All 7 integration tests pass: 5 in `SecurityConfigIT` and 2 in `HealthControllerIT`.

---

## 4. Overview of all tests

*Table 8 – All tests in the project*

| Type | Tool | Where | Tests | Runs in pipeline job |
|---|---|---|---|---|
| Unit (frontend) | Vitest | `frontend/src/shotList.test.ts`, `frontend/src/auth/validation.test.ts` | 10 | `frontend-unit` |
| Component (frontend) | Vitest + Vue Test Utils | `frontend/src/components/*.test.ts` | 4 | `frontend-unit` |
| End-to-end (frontend only) | Playwright | `frontend/e2e/home.spec.ts` | 6 | `e2e` |
| Unit (backend) | JUnit 5 + Mockito | `backend/src/test/.../*Test.java` | 6 | `backend-test` |
| Integration + security (backend) | Spring Boot Test + MockMvc | `backend/src/test/.../*IT.java` | 7 | `backend-test` |
| Smoke | Bash + curl + jq | `.github/scripts/smoke-test.sh` | 1 script, 3 times | `deploy-staging`, `deploy-production`, `rollback` |
| Static checks | ESLint + vue-tsc | `frontend/` | – | `lint` |

*Table 9 – Quality gates: the pipeline stops when one of these fails*

| Gate | Job |
|---|---|
| Lint and type check | `lint` |
| Frontend tests + coverage ≥ 70 % | `frontend-unit` |
| Backend unit + integration tests + coverage ≥ 70 % | `backend-test` |
| End-to-end tests | `e2e` |
| Smoke test on staging | `deploy-staging` |
| Smoke test on production | `deploy-production` |

*Figure 8 – Full pipeline run on GitHub Actions*
![All pipeline jobs green in GitHub Actions](images/actions-pipeline.png)
> *[Add screenshot after the push: the overview of the workflow run with all jobs green.]*

---

## 5. What I did not do, and why

| What | Why not | What I would do |
|---|---|---|
| **E2E frontend → backend** (action point 4) | I had limited time because of other work. It needs a lot of setup: Java and Node in one job, both apps started together, and a proxy from Vite to Spring. | I first wrote frontend-only e2e tests, so the user flows are already tested in a real browser. Next step: a Vite proxy to `/api` and `webServer` in Playwright for both apps. |
| **Dependency scanning** (Dependabot / `npm audit`) | Not part of the feedback; I chose to finish the feedback first. | Add Dependabot with a weekly schedule. |
| **Real login in the backend** | Not built yet. The form has no server connection. | When it is built: integration tests for a wrong password, a locked account and a role check. |

---

## 6. Reflection

**What went well**

- **The feedback made my tests stronger, not only bigger.** The new edge-case tests found two real bugs in code that I thought was finished (Step 2). I also learned that more tests is not always better: a few good tests on the boundaries found more than many "happy path" tests. My old tests could never fail on that input.
- **I tested my own checks.** A coverage gate, a smoke test or a security rule only helps if it can fail. So I made each one fail on purpose: a coverage minimum of 90 %, a smoke test with the wrong version, and a logged-in user next to a logged-out one.
- **Thinking about the smoke test found a design problem.** A simple "is it UP?" check would have passed while the old version was still running. Adding the version to the health check solved this.

**What I learned**

- **Green is not the same as correct.** A test is only useful when I know *when* it fails.
- **Check the source, not only the advice.** I first used 8 as the minimum password length. The newest NIST guideline says 15 when there is no MFA. Advice that is often repeated can be out of date.
- **The pipeline is also code that can be attacked.** My most serious security problem was not in Java or Vue, but in a YAML file.

**Use of AI**

I used AI (Claude, Anthropic) to review my repository, to help write the new tests and components, and to set up the pipeline changes. I did not accept the output blindly:

- I ran all tests myself and checked the reports.
- I checked the security advice against the original sources (OWASP, NIST, GitHub Docs). This is how the password minimum changed from 8 to 15.
- I made sure I can explain every test: what it checks and when it fails.

---

## 7. Learning outcomes

*Table 10 – Evidence per learning outcome*

| Criterion | Evidence |
|---|---|
| **OR1** – design systematically, justify choices, adjust on new insights | Choice of 70 % (Step 1); version in the health check after finding the "old version" problem (Step 4); password minimum changed from 8 to 15 (Step 5b) |
| **OR4** – validate systematically, critically evaluate quality | Gate tested on purpose with 90 % (Output 2); new tests run on old code (Output 3); smoke test tested in 3 situations (Output 5); 6 quality gates in the pipeline (Table 9) |
| **AA2** – critical attitude to sources, AI and own assumptions | Checked password advice against NIST (Step 5b); "green ≠ correct" (Section 6); checking AI output (Section 6) |
| **AA4** – advice with alternatives, risks and a clear choice | Section 5: what I did not do, why, and the next step |

---

## 8. References

- GitHub. (n.d.). *Script injections*. GitHub Docs. https://docs.github.com/en/actions/concepts/security/script-injections
- Gradle. (n.d.). *The JaCoCo plugin*. Gradle User Manual. https://docs.gradle.org/current/userguide/jacoco_plugin.html
- OWASP Foundation. (n.d.). *Authentication cheat sheet*. OWASP Cheat Sheet Series. https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
- OWASP Foundation. (n.d.). *Input validation cheat sheet*. OWASP Cheat Sheet Series. https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html
- OWASP Foundation. (n.d.). *OWASP secure coding practices – Quick reference guide*. https://owasp.org/www-project-secure-coding-practices-quick-reference-guide/
- National Institute of Standards and Technology. (2025). *Digital identity guidelines: Authentication and authenticator management* (NIST SP 800-63B-4). https://pages.nist.gov/800-63-4/sp800-63b.html
- Vitest. (n.d.). *Coverage*. https://vitest.dev/guide/coverage
- Anthropic. (2026). *Claude* [Large language model]. https://claude.ai

---

## Appendix – Files changed

*Table 11 – Changed and new files*

| File | Change |
|---|---|
| `.github/workflows/ci.yml` | Type check, coverage gates, version build argument, smoke tests |
| `.github/workflows/rollback.yml` | Script injection fix + smoke test |
| `.github/scripts/smoke-test.sh` | **New** – smoke test script |
| `backend/build.gradle` | `jacocoTestCoverageVerification` (70 %) |
| `backend/Dockerfile` | `APP_VERSION` build argument |
| `backend/.../HealthController.java` | Returns `version` |
| `backend/.../HealthControllerTest.java` | **New** – unit test with Mockito |
| `backend/.../HealthControllerIT.java` | Also checks `version` |
| `backend/.../SecurityConfigIT.java` | **New** – 5 security tests |
| `frontend/vitest.config.ts` | **New** – jsdom + coverage thresholds |
| `frontend/src/auth/validation.ts` (+ test) | **New** – form validation |
| `frontend/src/components/AppHeader.vue`, `AuthForm.vue` (+ tests) | **New** – components from Figma |
| `frontend/src/views/HomeView.vue`, `AccountView.vue`, `NewStoryView.vue` | **New** – pages |
| `frontend/src/router/index.ts` | **New** – Vue Router |
| `frontend/src/shotList.ts` (+ test) | Bug fix + edge-case tests |
| `frontend/e2e/home.spec.ts` | 6 user-flow tests |
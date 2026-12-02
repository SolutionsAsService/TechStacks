---
slug: "testing-strategies"
title: "Testing strategies: unit, integration and end to end"
level: "beginner"
summary: "The kinds of automated test, the test pyramid, test doubles, contract tests, flaky tests and how to decide what to test where."
minutes: 8
technologies: ["github-actions", "docker", "postgresql", "http"]
glossary: []
further_reading: [{"title":"Martin Fowler: Test Pyramid","url":"https://martinfowler.com/bliki/TestPyramid.html"},{"title":"Ham Vocke: The Practical Test Pyramid","url":"https://martinfowler.com/articles/practical-test-pyramid.html"},{"title":"Toby Clemson: Testing Strategies in a Microservice Architecture","url":"https://martinfowler.com/articles/microservice-testing/"}]
order: 26
---

## What tests are for

An automated test runs your code and checks the result without a person watching. Tests do three jobs: they catch mistakes early, they let you change code with less fear (a refactor that keeps tests green probably kept behaviour), and they document what the code is meant to do. They cannot prove a program correct; they only show that the cases you wrote pass. A good strategy gets the most confidence for the least cost in speed and maintenance.

## The kinds of test

Names vary between teams, so ask what a word means locally. A common split:

- **Unit tests** exercise a small piece of code, such as one function or class, in isolation. They are fast (milliseconds), need no network or database, and point at the exact failing spot.
- **Integration tests** check that parts work together across a boundary: your code with a real database, a message broker, or an HTTP client against a service. They are slower and need setup, but find the mismatches that unit tests cannot.
- **End to end (E2E) tests** drive the whole system the way a user does, often through a browser or the public API. They give the most realistic signal and are the slowest and most fragile.

Other checks sit alongside these: **contract tests** (below), **smoke tests** (a few checks that a fresh deployment is alive), and **property or fuzz tests** that generate many inputs.

## The test pyramid

Martin Fowler describes the test pyramid as a way to think about a balanced portfolio: many more low-level unit tests than high-level tests that run through the user interface. The reasoning is cost. Tests driven through the UI are slow and tend to break when the screen changes, so a suite made mostly of them (he calls this shape an ice-cream cone) becomes slow to run and expensive to maintain.

```
        /\        few   E2E: slow, realistic, brittle
       /  \
      /----\      some  integration: real boundaries
     /      \
    /--------\    many  unit: fast, precise
```

The pyramid is a heuristic, not a law. The names and exact proportions are debatable. Some teams, especially with thin services whose logic lives in queries, find integration tests more valuable than unit tests; the point that survives is to push each check down to the cheapest level that can still catch the bug.

## A unit test, concretely

A unit test arranges inputs, acts, and asserts. Here with the test runner built into Node.js (`node:test`):

```js
import assert from "node:assert/strict";
import { test } from "node:test";
import { applyDiscount } from "./pricing.js";

test("10 percent discount on 200 gives 180", () => {
  assert.equal(applyDiscount(200, 0.1), 180);
});

test("rejects a discount above 100 percent", () => {
  assert.throws(() => applyDiscount(200, 1.5));
});
```

Test behaviour that callers rely on, not private details. A test that breaks whenever you rename an internal helper is a cost with no benefit.

## Test doubles and where to stop mocking

A **test double** replaces a real dependency: a **stub** returns canned answers, a **fake** is a working lightweight version (an in-memory repository), and a **mock** also records calls so you can assert on them. Doubles keep unit tests fast and deterministic, but they carry a risk: the double can drift from the real thing and your tests stay green while production breaks. Two common remedies are to run integration tests against the real database (for instance PostgreSQL in a Docker container started for the test run) and to use contract tests.

A **contract test** checks that a consumer and a provider agree on the interface, such as the shape of an HTTP response. The Practical Test Pyramid article describes running the same contract tests against both a fake of a service and the real service, which keeps the fake honest. Consumer-driven contracts extend this: each consumer writes down what it needs and the provider's build verifies it.

## Make tests reliable

A **flaky** test passes and fails on the same code. Flakiness destroys trust, because people start re-running and ignoring red builds. Usual causes:

- Dependence on time, randomness or test order. Inject a clock, seed random generators and keep tests independent.
- Shared state, such as a database left dirty by an earlier test. Create and clean data per test or use a transaction you roll back.
- Waiting with fixed sleeps instead of waiting for a condition, common in E2E tests.
- Real network calls to third parties. Replace these in all but a few dedicated checks.

Quarantine or fix a flaky test quickly; do not leave it to rot in the main suite.

## Running tests in practice

Run unit tests on every change, locally and in continuous integration. A CI system such as GitHub Actions can run the suite on each push and block a merge when it fails. A typical arrangement is fast tests first, so feedback arrives in minutes, then integration tests with their containers, then a small E2E set before deployment. Track suite duration: a suite people avoid running protects nothing.

Coverage numbers show which lines ran, not whether the assertions are good. Use coverage to find untested areas, not as a target to maximise.

## A way to decide

1. Can the logic be tested as a plain function? Write a unit test.
2. Does the risk sit at a boundary, such as SQL, serialisation or an HTTP call? Write an integration test with the real thing.
3. Is it a critical user journey (sign up, pay)? Add one or two E2E tests, not dozens.
4. Found a bug in production? Write a test that fails because of it first, then fix it.

## Related technologies

GitHub Actions runs test suites in CI; Docker provides disposable databases and services for integration tests; PostgreSQL is a typical real dependency to test against; HTTP is the boundary that contract and E2E tests usually exercise.

## Sources

- https://martinfowler.com/bliki/TestPyramid.html
- https://martinfowler.com/articles/practical-test-pyramid.html
- https://martinfowler.com/articles/microservice-testing/

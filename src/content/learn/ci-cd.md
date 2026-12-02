---
slug: "ci-cd"
title: "CI/CD"
level: "intermediate"
summary: "Continuous integration and delivery explained: merging often, automated builds and tests, pipelines, artifacts, deployment strategies, and an example workflow."
minutes: 11
technologies: ["github-actions", "jenkins", "gitlab", "argo-cd", "flux-cd", "docker"]
glossary: []
further_reading: [{"title":"Martin Fowler: Continuous Integration","url":"https://martinfowler.com/articles/continuousIntegration.html"},{"title":"GitHub Docs: Understanding GitHub Actions","url":"https://docs.github.com/en/actions/get-started/understanding-github-actions"}]
order: 13
---

## Three related practices

"CI/CD" bundles ideas that are worth separating:

- **Continuous integration (CI):** developers merge into a shared codebase frequently, and each merge is verified automatically.
- **Continuous delivery:** every change that passes the checks is kept in a state that could be released, and the release itself is a deliberate, low-risk step.
- **Continuous deployment:** every change that passes is released to production automatically, with no manual gate.

Delivery and deployment differ only in whether a person presses the final button. Many teams practise delivery and call it deployment, so ask what is actually automated.

## What continuous integration means

Martin Fowler's widely cited article defines CI as a practice where each team member merges changes into the codebase at least daily, and each integration is verified by an automated build, including tests, to detect integration errors as quickly as possible. The point is not the server that runs the build. The point is the habit of integrating small changes often so that conflicts and defects surface while they are small.

The same article lists supporting practices, among them keeping the build fast, testing in a clone of the production environment, making build results visible to everyone and automating deployment. A pipeline tool helps, but a slow, flaky or ignored build defeats the purpose.

## Anatomy of a pipeline

A pipeline is a sequence of automated stages triggered by an event such as a push or a pull request.

```text
 push --> checkout --> install --> lint --> unit tests --> build artifact
                                                               |
                         +-------------------------------------+
                         v
              publish (registry) --> deploy staging --> checks --> deploy production
```

Typical stages:

1. **Checkout and dependency install.** Reproducible installs from a lock file keep builds consistent.
2. **Static checks.** Formatting, linting, type checking and security scans are quick to run and fail early.
3. **Tests.** Fast unit tests first, slower integration or end-to-end tests later.
4. **Build.** Produce an artifact: a binary, a package or a container image.
5. **Publish and deploy.** Push the artifact to a registry, then roll it out to an environment.

A commonly recommended community practice (not taken from the sources below): build the artifact once and promote the same artifact through environments, rather than rebuilding for each one, so what you tested is what you ship.

## An example workflow

GitHub's documentation describes a workflow as a YAML file in the repository that defines automated jobs, run on runners when events occur. A minimal CI workflow for a Node.js project:

```yaml
name: ci
on:
  pull_request:
  push:
    branches: [main]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - run: npm test
```

The file lives under `.github/workflows/`. Version numbers of actions change over time; check the current ones before copying. Other systems use different syntax (Jenkins pipelines, GitLab CI files) but the model of triggers, jobs, steps and runners is shared.

## Secrets and trust

Pipelines hold powerful credentials, so they are a target. Sensible habits, which are community practice rather than a standard:

- Store secrets in the platform's secret store, never in the repository.
- Give each job the least permission it needs.
- Be cautious with workflows triggered by code from forks or untrusted contributors.
- Pin third-party actions or plugins to a specific version, and review what they do.

## Deployment strategies

How a new version replaces the old one is a separate decision from how it is built.

- **Recreate:** stop the old, start the new. Simple, with downtime.
- **Rolling:** replace instances gradually. Kubernetes Deployments do this by default.
- **Blue-green:** run old and new side by side and switch traffic at once; rollback is a switch back.
- **Canary:** send a small share of traffic to the new version, watch error rates, then widen.
- **Feature flags:** deploy code switched off, then enable it separately from the release.

Databases complicate every strategy. A schema change must usually work with both the old and the new application version during the overlap, which pushes teams towards additive, backward-compatible migrations.

## GitOps

In the GitOps style, the desired state of an environment lives in a Git repository and an agent inside the cluster reconciles reality towards it. Argo CD and Flux are tools of this kind for Kubernetes. The CI pipeline then ends by changing a manifest or image tag in Git, and a separate controller performs the deploy. The benefit is an auditable history and easy rollback by reverting a commit; the cost is another system to operate.

## Measuring a pipeline

Useful questions are simple: how long from commit to feedback, how often does the main branch stay green, how often do failures come from the tests rather than the code (flakiness), and how quickly can a bad change be rolled back? Fowler's guidance on build speed is a reminder to treat slow feedback as a defect to fix.

## Related technologies

GitHub Actions, Jenkins and GitLab (with its built-in CI) run pipelines. Docker images are the common artifact format. Argo CD and Flux implement GitOps deployment to Kubernetes.

## Sources

- Martin Fowler, "Continuous Integration": https://martinfowler.com/articles/continuousIntegration.html
- GitHub Docs, "Understanding GitHub Actions": https://docs.github.com/en/actions/get-started/understanding-github-actions
- Kubernetes documentation on Deployments (rolling updates): https://kubernetes.io/docs/concepts/workloads/controllers/deployment/

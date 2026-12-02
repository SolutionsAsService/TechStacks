---
slug: "security-engineering"
title: "Security engineering"
level: "advanced"
summary: "A practical security model for software: threat modeling, authentication versus authorization, password storage, TLS, OAuth 2.0, injection defences, secrets and supply chain."
minutes: 13
technologies: ["tls", "oauth", "oidc", "keycloak", "vault", "trivy", "semgrep", "selinux"]
glossary: []
further_reading: [{"title":"OWASP Top Ten","url":"https://owasp.org/www-project-top-ten/"},{"title":"OWASP Password Storage Cheat Sheet","url":"https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html"},{"title":"RFC 6749: The OAuth 2.0 Authorization Framework","url":"https://www.rfc-editor.org/rfc/rfc6749.html"},{"title":"RFC 8446: TLS 1.3","url":"https://www.rfc-editor.org/rfc/rfc8446.html"}]
order: 21
---

## Security is about adversaries, not only bugs

Reliability engineering asks what happens when things fail by accident. Security engineering asks what happens when someone deliberately makes them fail. The usual way to organise the thinking is the confidentiality, integrity, availability triad: keep data from the wrong readers, keep it from unauthorised changes, and keep the system usable. Every control you add protects at least one of the three.

## Threat modeling

Before choosing controls, write down what you are protecting and from whom. A lightweight threat model answers four questions: what are we building, what can go wrong, what will we do about it, and did we do a good enough job? Draw the data flow: where do requests enter, where is data stored, which parts trust which? Each place where data crosses a trust boundary (browser to server, server to database, service to third-party API) deserves scrutiny. Writing down the attacker's assumed capabilities keeps debates concrete: an anonymous internet user, a logged-in customer, a compromised dependency, a malicious insider.

## Authentication versus authorization

- **Authentication** establishes who is making the request.
- **Authorization** decides what that identity may do.

Mixing them up causes many real flaws. A user who is properly logged in should still be unable to read another user's record by changing an identifier in the URL. The OWASP Top Ten, described by the project as a standard awareness document that represents a broad consensus about the most critical security risks to web applications, includes access-control failures as a recurring category (check the current edition for its exact name and ranking, which this lesson did not verify). The fix is to check authorization on the server for every request against the resource, not to hide links in the interface.

## Passwords

Never store passwords in plain form, and never use fast general-purpose hashes alone. The OWASP Password Storage Cheat Sheet recommends strong, slow hashing algorithms such as Argon2id, bcrypt or PBKDF2, with a unique salt per password so precomputed lookup tables are useless. The slowness is the point: it makes offline guessing expensive after a database leak. Prefer well-maintained library functions to your own construction, and offer multi-factor authentication or passkeys where you can, because passwords are guessed, reused and phished.

## Encryption in transit and at rest

TLS gives a secure channel with authentication, confidentiality and integrity; RFC 8446 states that its primary goal is a secure channel between two peers over a reliable, in-order stream. Use it everywhere, including between internal services, and keep certificates renewed automatically. Encryption at rest protects against stolen disks and backups, but it does not protect against an attacker who has your application's credentials; key management is the hard part. Keep keys in a dedicated system, such as a secrets manager or cloud key service, and separate them from the data they protect.

## Delegated access: OAuth 2.0 and OpenID Connect

RFC 6749 specifies OAuth 2.0 as an authorization framework that lets a third-party application obtain limited access to a service, either on behalf of a resource owner or on its own behalf. The typical web flow redirects the user to an authorization server, which asks for consent and returns a short-lived code that the application exchanges for tokens.

```text
 user -> app: "log in with provider"
 app  -> browser: redirect to authorization server (client_id, scope, state, code challenge)
 user authenticates and consents at the authorization server
 authorization server -> browser -> app: authorization code
 app  -> authorization server: code (+ verifier) -> access token (+ ID token)
 app  -> resource server: request with access token
```

OAuth by itself is about authorization, not identity. OpenID Connect adds an identity layer, an ID token carrying who authenticated. Use established libraries or an identity server such as Keycloak rather than writing flows by hand, and use the code flow with PKCE for browser and mobile clients, as current best-practice guidance recommends (verify against the latest guidance).

## Injection and untrusted input

Injection happens when untrusted data is interpreted as code or commands: SQL, shell, HTML, template engines. The durable defence is to keep data and code separate.

```js
// unsafe: attacker controls part of the query
db.query("SELECT * FROM users WHERE email = '" + email + "'");

// safe: parameterized, the driver sends data separately
db.query("SELECT * FROM users WHERE email = $1", [email]);
```

For cross-site scripting, encode output for the context where it appears (HTML body, attribute, URL) and use a Content Security Policy as a second layer. For cross-site request forgery, use same-site cookies and anti-forgery tokens. Validate input for shape, but treat validation as secondary to correct encoding and parameterization.

## Secrets management

A secret in a Git repository should be considered compromised, even after deletion, because history and clones keep it. Keep secrets out of source and images, inject them at runtime, rotate them, and give each service its own scoped credentials. Systems such as HashiCorp Vault issue short-lived credentials on demand, which narrows the damage of a leak. Scan repositories and build artifacts for committed secrets as a safety net.

## Supply chain and dependencies

Modern applications are mostly third-party code. Reduce risk by pinning versions with lock files, reviewing updates, removing unused dependencies, and scanning images and packages for known vulnerabilities with tools such as Trivy. Static analysis such as Semgrep finds risky code patterns in your own source. These tools produce false positives and miss things; they support review rather than replace it.

## Defence in depth and least privilege

Assume any single control will fail. Layer controls: network segmentation, host hardening, mandatory access control such as SELinux, runtime permissions for containers, database accounts limited to what the application needs. Give every process, account and token the least privilege that lets it work. Log security-relevant events, and ensure the logs themselves are protected and monitored. Rehearse incident response before you need it.

## Related technologies

TLS secures transport. OAuth 2.0 and OpenID Connect handle delegated access and identity; Keycloak is an identity server. Vault stores and issues secrets. Trivy and Semgrep scan for vulnerabilities and code issues. SELinux enforces mandatory access control on Linux.

## Sources

- OWASP Top Ten: https://owasp.org/www-project-top-ten/
- OWASP Password Storage Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
- RFC 6749 (OAuth 2.0): https://www.rfc-editor.org/rfc/rfc6749.html
- RFC 8446 (TLS 1.3): https://www.rfc-editor.org/rfc/rfc8446.html

---
slug: "web-security-basics"
title: "Web security basics"
level: "beginner"
summary: "The handful of habits that prevent most web vulnerabilities: HTTPS, safe cookies, parameterized queries, output encoding, CSP, access checks on the server, and dependency hygiene."
minutes: 10
technologies: ["tls", "http", "oauth", "oidc", "nginx", "trivy", "semgrep"]
glossary: []
further_reading: [{"title":"OWASP Top 10:2025","url":"https://owasp.org/Top10/2025/"},{"title":"OWASP SQL Injection Prevention Cheat Sheet","url":"https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html"},{"title":"MDN: Content Security Policy","url":"https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP"},{"title":"MDN: Set-Cookie","url":"https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie"}]
order: 28
---

## The core idea: the browser is not on your side of the wall

Everything a browser sends to your server is under the control of whoever operates that browser. Form fields, headers, cookies, URLs and JSON bodies can all be forged. Everything your server sends to a browser may run in a context where other people's content is also running. Almost every web vulnerability is a form of trusting one of these two directions too much. This lesson covers the common cases and the habit that prevents each. For a deeper treatment of threat modeling, passwords, OAuth and supply chains, continue to the "Security engineering" lesson.

## What the common risks are

OWASP (the Open Worldwide Application Security Project) publishes the Top 10, which it describes as a standard awareness document representing broad consensus on the most critical risks to web applications. The 2025 edition lists, in order:

1. A01 Broken Access Control
2. A02 Security Misconfiguration
3. A03 Software Supply Chain Failures
4. A04 Cryptographic Failures
5. A05 Injection
6. A06 Insecure Design
7. A07 Authentication Failures
8. A08 Software or Data Integrity Failures
9. A09 Security Logging and Alerting Failures
10. A10 Mishandling of Exceptional Conditions

Treat the list as a map of where to look, not a checklist that makes you safe. The ordering reflects OWASP's data and judgement for that edition and changes between editions.

## 1. Use HTTPS everywhere

TLS encrypts traffic between browser and server and lets the browser verify who it is talking to. Serve everything over HTTPS and redirect plain HTTP. The `Strict-Transport-Security` response header tells a browser to remember, for `max-age` seconds, that the host must only be reached over HTTPS and to upgrade future HTTP attempts automatically. An `includeSubDomains` directive extends the rule to subdomains.

```text
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

Test with a short `max-age` first, because browsers will refuse HTTP for the whole period.

## 2. Make cookies hard to steal and hard to abuse

A session cookie is effectively the user's password for the length of the session, so set its attributes deliberately (attribute meanings below are from MDN's `Set-Cookie` reference):

- `Secure`: send the cookie only over HTTPS.
- `HttpOnly`: forbid JavaScript from reading the cookie through `document.cookie`. This mitigates the theft of the cookie by cross-site scripting. The browser still attaches it to requests that scripts make.
- `SameSite`: controls whether the cookie travels on cross-site requests, giving some protection against cross-site request forgery (CSRF). `Strict` sends it only for same-site requests. `Lax` also sends it on top-level navigations that use a safe method, such as clicking a link, but not on `POST`, `PUT` or `DELETE` requests from another site.

```text
Set-Cookie: session=abc123; Secure; HttpOnly; SameSite=Lax; Path=/
```

`SameSite` is a defence in depth, not a replacement for CSRF tokens on state-changing forms where your framework provides them.

## 3. Never build queries by gluing strings

SQL injection happens when user input becomes part of the SQL text. The attacker's input is then parsed as SQL.

```python
# Vulnerable: input is concatenated into the statement
cur.execute("SELECT id FROM users WHERE email = '" + email + "'")

# Safe: the driver sends the value separately from the statement
cur.execute("SELECT id FROM users WHERE email = %s", (email,))
```

OWASP's SQL injection cheat sheet lists its primary defences as parameterized queries and allow-list input validation, and marks manual escaping as strongly discouraged. The same principle applies to shell commands, LDAP, and any other interpreter: keep data and code in separate channels.

## 4. Encode output and restrict scripts

Cross-site scripting (XSS) is the injection of attacker-controlled script into your pages. The main defence is to treat every value as text when you place it in HTML, which template engines in most frameworks do by default. Be suspicious of any feature that turns that off, such as raw-HTML insertion. Never insert untrusted strings through `innerHTML`; use `textContent`.

A **Content Security Policy** (CSP) is a second layer. MDN describes it as instructions from a site telling the browser what the page's code may do, mainly which resources, especially JavaScript, may load, and says it is mainly a defence against XSS. A minimal policy from MDN's guide:

```text
Content-Security-Policy: default-src 'self'; img-src 'self' example.com
```

This loads resources only from the same origin, except images, which may also come from `example.com`.

## 5. Check access on the server, every time

Broken access control tops the 2025 OWASP list. Hiding a button is not access control. For every request that reads or changes data, the server must check that the authenticated user may touch that specific record:

```text
GET /invoices/981     ->  load invoice 981
                          is invoice.owner == current_user ?  no -> 404 or 403
```

Authentication (who are you) and authorization (what may you do) are different steps. Use a vetted library or an identity provider speaking OAuth 2.0 and OpenID Connect rather than building login yourself.

## 6. Keep dependencies and configuration tidy

Software supply chain failures and security misconfiguration are separate entries in the OWASP list. Practical habits:

- Pin and update dependencies, and scan them and your container images (Trivy is one scanner for this).
- Run static analysis on your code in CI (Semgrep is one such tool).
- Turn off debug modes, default accounts and verbose error pages in production.
- Keep secrets out of source control and out of client-side code.
- Log security-relevant events (logins, access denials) so you can notice abuse; OWASP lists logging and alerting failures too.

A reverse proxy such as NGINX is a common place to terminate TLS and add the security headers above for every response, though the application can equally set them itself.

## Related technologies

TLS and HTTP are the protocols the first two sections rely on. OAuth and OpenID Connect handle delegated authorization and login. NGINX often terminates TLS and sets headers. Trivy and Semgrep are examples of dependency and code scanners.

## Sources

- OWASP Top 10:2025: https://owasp.org/Top10/2025/
- OWASP SQL Injection Prevention Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html
- MDN, "Content Security Policy (CSP)": https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP
- MDN, "Set-Cookie": https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie
- MDN, "Strict-Transport-Security": https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security

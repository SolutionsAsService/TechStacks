---
slug: "how-the-web-works"
title: "How the web works"
level: "beginner"
summary: "What happens between typing an address and seeing a page: DNS, TCP and TLS connections, HTTP requests and responses, and how the browser renders the result."
minutes: 10
technologies: ["http", "dns", "tls", "tcp", "nginx"]
glossary: []
further_reading: [{"title":"MDN: How the web works","url":"https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works"},{"title":"MDN: An overview of HTTP","url":"https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview"},{"title":"RFC 9110: HTTP Semantics","url":"https://www.rfc-editor.org/rfc/rfc9110"}]
order: 3
---

## Clients and servers

The web is a system in which **clients** (usually browsers) request resources from **servers**, and servers answer. A resource may be an HTML document, an image, a script or data. MDN's introduction describes this client and server model and the role of the network between them. The rules of the conversation are defined by **HTTP**, whose semantics are specified in RFC 9110.

## The journey of a page request

Suppose you type `https://example.com/about` and press Enter.

```
Browser                                              Server
  | 1. DNS: example.com -> IP address  (via resolver)  |
  | 2. TCP handshake (SYN, SYN-ACK, ACK) ------------> |
  | 3. TLS handshake, certificate checked ----------> |
  | 4. GET /about HTTP/1.1 -------------------------> |
  | <------------------- 5. 200 OK + HTML ----------- |
  | 6. Parse HTML, request CSS/JS/images, render       |
```

### 1. Name lookup

Computers connect by IP address, not name. The **Domain Name System** maps names to addresses through a hierarchy of servers. Your device asks a recursive resolver, which consults other servers as needed and usually caches answers for a time set by the record. The DNS concepts are defined in RFC 1034.

### 2. Connection

HTTP in its common forms runs over **TCP**, a reliable ordered byte stream. TCP opens a connection with a three-way handshake, described in RFC 9293. Newer HTTP/3 uses QUIC over UDP instead, with different connection setup; the details are for a later lesson.

### 3. Encryption

For `https` URLs the client and server then run a **TLS** handshake: they agree on parameters, the server presents a certificate, and the client checks that it is valid for the name requested. After that, traffic is encrypted and tamper-evident. TLS protects the content in transit; it does not tell you the site is trustworthy, only that you are talking to whoever holds the certificate for that name.

### 4. The request

An HTTP request has a **method**, a **target**, **headers** and optionally a **body**. In HTTP/1.1 it is plain text:

```
GET /about HTTP/1.1
Host: example.com
Accept: text/html
```

`GET` asks for a representation of the resource. Other methods such as `POST`, `PUT` and `DELETE` are used for changes; RFC 9110 defines which are expected to be safe or idempotent.

### 5. The response

```
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Cache-Control: max-age=300

<!doctype html><html>...
```

The first line carries a **status code**. Codes starting with 2 mean success, 3 redirection, 4 a client error (`404 Not Found`), 5 a server error. Headers describe the body and how it may be cached.

You can run this conversation yourself with curl (available on most systems):

```bash
curl -v https://example.com/
```

The `-v` flag prints the connection steps and both sets of headers.

## What the server does

The server may return a file from disk, or run application code that builds the response, often after querying a database. A **web server** such as Nginx or Apache HTTP Server accepts connections, serves static files and can pass other requests to an application. Frequently a **reverse proxy** sits in front of one or more application servers to terminate TLS, balance load and cache. Which pieces appear depends on the stack; the stacks section of this site shows several.

## What the browser does

The response is only the beginning. The browser:

1. **Parses** the HTML into the Document Object Model (DOM).
2. Discovers linked **CSS, JavaScript and images** and requests them, often in parallel.
3. Builds the CSS object model, combines it with the DOM, computes **layout** and **paints** pixels.
4. Runs **JavaScript**, which can change the DOM and make further requests.

MDN's page on the critical rendering path explains this sequence and why the order of resources affects how quickly a page appears.

## State on a stateless protocol

HTTP treats each request independently, so the server does not inherently remember you. Sites add state with **cookies** (small values the server sets and the browser sends back), tokens in headers, or server-side sessions identified by a cookie. This is why logging in works, and why cookie handling is a security topic.

## Caching and performance

Fetching everything every time would be slow. Headers such as `Cache-Control` let browsers and intermediate caches reuse responses. A **content delivery network** (CDN) places caches closer to users. Measuring is better than guessing: browser developer tools show a waterfall of each request and its timing.

## Common failure points

- **DNS errors**: the name does not resolve.
- **Connection timeouts or refusals**: nothing listening, or a firewall in the way.
- **Certificate errors**: expired, wrong name or untrusted issuer.
- **4xx and 5xx responses**: the request was wrong, or the server failed.

Knowing which step failed narrows a problem quickly, and `curl -v` often shows it.

## Related technologies

The protocols in this lesson are [HTTP](/technology/http), [DNS](/technology/dns), [TLS](/technology/tls) and [TCP](/technology/tcp). Nginx is one widely used web server and reverse proxy. The infrastructure section includes a request-path diagram that follows the same route through CDN, load balancer and application.

## Sources

- https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview
- https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Critical_rendering_path
- https://www.rfc-editor.org/rfc/rfc9110
- https://www.rfc-editor.org/rfc/rfc9293
- https://www.rfc-editor.org/rfc/rfc1034

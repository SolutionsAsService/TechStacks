---
slug: "apis"
title: "APIs"
level: "intermediate"
summary: "What an API is, how HTTP and REST style APIs work, status codes, versioning, authentication, pagination, and how gRPC, GraphQL and OpenAPI relate."
minutes: 11
technologies: ["http", "grpc", "protobuf", "oauth", "websocket"]
glossary: []
further_reading: [{"title":"RFC 9110: HTTP Semantics","url":"https://www.rfc-editor.org/rfc/rfc9110"},{"title":"OpenAPI Specification","url":"https://spec.openapis.org/oas/latest.html"},{"title":"MDN: An overview of HTTP","url":"https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview"}]
order: 8
---

## What an API is

An **API** (application programming interface) is the agreed way for one piece of software to ask another to do something. A library has an API of functions; an operating system has system calls. In web development the term usually means a **network API**: a server exposes operations over HTTP (or another protocol) and other programs call them. The contract is what matters: names, inputs, outputs and errors. If the contract holds, either side can change its internals.

## HTTP as the foundation

Most web APIs sit on HTTP, whose semantics RFC 9110 defines. The pieces to know:

- **Method**: `GET` reads, `POST` creates or triggers, `PUT` replaces, `PATCH` partially changes, `DELETE` removes. RFC 9110 defines `GET`, `HEAD`, `OPTIONS` as safe (no intended state change), and `PUT`, `DELETE` and the safe methods as idempotent, meaning repeating the request has the same intended effect as sending it once.
- **Status code**: 2xx success (`200`, `201 Created`, `204 No Content`), 3xx redirect, 4xx client error (`400`, `401`, `403`, `404`, `409`, `422`, `429`), 5xx server error.
- **Headers**: metadata such as `Content-Type`, `Authorization`, `Cache-Control`.
- **Body**: commonly JSON.

A request and response:

```
POST /v1/orders HTTP/1.1
Host: api.example.com
Authorization: Bearer <token>
Content-Type: application/json

{"item": "book", "quantity": 2}
```

```
HTTP/1.1 201 Created
Location: /v1/orders/981
Content-Type: application/json

{"id": 981, "item": "book", "quantity": 2, "status": "pending"}
```

The same call from the command line:

```bash
curl -X POST https://api.example.com/v1/orders \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"item":"book","quantity":2}'
```

(`api.example.com` is a placeholder, not a real service.)

## REST style

**REST** (representational state transfer) is an architectural style from Roy Fielding's doctoral dissertation (I did not fetch it for this lesson, so check the original), built on resources identified by URLs and a uniform set of operations. In everyday use, "REST API" often means something looser: resource-oriented URLs plus HTTP methods and JSON. A typical layout:

```
GET    /v1/orders          list
POST   /v1/orders          create
GET    /v1/orders/981      read one
PATCH  /v1/orders/981      change
DELETE /v1/orders/981      remove
```

Use nouns for resources, let the method carry the verb, and return correct status codes. Because "REST" is used loosely, it is wise to say precisely what your API does rather than rely on the label.

## Designing for change

- **Versioning**: put a version in the path (`/v1/`) or a header, and avoid breaking changes inside a version. Adding an optional field is usually safe; renaming or removing one is not.
- **Pagination**: never return unbounded lists. Offset pagination (`?limit=20&offset=40`) is simple but can skip or repeat items when data changes; cursor pagination (`?after=<cursor>`) is more stable.
- **Idempotency keys**: for `POST` operations that must not run twice, such as payments, accept a client-supplied key so a retry returns the original result. This is a convention used by several providers, not part of HTTP.
- **Errors**: return a consistent body with a machine-readable code and a human-readable message, along with the right status.
- **Rate limiting**: respond with `429` and tell clients when to retry.

## Authentication and authorisation

**Authentication** establishes who is calling; **authorisation** decides what they may do. Common mechanisms are API keys, bearer tokens and **OAuth 2.0**, a framework for delegated access in which a user lets one application act on another's behalf with limited scope. OpenID Connect adds an identity layer on top of OAuth. Always use TLS, check authorisation on every request on the server, and never put secrets in URLs, which are often logged.

## Describing an API

The **OpenAPI Specification** is a standard, language-independent format for describing HTTP APIs in YAML or JSON. A description can drive documentation, client generation and request validation.

```yaml
openapi: 3.0.3
info: {title: Orders, version: "1.0.0"}
paths:
  /v1/orders/{id}:
    get:
      parameters:
        - {name: id, in: path, required: true, schema: {type: integer}}
      responses:
        "200": {description: The order}
        "404": {description: Not found}
```

Check the specification page for the current version when you start a project.

## Other styles

- **GraphQL**: one endpoint where the client names the fields it wants. It reduces over- and under-fetching but moves complexity to the server, such as query cost control and caching.
- **gRPC**: a remote procedure call framework that uses Protocol Buffers as its interface definition and message format, and runs over HTTP/2. It suits service-to-service calls and streaming; browsers need a gateway or a compatible layer.
- **WebSocket** and server-sent events: long-lived connections for pushing updates.
- **Webhooks**: the provider calls your URL when something happens. Verify signatures, and expect duplicates and retries.

None is universally better. REST over JSON is widely understood and easy to debug with curl; gRPC gives typed contracts and efficient binary messages. Choose by who the clients are and how the API will be used.

## A checklist before publishing

1. Every endpoint has documented inputs, outputs and errors.
2. Inputs are validated; unknown fields are handled deliberately.
3. Auth and rate limits are in place.
4. List endpoints are paginated.
5. Changes can be made without breaking existing clients.

## Related technologies

HTTP is the base protocol; gRPC and Protocol Buffers form an RPC alternative; OAuth 2.0 covers delegated authorisation; WebSocket supports persistent connections.

## Sources

- https://www.rfc-editor.org/rfc/rfc9110
- https://spec.openapis.org/oas/latest.html
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview

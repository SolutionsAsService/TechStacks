---
slug: "api-design"
title: "API design: resources, errors and versioning"
level: "intermediate"
summary: "How to shape an HTTP API so it stays predictable: resource naming, method semantics, error bodies, pagination, idempotent retries and versioning."
minutes: 9
technologies: ["http", "oauth", "grpc", "protobuf"]
glossary: []
further_reading: [{"title":"RFC 9110: HTTP Semantics","url":"https://www.rfc-editor.org/rfc/rfc9110"},{"title":"RFC 9457: Problem Details for HTTP APIs","url":"https://www.rfc-editor.org/rfc/rfc9457"},{"title":"MDN: HTTP caching","url":"https://developer.mozilla.org/en-US/docs/Web/HTTP/Caching"}]
order: 23
---

## Design is about the contract

The lesson on APIs explains what an API is. This one is about the decisions that make a web API pleasant or painful a year after release. An API is a contract with callers you cannot see and often cannot change, so the cost of a bad choice is paid for as long as the API lives. Good design mostly means being boring and consistent: the same concept has the same name, the same shape and the same error format everywhere.

## Model resources, not procedures

A common HTTP style names things (nouns) and lets the method say what to do. An order is a resource, so the paths are:

```
GET    /v1/orders            list orders
POST   /v1/orders            create an order
GET    /v1/orders/42         read one order
PATCH  /v1/orders/42         change some fields
DELETE /v1/orders/42         remove it
GET    /v1/orders/42/items   a sub-collection
```

Plural collection names, lower-case words and stable identifiers are conventions rather than rules, but breaking them inside one API forces every caller to memorise exceptions. Not every operation fits a noun. "Cancel an order" can be a state change (`PATCH` with a status) or a sub-resource (`POST /v1/orders/42/cancellation`). Pick one approach and use it throughout.

Method semantics matter because intermediaries and clients act on them. RFC 9110 defines `GET`, `HEAD` and `OPTIONS` as safe, and says `PUT` and `DELETE` are idempotent along with the safe methods. A client library may retry an idempotent request after a dropped connection without asking you. If your `GET` endpoint changes data, a prefetching browser or a crawler can trigger it.

## Status codes and errors

Use the status code for the class of outcome and a body for the detail. `400` for a malformed request, `401` when credentials are missing or invalid, `403` when they are valid but not allowed, `404` for an unknown resource, `409` when the request conflicts with current state, `422` when the syntax is fine but the content is not acceptable, `429` when the caller is sending too much. RFC 9110 defines all of these, and `429` is often paired with a `Retry-After` header.

Do not invent an error shape per endpoint. RFC 9457 defines "problem details", a JSON object served as `application/problem+json`. Its standard members are `type` (a URI identifying the kind of problem), `title`, `status`, `detail` and `instance`, and you can add your own members:

```json
{
  "type": "https://api.example.com/problems/out-of-stock",
  "title": "Item out of stock",
  "status": 409,
  "detail": "Item 17 has 0 units available.",
  "instance": "/v1/orders/42",
  "item_id": 17
}
```

The RFC describes `status` as advisory: the real status is on the response line. Callers should branch on `type`, never on the wording of `detail`, which you are free to reword. Keep stack traces and internal identifiers out of error bodies.

## Pagination, filtering and consistency

Any list that can grow must be paginated from day one, because adding pagination later changes the response shape. There are two common schemes:

- **Offset**: `?limit=50&offset=100`. Easy to build and allows jumping to a page, but the database still has to walk past the skipped rows, and rows inserted during paging cause duplicates or gaps.
- **Cursor**: `?limit=50&after=<opaque token>`. The token encodes the position of the last item seen. It handles concurrent inserts better and scales with deep lists, but you cannot jump to page 40.

Return the next cursor in the body and treat it as opaque, so you can change its encoding later. Filtering and sorting work best as explicit, whitelisted query parameters (`?status=paid&sort=-created_at`). Documenting which fields are sortable also tells you which indexes the database needs.

## Retries and idempotency

Networks fail between "the server did the work" and "the client heard about it". A client that times out on `POST /v1/payments` cannot know whether the payment happened. If it retries blindly, it may charge twice. A widely used convention is a client-generated key sent in a header (often called `Idempotency-Key`); the server stores the first result under that key and replays it for repeats. This header is a convention used by some payment APIs, not part of RFC 9110, so document exactly what you accept and how long keys are remembered.

For updates, conditional requests prevent lost writes. Return an `ETag` on reads, require callers to send it back in `If-Match` on writes, and answer `412 Precondition Failed` when it no longer matches. RFC 9110 specifies these headers.

## Versioning and change

The safest way to version is to avoid needing it: only make additive changes. Adding an optional request field or a new response field is compatible if clients ignore unknown fields; removing or renaming a field, changing a type, or tightening validation is breaking. When you must break, the usual options are:

1. A version in the path (`/v1/`, `/v2/`): visible, easy to route and cache, but it versions the whole API at once.
2. A version in a header or media type: keeps URLs stable but is harder to try from a browser.
3. A date-pinned version per account: lets each caller upgrade on their own schedule, at the cost of carrying many behaviours.

Whatever you choose, publish a deprecation policy, announce removals before they happen, and measure real usage per version before turning one off.

## Authentication and other styles

Authenticate callers with a standard such as OAuth 2.0 bearer tokens rather than a homemade scheme, and scope tokens to the least access needed. Rate-limit per caller and say so in the docs.

HTTP and JSON are not the only choice. gRPC uses Protocol Buffers as its schema and interface language, which gives generated clients and strict typing at the cost of poorer browser and curl ergonomics. Many teams use gRPC between internal services and HTTP and JSON for public APIs, though that is a common practice, not a rule.

## Related technologies

HTTP carries the contract; OAuth handles delegated access; gRPC and Protocol Buffers are the main alternative for service to service calls.

## Sources

- https://www.rfc-editor.org/rfc/rfc9110
- https://www.rfc-editor.org/rfc/rfc9457
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Caching

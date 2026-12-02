---
slug: "caching"
title: "Caching: where, what and when to invalidate"
level: "intermediate"
summary: "The layers of caching from browser to database, how HTTP caching headers work, common application patterns such as cache-aside, eviction, and the hard part: invalidation."
minutes: 9
technologies: ["http", "redis", "valkey", "nginx", "cloudflare"]
glossary: []
further_reading: [{"title":"RFC 9111: HTTP Caching","url":"https://www.rfc-editor.org/rfc/rfc9111"},{"title":"MDN: HTTP caching","url":"https://developer.mozilla.org/en-US/docs/Web/HTTP/Caching"},{"title":"Redis: key eviction","url":"https://redis.io/docs/latest/develop/reference/eviction/"}]
order: 24
---

## What a cache is for

A cache keeps a copy of something expensive to produce or fetch so the next request can be served faster or cheaper. It trades **freshness** and **memory** for **speed** and **load**. Every caching decision comes back to three questions: what may be reused, for how long, and who is allowed to reuse it. A cache that answers quickly with wrong data is worse than no cache.

## The layers

A request can be answered at several points:

```
browser cache -> CDN / shared proxy -> reverse proxy -> app memory -> shared cache (Redis) -> database
```

- **Browser (private) cache**: tied to one user, so it may hold personalised responses.
- **CDN or shared proxy**: serves many users, so it must never store a response meant for one person.
- **Reverse proxy**: software such as NGINX can cache upstream responses in front of an application.
- **Application cache**: an in-process map is fastest but each instance has its own copy; a shared store such as Redis or Valkey gives every instance the same view.
- **Database caches**: buffer pools and query caches inside the database itself.

The closer to the user a hit is served, the more work it saves, and the harder invalidation is, because you control fewer copies.

## HTTP caching

HTTP has a built-in caching model, specified in RFC 9111 and described for developers on MDN. The server states the rules in response headers:

```
HTTP/1.1 200 OK
Cache-Control: public, max-age=3600
ETag: "v42"
Vary: Accept-Encoding
```

- `max-age=3600` says the response is fresh for an hour; during that time a cache may reuse it without asking.
- `public` allows shared caches to store it; `private` restricts it to a single user's cache.
- `no-store` tells caches not to store the response at all. `no-cache` is different and often misread: the response may be stored but must be revalidated before reuse.
- `ETag` and `Last-Modified` enable **revalidation**: after the response goes stale the cache sends `If-None-Match` and the server answers `304 Not Modified` with no body when nothing changed, saving the transfer.
- `Vary` lists request headers that change the response, so a cache keeps separate copies (for example per encoding). Forgetting it can serve the wrong variant.

RFC 5861 adds two extensions, `stale-while-revalidate` and `stale-if-error`, which let a cache serve a stale copy while it refreshes in the background or when the origin returns an error. Support for these extensions varies between caches, so check yours.

A well-known practice for static assets is to put a content hash in the file name (`app.3f9a1c.js`) and serve it with a long `max-age`. A change produces a new URL, so the old copies never need invalidating. This is a convention, not part of the standard.

## Application cache patterns

The most common pattern is **cache-aside** (also called lazy loading): the application checks the cache, and on a miss reads the database and stores the result.

```python
def get_user(user_id):
    key = f"user:{user_id}"
    cached = cache.get(key)
    if cached is not None:
        return cached
    user = db.query_user(user_id)
    cache.set(key, user, ex=300)   # expire after 300 seconds
    return user
```

Other patterns move the work elsewhere. **Write-through** updates the cache and the database together; **write-behind** acknowledges after the cache write and persists later, which is faster but risks losing data if the cache fails before flushing. Cache-aside is usually the simplest to reason about because the database stays the source of truth.

## Expiry and eviction

Two separate mechanisms limit a cache. **Expiry** removes an entry after its time to live. **Eviction** removes entries when memory is full. Redis, for example, takes a `maxmemory` limit and a `maxmemory-policy`; its documentation lists policies such as `noeviction` (refuse writes that need memory), `allkeys-lru` (evict least recently used keys) and `volatile-ttl` (prefer keys with the shortest remaining time to live). Choose by workload: a pure cache usually wants an evicting policy, whereas data you cannot recompute should not live only in a cache that may evict it.

## Invalidation, the hard part

There are three basic strategies, often combined:

1. **Time to live**: accept that data may be stale for up to N seconds. Simple and bounded.
2. **Explicit invalidation**: delete or update the cache entry whenever the data changes. Fresh, but every write path must remember to do it, and a missed path leaves stale data indefinitely.
3. **Versioned keys**: include a version or timestamp in the key, so a change simply stops being looked up under the old key.

Race conditions are real. If one request reads old data from the database and another updates then deletes the cache entry, the first request can write the old value back after the delete. A short TTL as a backstop limits the damage of such races.

## Problems to plan for

- **Cache stampede**: a popular key expires and many requests rebuild it at once, hitting the database together. Mitigations include request coalescing (one rebuild, others wait), early refresh, and adding random jitter to TTLs so keys do not expire together.
- **Caching errors and empty results**: cache a "not found" briefly, or every miss for a nonexistent id goes to the database.
- **Cold start**: after a restart the cache is empty and the database takes the full load.
- **Leaking private data**: a shared cache keyed only on the URL can serve one user's data to another. Include identity in the key or mark the response `private`.
- **Measure**: track hit ratio and latency. A cache with a low hit ratio adds complexity and cost without benefit.

## Related technologies

Redis and Valkey are in-memory data stores widely used as shared application caches; NGINX can cache as a reverse proxy; Cloudflare operates a CDN, which is a shared HTTP cache; HTTP defines the cache semantics themselves.

## Sources

- https://www.rfc-editor.org/rfc/rfc9111
- https://datatracker.ietf.org/doc/html/rfc5861
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Caching
- https://redis.io/docs/latest/develop/reference/eviction/

---
slug: "service-meshes-and-gateways"
title: "Service meshes and API gateways"
level: "advanced"
summary: "How API gateways handle traffic entering a system and service meshes handle traffic between services: data and control planes, sidecars versus ambient mode, mTLS, the Kubernetes Gateway API, and the costs."
minutes: 12
technologies: ["istio", "envoy", "linkerd", "kong", "kubernetes", "traefik", "nginx"]
glossary: []
further_reading: [{"title":"Kubernetes: Gateway API","url":"https://kubernetes.io/docs/concepts/services-networking/gateway/"},{"title":"Istio: What is Istio?","url":"https://istio.io/latest/docs/overview/what-is-istio/"},{"title":"Istio: Data plane modes","url":"https://istio.io/latest/docs/overview/dataplane-modes/"},{"title":"microservices.io: API gateway pattern","url":"https://microservices.io/patterns/apigateway.html"}]
order: 30
---

## Two different problems

When an application is split into many services, two kinds of network traffic need managing.

- **North-south traffic** enters the system from outside: browsers, mobile apps and third-party clients calling in. The tool at this edge is an **API gateway** (or ingress controller).
- **East-west traffic** flows between your own services. The tool here is a **service mesh**.

The two overlap in features (routing, TLS, retries, telemetry), which causes confusion, but they sit at different places and answer to different concerns.

```text
                    north-south                         east-west
 client ------> [ API gateway ] ------> service A <---------> service B
                (entry point)             |  proxy              |  proxy
                                          +---- mesh control plane ----+
```

## The API gateway

Chris Richardson's microservices.io pattern describes an API gateway as a single entry point into the application, routing and composing requests to services. His motivating example is a product details page that needs several clients (desktop browsers, native mobile apps, third-party REST consumers) to get data that lives in many services; without a gateway every client must know every service.

Typical gateway responsibilities, described in general terms (a particular product may offer only some of them):

- Routing a request path or host to the right backend.
- Terminating TLS and authenticating callers, for example validating tokens issued through OAuth 2.0 or OpenID Connect.
- Rate limiting and quotas.
- Request and response transformation, and aggregating several backend calls into one response.
- Emitting logs, metrics and traces for all incoming traffic.

Kong, Traefik, NGINX and Envoy-based gateways are examples of software used in this role. The risk to plan for is the gateway turning into a shared bottleneck, a single point of failure, or a place where business logic accumulates. Run several replicas and keep it to cross-cutting concerns.

## Gateways in Kubernetes: Ingress and the Gateway API

Kubernetes' original answer is **Ingress**: an object exposing HTTP and HTTPS routes from outside the cluster to Services, fulfilled by an Ingress controller. Its documentation states that Ingress does not expose arbitrary ports or protocols, that the API is generally available and will not be removed, and that it is **frozen**: no further changes or updates are planned. Extra behaviour was historically added through controller-specific annotations.

The successor is the **Gateway API**, which the Kubernetes docs describe as an add-on providing a role-oriented, portable, expressive and extensible way to configure advanced traffic routing. Its design splits responsibilities among roles: infrastructure provider, cluster operator and application developer. It has four stable kinds: `GatewayClass` (a class of gateways managed by a controller), `Gateway`, `HTTPRoute` and `GRPCRoute`. Header-based matching and traffic weighting, which Ingress could only do with custom annotations, are part of the API itself.

A cluster operator owns the Gateway, and an application team attaches a route to it:

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: public
spec:
  gatewayClassName: example-class
  listeners:
    - name: http
      protocol: HTTP
      port: 80
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: orders
spec:
  parentRefs:
    - name: public
  rules:
    - backendRefs:
        - name: orders-v2
          port: 8080
          weight: 10
        - name: orders-v1
          port: 8080
          weight: 90
```

The `gatewayClassName` is a placeholder; it must name a class installed by a controller you run. The weights send roughly one request in ten to the new version, a canary release. Check the Gateway API reference for the exact fields supported by your controller's conformance level.

## The service mesh

A service mesh moves network concerns for service-to-service calls out of application code and into infrastructure. Istio's documentation describes a mesh as layering transparently onto existing distributed applications to secure, connect and monitor services, with few or no code changes. Features it lists include:

- mutual TLS encryption with identity-based authentication and authorization between services (**mTLS**: both sides present certificates, so each proves who it is);
- load balancing for HTTP, gRPC, WebSocket and TCP traffic;
- routing rules, retries, failover and fault injection;
- policy such as rate limits;
- automatic metrics, logs and traces for traffic inside the cluster.

A mesh is split into two parts. The **data plane** is the set of proxies that mediate all network communication between services and report telemetry. The **control plane** is the set of system services that configure those proxies. Envoy, described by its documentation as an L7 proxy and communication bus designed for service-oriented architectures, runs as a self-contained process alongside each application server so the application talks to localhost and is unaware of the network topology. Istio's sidecar mode uses Envoy this way; Linkerd, a separate mesh, documents automatic mTLS for TCP communication between meshed pods.

```text
 pod A                                   pod B
 +-----------+   mTLS    +-----------+
 | app  proxy|---------->|proxy  app |
 +-----^-----+           +-----^-----+
       |   config / certs      |
       +-------- control plane +
```

## Sidecar and ambient modes

Istio currently documents three data plane modes. In **sidecar** mode a proxy is deployed alongside every workload. In **ambient** mode, node-level `ztunnel` proxies run as a DaemonSet, so there is no per-pod proxy for the base layer. The third is proxyless. The trade-off is operational: sidecars give per-workload control but add a proxy to every pod to schedule, upgrade and pay resources for; shared node proxies reduce that overhead but change where the isolation boundaries sit. Istio's own page on data plane modes compares which Layer 4 and Layer 7 features each supports, so consult it before assuming a feature is available in a given mode.

## Do you need one?

A mesh helps when you have many services, a need for uniform mTLS and telemetry, and a platform team to run it. It costs complexity, extra moving parts to debug, added latency for each proxy hop (measure it in your environment rather than assuming a figure), and upgrade work. Many systems are well served by a gateway plus a client library or plain Kubernetes networking. Adopt a mesh for a concrete requirement, such as encrypting all internal traffic with managed identities, not by default.

## Related technologies

Istio and Linkerd are service meshes. Envoy is the proxy behind Istio's sidecar mode and many gateways. Kong, Traefik and NGINX are used as gateways or ingress controllers. Kubernetes defines Ingress and the Gateway API.

## Sources

- microservices.io, "API gateway": https://microservices.io/patterns/apigateway.html
- Kubernetes, "Gateway API": https://kubernetes.io/docs/concepts/services-networking/gateway/
- Kubernetes, "Ingress": https://kubernetes.io/docs/concepts/services-networking/ingress/
- Istio, "What is Istio?": https://istio.io/latest/docs/overview/what-is-istio/
- Istio, "Data plane modes": https://istio.io/latest/docs/overview/dataplane-modes/
- Envoy, "What is Envoy": https://www.envoyproxy.io/docs/envoy/latest/intro/what_is_envoy
- Linkerd, "Automatic mTLS": https://linkerd.io/2/features/automatic-mtls/

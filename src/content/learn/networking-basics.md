---
slug: "networking-basics"
title: "Networking basics"
level: "intermediate"
summary: "The layers of network communication, IP addresses and ports, TCP versus UDP, DNS, and the commands to see what your machine is doing on a network."
minutes: 11
technologies: ["tcp", "udp", "dns", "http", "tls", "ipv6"]
glossary: []
further_reading: [{"title":"RFC 9293: Transmission Control Protocol","url":"https://www.rfc-editor.org/rfc/rfc9293"},{"title":"RFC 1034: Domain Names, Concepts and Facilities","url":"https://www.rfc-editor.org/rfc/rfc1034"},{"title":"MDN: How the web works","url":"https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works"}]
order: 9
---

## Layers

Network communication is organised in **layers**, each using the one below and offering a service to the one above. A simple four-layer view:

```
Application   HTTP, DNS, SSH        what the programs say
Transport     TCP, UDP              process-to-process delivery, ports
Internet      IP (IPv4, IPv6)       host-to-host routing across networks
Link          Ethernet, Wi-Fi       one hop on one local network
```

The seven-layer OSI model is also taught, but the internet protocols map more naturally to the four-layer view. Each layer **encapsulates** the one above: an HTTP message goes inside a TCP segment, inside an IP packet, inside a link frame.

## IP addresses and routing

Every host on an IP network has an **address**. IPv4 addresses are 32 bits, written as four decimal numbers such as `192.0.2.10`; IPv6 addresses are 128 bits, written in hexadecimal groups such as `2001:db8::10`. (Those example addresses are reserved for documentation.) Addresses in ranges such as `10.0.0.0/8`, `172.16.0.0/12` and `192.168.0.0/16` are **private** and not routed on the public internet; home and office networks usually use them together with network address translation (NAT).

The `/24` style suffix, **CIDR notation**, says how many leading bits identify the network. `192.168.1.0/24` is a network whose first 24 bits are fixed, leaving room for 254 usable host addresses.

**Routers** forward packets between networks by looking up the destination in a routing table, one hop at a time. Between large organisations, routes are exchanged with BGP, covered in the protocols lesson.

## Ports and sockets

An IP address finds a machine; a **port** (a 16-bit number) finds a program on it. A connection is identified by the pair of address and port at each end. Servers **listen** on well-known ports (HTTP on 80, HTTPS on 443, SSH on 22 by convention) and clients use temporary ports.

```bash
ss -tlnp            # TCP listening sockets and their processes (Linux)
```

## TCP and UDP

The two main transport protocols make different promises.

**TCP** provides a reliable, ordered byte stream. It opens a connection with a three-way handshake, numbers the data, retransmits what is lost and slows down when the network is congested (RFC 9293). That is why web pages, email and file transfers use it.

**UDP** sends independent datagrams with no connection, no ordering and no retransmission. It has less overhead and no delay waiting for lost data, which suits DNS queries, some games and real-time media. If you need reliability on UDP, the application or a protocol above it must supply it; QUIC does this for HTTP/3.

## Names: DNS

People use names; networks use addresses. The **Domain Name System** is a distributed, hierarchical database that maps names to data, most often addresses. RFC 1034 describes the concepts: a tree of domains, name servers that hold the data for zones, and resolvers that look names up for clients.

```bash
dig example.com A          # IPv4 address records
dig example.com AAAA       # IPv6 address records
dig +short NS example.com  # authoritative name servers
```

Answers carry a **TTL**, the time they may be cached. Short TTLs let you change addresses quickly but increase lookups; long TTLs reduce load but make changes slow to spread. `dig` and `nslookup` are widely available diagnostic tools.

## A request, end to end

```
1. App asks resolver: example.com ?        (DNS over UDP, or TCP)
2. Resolver answers: 203.0.113.7           (documentation address)
3. Host picks a free local port, e.g. 49152
4. TCP handshake to 203.0.113.7:443
5. TLS handshake; certificate checked
6. HTTP request/response travels as encrypted TCP data
7. Each packet crosses several routers and links
```

## Security at the network edge

- A **firewall** permits or blocks traffic by address, port and direction. Default-deny inbound is a sound starting policy.
- **TLS** encrypts and authenticates application traffic; it does not hide the destination address.
- **SSH** provides encrypted remote login and tunnels.
- **VPNs** such as WireGuard create an encrypted link between networks or hosts.

## Diagnosing problems

Work from the bottom up and note which step fails.

```bash
ip addr                       # do I have an address? (Linux)
ping -c 3 192.0.2.1           # is the host reachable at IP level?
traceroute example.com        # which hops does traffic take?
dig example.com               # does the name resolve?
curl -v https://example.com  # do TCP, TLS and HTTP succeed?
nc -vz example.com 443        # can I open a TCP connection to this port?
```

Remember that ping may be blocked by a firewall even when a service works, so a failed ping alone is not proof of an outage.

## Latency and bandwidth

**Bandwidth** is how much data per second a link can carry; **latency** is how long a message takes to cross. They differ, and for many small requests latency dominates. Each round trip, such as a handshake, adds one latency. Reducing round trips (keeping connections open, caching, serving from nearby locations) often helps more than more bandwidth. The actual numbers depend on distance and equipment, so measure them in your own environment.

## Related technologies

TCP, UDP, DNS, HTTP and TLS are the protocols above; IPv6 is the newer IP version. The networking protocols lesson later in the series goes deeper into TCP, TLS, QUIC and BGP.

## Sources

- https://www.rfc-editor.org/rfc/rfc9293
- https://www.rfc-editor.org/rfc/rfc1034
- https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works

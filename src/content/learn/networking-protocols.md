---
slug: "networking-protocols"
title: "Networking protocols"
level: "advanced"
summary: "A close look at the protocol stack: IP, TCP reliability, UDP, TLS 1.3, HTTP versions, QUIC and DNS, with packet-level reasoning and commands to observe each layer."
minutes: 14
technologies: ["tcp", "udp", "quic", "tls", "http", "http2", "http3", "dns", "bgp"]
glossary: []
further_reading: [{"title":"RFC 9293: Transmission Control Protocol","url":"https://www.rfc-editor.org/rfc/rfc9293.html"},{"title":"RFC 9000: QUIC","url":"https://www.rfc-editor.org/rfc/rfc9000.html"},{"title":"RFC 8446: TLS 1.3","url":"https://www.rfc-editor.org/rfc/rfc8446.html"},{"title":"RFC 9114: HTTP/3","url":"https://www.rfc-editor.org/rfc/rfc9114.html"}]
order: 17
---

## Layers and encapsulation

Network software is organised in layers, each using the one below. Data from an application is wrapped in a header at each layer on the way down and unwrapped on the way up.

```text
 Application   HTTP request / DNS query / TLS records
 Transport     TCP segment or UDP datagram (ports)
 Internet      IP packet (addresses, hop limit)
 Link          Ethernet / Wi-Fi frame (local delivery)
```

IP delivers packets on a best-effort basis between addresses: it may drop, duplicate or reorder them. Everything above is about what to do about that. Routing between networks is the job of protocols such as BGP, which exchanges reachability information between autonomous systems on the internet.

## UDP: thin and honest

UDP adds ports and a checksum to IP and nothing else. Each datagram is independent; there is no connection, retransmission or ordering. That suits DNS queries, real-time media and games, where a late packet is worthless, and it suits protocols that want to build their own reliability on top, as QUIC does.

## TCP: a reliable byte stream

RFC 9293 states that TCP provides a reliable, in-order, byte-stream service to applications. It builds that over IP with several mechanisms:

- **Connection setup.** A three-way handshake (SYN, SYN-ACK, ACK) establishes state and agrees initial sequence numbers.
- **Sequence numbers and acknowledgements.** Each byte is numbered; the receiver acknowledges what it has, and the sender retransmits what is not acknowledged in time.
- **Flow control.** The receiver advertises a window, the amount of data it can accept, so a fast sender does not overrun a slow receiver.
- **Congestion control.** The sender limits its rate based on signs of loss or delay so that the network is shared sensibly. The algorithms are specified in companion documents and vary by operating system; check which your system uses.

One consequence matters for web performance: TCP delivers bytes in order, so a lost segment holds back all later data on that connection until it is retransmitted. This is head-of-line blocking at the transport layer.

```bash
ss -tin dst example.org      # per-connection TCP details on Linux
tcpdump -n -i any 'tcp port 443 and host example.org' -c 10
```

## TLS 1.3: a secure channel

RFC 8446 states the primary goal of TLS is to provide a secure channel between two communicating peers, needing from the transport only a reliable, in-order data stream. The channel gives authentication of the server (and optionally the client), confidentiality and integrity. A TLS 1.3 handshake, in outline:

```text
 client --ClientHello (supported ciphers, key share)------------->
 client <--ServerHello (key share), certificate, Finished--------- server
 client --Finished------------------------------------------------>
 application data protected by keys derived from the exchange
```

The key exchange gives forward secrecy for the ephemeral modes, so recorded traffic cannot be decrypted later if the server's long-term key leaks. The RFC also defines a 0-RTT mode that lets a resuming client send data in its first flight, with an anti-replay caveat: such data can be replayed by an attacker, so it should be limited to operations that are safe to repeat. Inspect a real handshake with:

```bash
openssl s_client -connect example.org:443 -tls1_3 -servername example.org </dev/null
curl -v --tlsv1.3 https://example.org/ -o /dev/null
```

Certificates bind a name to a public key and are validated against trusted authorities; expiry and name mismatch are the most common operational failures.

## HTTP across versions

HTTP is the application protocol of the web: requests with a method, target and headers, and responses with a status and body. Its semantics (methods, status codes, caching, headers) are stable across versions; what changes is how messages are carried.

- **HTTP/1.1** sends text messages over TCP. One request at a time per connection, so browsers open several connections.
- **HTTP/2** keeps the semantics but uses a binary framing layer and multiplexes many streams over one TCP connection, with header compression. TCP's head-of-line blocking remains: one lost packet stalls all streams.
- **HTTP/3** (RFC 9114) maps HTTP onto QUIC. The RFC notes that QUIC provides features desirable for HTTP, such as stream multiplexing and per-stream flow control, and HTTP/3 uses QPACK for header compression.

```bash
curl -I --http1.1 https://example.org/
curl -I --http2 https://example.org/
curl -I --http3 https://example.org/    # only if your curl build supports it
```

## QUIC

RFC 9000 defines QUIC as a UDP-based multiplexed and secure transport. It runs over UDP and implements reliability, congestion control and stream multiplexing itself, with TLS 1.3 integrated into its handshake. Because streams are independent inside the connection, loss on one stream does not stall the others. Connections are identified by connection IDs rather than only the address and port tuple, which allows a connection to survive a change of network path. QUIC encrypts most of its own headers; one result is that middleboxes can no longer inspect or modify it as freely, which was a design aim and also a deployment difficulty (some networks block or throttle UDP). Servers advertise HTTP/3 availability to clients, and clients fall back to TCP when QUIC does not work.

## DNS

DNS maps names to records. A stub resolver on your machine asks a recursive resolver, which walks from the root to the top-level domain to the authoritative server and caches answers for the record's time-to-live. Classic DNS uses UDP on port 53 with TCP as a fallback for larger answers.

```bash
dig +trace example.org
dig example.org AAAA +short
```

Caching is why a DNS change can take time to be seen everywhere, and why a short TTL helps before a planned migration.

## Debugging approach

Work up the stack: can you reach the address (`ping`, `traceroute`), does the port accept connections (`nc -vz host 443`), does TLS complete, does the HTTP response look right? Each step eliminates a layer. Remember that a firewall may drop ICMP and still allow TCP, so a failed ping alone proves little.

## Related technologies

TCP, UDP and QUIC are transports; TLS secures them; HTTP, HTTP/2 and HTTP/3 are application protocols; DNS handles naming; BGP handles inter-network routing.

## Sources

- RFC 9293 (TCP): https://www.rfc-editor.org/rfc/rfc9293.html
- RFC 9000 (QUIC): https://www.rfc-editor.org/rfc/rfc9000.html
- RFC 8446 (TLS 1.3): https://www.rfc-editor.org/rfc/rfc8446.html
- RFC 9114 (HTTP/3): https://www.rfc-editor.org/rfc/rfc9114.html

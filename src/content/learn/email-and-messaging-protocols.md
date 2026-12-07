---
slug: "email-and-messaging-protocols"
title: "Email and messaging protocols"
level: "intermediate"
summary: "How SMTP moves mail, IMAP reads it, DNS and TCP get the bytes there, TLS protects the session, and how MQTT, AMQP and ZeroMQ differ from store-and-forward email."
minutes: 17
technologies: ["smtp", "imap", "tls", "dns", "tcp", "mqtt", "amqp", "zeromq"]
glossary: []
further_reading: [{"title":"RFC 5321: Simple Mail Transfer Protocol","url":"https://www.rfc-editor.org/rfc/rfc5321.txt"},{"title":"RFC 3501: Internet Message Access Protocol, Version 4rev1","url":"https://www.rfc-editor.org/rfc/rfc3501.txt"},{"title":"RFC 3207: SMTP Service Extension for Secure SMTP over TLS","url":"https://www.rfc-editor.org/rfc/rfc3207.txt"},{"title":"RFC 5322: Internet Message Format","url":"https://www.rfc-editor.org/rfc/rfc5322.txt"},{"title":"MQTT Version 5.0, OASIS Standard","url":"https://docs.oasis-open.org/mqtt/mqtt/v5.0/mqtt-v5.0.html"},{"title":"AMQP Version 1.0, Part 0: Overview","url":"https://docs.oasis-open.org/amqp/core/v1.0/os/amqp-core-overview-v1.0-os.html"}]
order: 32
---

## Two different jobs

Email is not one protocol. Sending a message and reading a mailbox are separate jobs, defined by separate specifications. RFC 5321 specifies the Simple Mail Transfer Protocol, which transports a mail object containing an envelope and content between SMTP servers. RFC 3501, the IMAP4rev1 specification, says in its abstract that it allows a client to access and manipulate electronic mail messages on a server, permits manipulation of remote mail folders in a way functionally equivalent to local folders, and can resynchronize an offline client with the server. Its abstract also states explicitly that IMAP4rev1 does not specify a means of posting mail; that function is handled by a mail transfer protocol.

This split explains a mail client's configuration. When you send, the client talks SMTP to a mail server. When you read, it talks IMAP to the server that holds your folders. The message itself is not an SMTP concept: RFC 5322 specifies the Internet Message Format, a syntax framework of header fields followed by an optional body of US-ASCII lines. It says the only required header fields are the origination date field and the originator address field(s).

## How the bytes get there

Underneath both protocols is a reliable stream. RFC 9293 specifies TCP as an important transport-layer protocol in the Internet protocol stack. RFC 3501 assumes a reliable data stream such as TCP and states that an IMAP4rev1 server listens on port 143 when TCP is used; RFC 5321 says an SMTP server should listen on the port IANA specified as port 25.

Names matter as much as ports. RFC 1035 defines the domain system and lists MX as a mail exchange resource record; RFC 5321 says intermediate hosts on a mail path are usually determined via the DNS MX record, not by guessing a hostname. So a sending server resolves the recipient domain's mail exchangers, opens a TCP connection to one of them, and begins an SMTP conversation. The SMTP server may be a relay: RFC 5321 describes mail relaying across networks.

Confidentiality is a separate negotiation. RFC 8446 specifies TLS 1.3 as a protocol designed to prevent eavesdropping, tampering and message forgery. RFC 3207 defines the STARTTLS SMTP extension: STARTTLS is an EHLO keyword and a new SMTP verb with no parameters, telling the client that the server is currently able to negotiate TLS. After the client issues STARTTLS, the server replies with `220 Ready to start TLS`, `501 Syntax error (no parameters allowed)` or `454 TLS not available due to temporary reason`. RFC 3207 notes that a client receiving the temporary-failure reply must decide, by local policy, whether to continue without TLS: acceptance of a message is a protocol event, not a guarantee about what the recipient will see.

## A wire-level SMTP session

RFC 5321's appendix includes an example of mail sent from host bar.com to recipients at foo.com. Shortened, it looks like this; `S:` lines are the server and `C:` lines are the client:

```
S: 220 foo.com Simple Mail Transfer Service Ready
C: EHLO bar.com
S: 250-foo.com greets bar.com
S: 250-8BITMIME
S: 250-SIZE
S: 250-DSN
S: 250 HELP
C: MAIL FROM:<Smith@bar.com>
S: 250 OK
C: RCPT TO:<Jones@foo.com>
S: 250 OK
C: DATA
S: 354 Start mail input; end with <CRLF>.<CRLF>
C: Blah blah blah...
C: .
S: 250 OK
C: QUIT
S: 221 foo.com Service closing transmission channel
```

Several design decisions are visible here. The client greets with EHLO and the server advertises extensions in a multiline reply. `MAIL FROM` starts a mail transaction, `RCPT TO` adds recipients and `DATA` transfers the content; RFC 5321 says a mail transaction consists of a transaction beginning command, one or more RCPT commands and a DATA command in that order, and that RSET, a new EHLO or QUIT can abort it. The single-dot line terminates the data. Replies are formally a three-digit code, a space, a line of text and CRLF, or a multiline reply; RFC 5321 defines the first-digit classes as `2yz` positive completion, `3yz` positive intermediate, `4yz` transient negative and `5yz` permanent negative completion, and says a positive completion status after DATA means the server accepts responsibility for the message. The recipient address in `RCPT TO` is an envelope address, distinct from the RFC 5322 header fields a person sees.

IMAP conversations look different. RFC 3501 says each client command is prefixed with an identifier called a tag, with a different tag per command, and that interactions are lines ending in CRLF. Its SELECT example shows a tagged command followed by untagged server data and a tagged completion result:

```
C: A142 SELECT INBOX
S: * 172 EXISTS
S: * 1 RECENT
S: * OK [UNSEEN 12] Message 12 is first unseen
S: * FLAGS (\Answered \Flagged \Deleted \Seen \Draft)
S: A142 OK [READ-WRITE] SELECT completed
```

The tag lets a client match a completion result to its command even while untagged responses arrive. The `\Deleted` flag in that example is only a mark: RFC 3501 defines it as "deleted for removal by later EXPUNGE", and the EXPUNGE command permanently removes messages that have the flag set. Clients can therefore keep mail on the server and synchronise flags across devices.

## The path in one picture

```
  sender MUA                         DNS (MX, RFC 1035)
      |                                    |
      | SMTP (RFC 5321, port 25, TCP)       | MX lookup
      v                                    v
  outgoing MTA  ------------------>  recipient MTA ---> mail store
                    SMTP relay                            ^
                  (STARTTLS, RFC 3207)                    |
                                                  IMAP4rev1
                                          (RFC 3501, port 143)
                                                         |
                                                    reader MUA
```

## Messaging protocols are a different shape

"Messaging" also names protocols that are not email. MQTT Version 5.0 is a client-server publish/subscribe messaging transport, described as light weight, open and simple, designed for constrained machine-to-machine and IoT environments. It runs over TCP/IP or other protocols providing ordered, lossless, bidirectional connections, is agnostic to the payload, and uses topic names and topic filters to decouple publishers from subscribers. The OASIS specification defines three qualities of service: QoS 0 "at most once" with no response or retry, QoS 1 "at least once" with a packet identifier acknowledged by PUBACK, and QoS 2 "exactly once", whose PUBLISH is followed by PUBREC, PUBREL and PUBCOMP and which carries increased overhead.

AMQP Version 1.0 Part 0 describes an open internet protocol for business messaging that defines a binary wire-level protocol for reliable exchange, with a layered architecture: Part 1 covers the type system and encoding, Part 2 the transport layer (a binary, peer-to-peer protocol for moving messages between processes), Part 3 messaging, Part 4 transactions and Part 5 security. MQTT is organised around topic-based publish/subscribe; AMQP around layered message transfer.

ZeroMQ takes another approach. Its site describes an embeddable networking library acting like a concurrency framework: sockets carry atomic messages over transports including in-process, inter-process, TCP, multicast, UDP, TIPC and WebSocket, connected N-to-N with patterns like fan-out, pub-sub, task distribution and request-reply. Wikipedia says a ZeroMQ system can run without a dedicated message broker and that its API resembles Berkeley sockets; the ZeroMQ guide adds that it delivers whole messages using simple framing and imposes no message format. There is no MX lookup, no envelope transaction and no server-side mailbox: the application owns routing, retry and persistence.

## Reading a failure correctly

When something goes wrong, ask which layer answered. A DNS problem means no mail exchanger was found; a TCP problem means no stream; an SMTP `4yz` reply is a temporary refusal worth retrying while `5yz` means the exact request should not be repeated; an IMAP `BAD` completion result is about a command, not delivery. The MQTT QoS level determines whether a lost publish is invisible, retried or coordinated; a ZeroMQ application has no broker's delivery guarantee to appeal to. Keep those layers separate in logs and tests: "delivered", "accepted" and "read" mean different things to SMTP, IMAP and a pub-sub broker.

## Related technologies

SMTP and IMAP split mail transport from mailbox access; DNS supplies the MX records that route mail, TCP supplies the reliable stream, and TLS protects the session. MQTT, AMQP and ZeroMQ cover the other meaning of messaging: topic-based publish/subscribe, layered binary message transfer, and brokerless socket patterns built into an application.

## Sources

- https://www.rfc-editor.org/rfc/rfc5321.txt
- https://www.rfc-editor.org/rfc/rfc3501.txt
- https://www.rfc-editor.org/rfc/rfc3207.txt
- https://www.rfc-editor.org/rfc/rfc5322.txt
- https://www.rfc-editor.org/rfc/rfc8446.txt
- https://www.rfc-editor.org/rfc/rfc9293.txt
- https://www.rfc-editor.org/rfc/rfc1035.txt
- https://docs.oasis-open.org/mqtt/mqtt/v5.0/mqtt-v5.0.html
- https://docs.oasis-open.org/amqp/core/v1.0/os/amqp-core-overview-v1.0-os.html
- https://zeromq.org/
- https://zguide.zeromq.org/docs/chapter1/
- https://en.wikipedia.org/api/rest_v1/page/summary/ZeroMQ

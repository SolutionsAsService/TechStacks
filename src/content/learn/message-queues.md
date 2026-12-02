---
slug: "message-queues"
title: "Message queues and event streams"
level: "intermediate"
summary: "Why systems put a broker between producers and consumers, how queues differ from logs, delivery guarantees, acknowledgements, retries, dead-letter queues and idempotent consumers."
minutes: 9
technologies: ["kafka", "rabbitmq", "nats", "redis", "postgresql"]
glossary: []
further_reading: [{"title":"Apache Kafka: introduction","url":"https://kafka.apache.org/intro"},{"title":"RabbitMQ: AMQP 0-9-1 concepts","url":"https://www.rabbitmq.com/tutorials/amqp-concepts"},{"title":"RabbitMQ: consumer acknowledgements and publisher confirms","url":"https://www.rabbitmq.com/docs/confirms"},{"title":"AWS Builders' Library: timeouts, retries and backoff with jitter","url":"https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/"}]
order: 25
---

## Why put a broker in the middle

When service A calls service B directly, A must wait for B, B must be up, and a traffic spike at A lands on B at the same moment. A **message broker** sits between them. A **producer** hands over a message and carries on; one or more **consumers** take messages when they are ready. This gives three benefits:

- **Decoupling**: producer and consumer need not run at the same time or know each other's address.
- **Buffering**: a burst is absorbed by the broker and drained at the consumer's pace.
- **Fan-out**: one event can be delivered to several independent consumers.

The costs are real: another system to run, eventual rather than immediate results, and new failure modes (duplicates, reordering, poison messages) described below.

## Two models: queues and logs

The word "queue" covers two different designs.

**Queue (broker routes and deletes).** The broker holds messages until a consumer acknowledges them, then removes them. Several consumers on one queue share the work, each message going to one of them. RabbitMQ is the classic example. In its AMQP 0-9-1 model, producers publish to an **exchange**, which routes to queues by **bindings**; the documentation lists four exchange types (direct, fanout, topic and headers). A direct exchange routes on an exact routing key, a fanout exchange copies to all bound queues, and a topic exchange matches patterns.

**Log (broker retains, consumers track position).** Apache Kafka stores events in a **topic** split into **partitions**, each an ordered, append-only sequence. Its documentation states that events are not deleted after consumption: they are kept for a configurable period. Each consumer remembers an **offset**, its position in a partition, so many consumers can read the same data independently and a consumer can re-read old events. Events with the same key go to the same partition, and Kafka guarantees that a consumer reads a given partition in the order written. There is no global order across partitions.

```
Queue:   producer -> [ m3 m2 m1 ] -> consumer A takes m1, consumer B takes m2 (messages removed once acked)

Log:     producer -> partition 0: [e0 e1 e2 e3 e4 ...]
                        reader X is at offset 2, reader Y is at offset 4 (events stay until retention ends)
```

Choose a queue for task distribution ("send this email", "resize this image"). Choose a log when several systems need the same history, when you want replay, or when ordering per key matters. Lighter systems such as NATS also exist, and Redis offers list and stream data types that some teams use as small queues; check each one's persistence and delivery guarantees before relying on it.

## Delivery guarantees

What happens when something fails between "message sent" and "message processed"? Three levels are discussed:

- **At most once**: a message may be lost but is never delivered twice. Fire and forget.
- **At least once**: a message is retried until acknowledged, so it may arrive more than once. This is the usual practical default.
- **Exactly once**: processed one time only. Some systems offer this within limits (Kafka has transactional features aimed at this; check its design documentation for their exact scope), but across an external database or HTTP call you generally get at least once plus a consumer that tolerates duplicates.

Acknowledgements carry the guarantee. In RabbitMQ, a consumer acknowledges a delivery after processing; if the connection closes first, the broker requeues the message. A consumer can also reject a message and ask for it to be requeued or discarded or dead-lettered. Producers have the mirror mechanism, **publisher confirms**, so they know the broker accepted a message. Acknowledge after the work is done, not before: acknowledging early turns a crash into silent message loss.

## Make consumers idempotent

Because at-least-once means duplicates, handling a message twice must be harmless. Common techniques:

1. Give each message a unique id and record processed ids in a table; skip an id already seen.
2. Use a natural idempotent operation, such as "set status to shipped" instead of "add one to the counter".
3. Put the id check and the business write in one database transaction.

```sql
-- PostgreSQL: record the message id and apply the effect atomically
BEGIN;
INSERT INTO processed_messages (message_id) VALUES ('evt-1001')
  ON CONFLICT DO NOTHING;
-- apply the change only if the INSERT inserted a row (check the row count in your code)
COMMIT;
```

A related trap is the **dual write**: updating your database and then publishing an event are two separate operations, and a crash between them loses one. The **transactional outbox** pattern writes the event to an outbox table in the same transaction as the data change, and a separate process publishes from that table. It trades extra moving parts for consistency.

## Retries, poison messages and dead letters

A message that always fails (malformed, or hitting a bug) is a **poison message**. If it is requeued immediately forever it blocks or burns the consumer. Standard handling:

- Retry a limited number of times, with **exponential backoff and jitter** (randomised delays), so that many failing consumers do not retry in lockstep. The AWS Builders' Library article on this topic explains why jitter helps.
- After the limit, move the message to a **dead-letter queue** for inspection, alerting and manual or automated replay.
- Keep messages small and versioned; put large payloads in object storage and send a reference.

## Ordering and backpressure

If order matters, say per customer, route by key so one customer's events share a partition or queue, and accept that parallelism is limited per key. Watch **consumer lag**, the distance between the newest message and what consumers have processed; growing lag means consumers are too slow. Set limits on queue length or prefetch (RabbitMQ has channel prefetch) so a slow consumer is not flooded.

## Related technologies

Kafka is a distributed log; RabbitMQ is an AMQP broker built around exchanges and queues; NATS is a lightweight messaging system; Redis offers list and stream structures; PostgreSQL commonly holds the outbox and processed-message tables.

## Sources

- https://kafka.apache.org/intro
- https://www.rabbitmq.com/tutorials/amqp-concepts
- https://www.rabbitmq.com/docs/confirms
- https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/

---
slug: "distributed-systems-fundamentals"
title: "Distributed systems"
level: "advanced"
summary: "Why systems spread across machines are hard: partial failure, unreliable networks, time, replication, consistency trade-offs, and consensus with Raft as the worked example."
minutes: 14
technologies: ["etcd", "zookeeper", "kafka", "cassandra", "cockroachdb", "erlang"]
glossary: []
further_reading: [{"title":"The Raft consensus algorithm","url":"https://raft.github.io/"},{"title":"Lamport: Time, Clocks, and the Ordering of Events in a Distributed System","url":"https://lamport.azurewebsites.net/pubs/time-clocks.pdf"},{"title":"Fallacies of distributed computing (Wikipedia)","url":"https://en.wikipedia.org/wiki/Fallacies_of_distributed_computing"},{"title":"CAP theorem (Wikipedia)","url":"https://en.wikipedia.org/wiki/CAP_theorem"}]
order: 14
---

## What makes a system distributed

A distributed system is a set of independent computers that cooperate over a network and present themselves as one system. You build one for capacity (more than one machine can handle), availability (survive a machine failing) or locality (be near users). Each reason is real, and each costs you the simplicity of a single process.

On one machine, a function call either returns or the whole process dies. Across machines a request can be lost, delayed, duplicated, or executed with the reply lost. The caller cannot tell the difference between "the server is down", "the server is slow" and "the network dropped my message". This is partial failure, and almost every difficulty below comes from it.

## The fallacies

A list attributed to engineers at Sun Microsystems, usually called the fallacies of distributed computing, names false assumptions people make: the network is reliable, latency is zero, bandwidth is infinite, the network is secure, topology does not change, there is one administrator, transport cost is zero, and the network is homogeneous. The list is a checklist for design reviews. Ask of every remote call: what if it fails, is slow, or is repeated?

## Time and ordering

Machine clocks drift and cannot be perfectly synchronised, so "which event happened first?" cannot always be answered with timestamps. Leslie Lamport's 1978 paper "Time, Clocks, and the Ordering of Events in a Distributed System" showed that in a distributed system the useful order is a partial one: event A happens before B if they are on the same process in that order, or A sends a message that B receives (or by transitivity). Events with no such chain are concurrent. Logical clocks give each event a counter that respects this order; vector clocks extend the idea to detect concurrency. Practical systems either avoid depending on wall-clock order or bound the clock error explicitly.

## Replication

Copying data to several machines gives durability and read capacity. The hard part is keeping copies in agreement while writes continue.

```text
 client --write--> [ leader ] --replicate--> [ follower A ]
                       |-----replicate----> [ follower B ]
```

Common designs:

- **Single leader:** one node accepts writes and ships them to followers. Simple to reason about; the leader is a bottleneck and a failure to handle.
- **Multi-leader:** several nodes accept writes, so conflicts must be detected and resolved.
- **Leaderless:** clients write to several replicas and reads repair divergence, as in Dynamo-style stores such as Apache Cassandra.

Replication can be synchronous (wait for followers before acknowledging, safer but slower) or asynchronous (acknowledge early, faster but a failure can lose recent writes).

## Consistency and the CAP theorem

The CAP theorem, proposed by Eric Brewer and proved by Gilbert and Lynch, says a distributed data store cannot provide all three of consistency (every read sees the most recent write or an error), availability (every request gets a non-error response) and partition tolerance (it keeps working when messages between nodes are lost). Since partitions happen, the practical choice during a partition is between consistency and availability. Note that "availability" here has a narrow meaning, different from the high availability measured in operations.

Consistency is a spectrum. Linearizability behaves like a single copy of the data. Weaker models, such as eventual consistency, allow temporarily different answers in exchange for lower latency and better availability. Read the documentation of a given database to learn exactly what each setting guarantees; names are used loosely.

## Consensus

Some problems need all nodes to agree on one value despite failures: who is the leader, what is the next log entry, did this transaction commit. This is consensus. Paxos is the classic algorithm. Raft, introduced as an algorithm designed to be easier to understand, is described by its authors as equivalent to Paxos in fault tolerance and performance, but decomposed into relatively independent subproblems.

In Raft (the steps below follow the Raft paper as commonly summarised; the project site is the place to watch them run):

1. Time is divided into terms. Each term begins with an election.
2. A node that hears nothing from a leader becomes a candidate and asks others for votes. A majority wins.
3. The leader appends client commands to its log and replicates them to followers.
4. An entry is committed once stored on a majority; then it is applied to the state machine.

Because decisions need a majority, a cluster of 2f+1 nodes tolerates f failures, and a minority partition cannot make progress. That is the CAP trade-off made concrete: the minority side chooses consistency over availability.

## Idempotency and retries

Since a caller cannot know whether a timed-out request ran, retries are necessary and dangerous. The remedy is to make operations idempotent, meaning repeating them has the same effect as doing them once. Attach a unique request identifier and have the server remember it; a payment API that sees the same identifier twice returns the first result. Retries should use exponential backoff with jitter so that a recovering service is not flattened by synchronised clients.

## Failure handling patterns

- **Timeouts** on every remote call, with a deliberate value.
- **Circuit breakers** that stop calling a failing dependency for a while.
- **Bulkheads** that isolate resources so one slow dependency does not exhaust all threads.
- **Backpressure** so that overloaded consumers can slow producers rather than crash.

These are community-documented patterns rather than parts of a single standard.

## Related technologies

etcd and Apache ZooKeeper are coordination services built on consensus protocols (etcd uses Raft; ZooKeeper uses its own protocol, which this lesson did not verify in detail). Apache Kafka is a replicated log. Apache Cassandra uses leaderless replication, while CockroachDB uses consensus per data range (check its docs for details). Erlang's process model embraces failure as a design input.

## Sources

- Raft project site: https://raft.github.io/
- Lamport, "Time, Clocks, and the Ordering of Events in a Distributed System": https://lamport.azurewebsites.net/pubs/time-clocks.pdf
- Fallacies of distributed computing: https://en.wikipedia.org/wiki/Fallacies_of_distributed_computing
- CAP theorem: https://en.wikipedia.org/wiki/CAP_theorem

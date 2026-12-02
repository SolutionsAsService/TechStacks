---
slug: "observability-in-practice"
title: "Observability in practice: logs, metrics and traces"
level: "intermediate"
summary: "What logs, metrics and traces each answer, how Prometheus-style metrics and context-propagated traces work, the four golden signals, and the cardinality and sampling trade-offs."
minutes: 11
technologies: ["opentelemetry", "prometheus", "grafana", "loki", "jaeger"]
glossary: []
further_reading: [{"title":"OpenTelemetry: Signals","url":"https://opentelemetry.io/docs/concepts/signals/"},{"title":"Prometheus: Metric types","url":"https://prometheus.io/docs/concepts/metric_types/"},{"title":"Google SRE Book: Monitoring Distributed Systems","url":"https://sre.google/sre-book/monitoring-distributed-systems/"},{"title":"W3C Trace Context","url":"https://www.w3.org/TR/trace-context/"}]
order: 27
---

## Monitoring versus observability

Monitoring asks questions you wrote down in advance: is the error rate above a threshold, is the disk nearly full. Observability is the practical ability to ask new questions of a running system without shipping new code, using the data the system already emits. The data comes in a few shapes, usually called **signals**. OpenTelemetry's documentation lists traces, metrics, logs and baggage as the signals it supports today, with profiles and events still in development or at the proposal stage.

No single signal is enough. Each one is cheap at answering one kind of question and poor at others.

| Signal | What it is | Good at | Weak at |
|---|---|---|---|
| Metric | A numeric measurement captured at runtime | Trends, alerting, dashboards | Explaining one particular request |
| Log | A recording of an event | Detail about one thing that happened | Aggregates, unless indexed |
| Trace | The path of one request through the system | Where time went across services | Long-term trends |

## Metrics

A metric is a number sampled over time, such as requests served or memory in use. Prometheus, a widely used open source system for this, documents four core metric types in its client libraries:

- **Counter:** a cumulative value that only goes up (or resets to zero on restart). Use it for requests served, tasks completed or errors. Do not use it for a value that can fall.
- **Gauge:** a value that can go up and down, such as current memory use or the number of concurrent requests.
- **Histogram:** counts observations (typically durations or sizes) into configurable buckets and also keeps a sum of the observed values.
- **Summary:** like a histogram it samples observations and provides a count and a sum, but it calculates configurable quantiles over a sliding time window instead of using buckets.

Prometheus's naming guidance is worth following because dashboards and alerts depend on it. A metric name should have an application prefix, use base units such as seconds or bytes, carry a unit suffix in plural form, and end in `_total` for accumulating counts. Examples from the guide are `http_request_duration_seconds` and `process_cpu_seconds_total`.

Because a counter only grows, you rarely read its raw value. You ask for its rate over a window. This query, written in PromQL (Prometheus's query language), gives the fraction of requests that failed over five minutes:

```promql
sum(rate(http_requests_total{status=~"5.."}[5m]))
  /
sum(rate(http_requests_total[5m]))
```

## The four golden signals

The Google SRE book proposes four signals to watch for any user-facing system:

- **Latency:** the time it takes to serve a request. The book stresses separating successful from failed requests, because a fast error can make averages look healthy. It adds that a slow error is worse than a fast one.
- **Traffic:** how much demand the system faces, for a web service usually HTTP requests per second.
- **Errors:** the rate of requests that fail, explicitly (HTTP 500), implicitly (a 200 with wrong content) or by policy (anything slower than a promised one second).
- **Saturation:** how "full" the service is, emphasising the most constrained resource (memory in a memory-bound system, I/O in an I/O-bound one). The book notes that many systems degrade before reaching 100% utilisation, so a utilisation target is essential.

The same chapter warns against paging a human for something that merely "seems a bit weird": too many pages teach people to ignore them, and effective alerting has good signal and very low noise.

## Logs

A log line is a record of one event. The most useful habit is to write **structured** logs, one JSON object per line, so a log system can filter on fields instead of searching free text:

```json
{"ts":"2026-12-02T10:15:04Z","level":"error","service":"checkout","trace_id":"0af7651916cd43dd8448eb211c80319c","msg":"payment provider timeout","duration_ms":3001}
```

Including the trace id, as above, is what lets you jump from a log line to the trace of the request that produced it. Grafana Loki is one system for storing and querying logs. Its documentation describes it as inspired by Prometheus, collecting logs by push, and indexing only labels on each log stream rather than the log contents, which keeps it cheap. Grafana is a dashboarding tool that can draw from several such backends.

## Traces

A **trace** follows one request through many services. It is made of **spans**: each span is a timed unit of work, such as one HTTP call or one database query, and spans point to their parent. For the pieces to join up, every service must pass the trace identity along. The W3C Trace Context specification standardises this with the `traceparent` HTTP header. Its own example is:

```text
traceparent: 00-0af7651916cd43dd8448eb211c80319c-b7ad6b7169203331-01
```

Reading left to right, the fields are a version, the trace id, the id of the calling span, and flags. A second header, `tracestate`, carries vendor-specific data. Instrumentation libraries read the header on arrival and add it to outgoing calls, which is called **context propagation**.

```text
client --traceparent--> gateway --traceparent--> orders --traceparent--> database
 span A                   span B                  span C                  span D
 |<---------------------------- one trace ----------------------------->|
```

Storing every trace is expensive, so systems **sample**. OpenTelemetry describes head sampling, where the decision is made as early as possible (for example by trace id and a percentage such as 5%). It is simple and efficient but cannot, for instance, guarantee that every trace containing an error is kept. For that you need tail sampling, which decides after seeing the whole trace.

## OpenTelemetry as the plumbing

OpenTelemetry is a vendor-neutral set of APIs, SDKs and conventions for producing and exporting these signals. Its Collector is described as a vendor-agnostic way to receive, process and export telemetry, accepting open formats such as those of Jaeger and Prometheus and sending to one or more backends. The usual pattern is that applications emit OpenTelemetry data, the Collector routes it, and separate backends (Prometheus for metrics, Loki for logs, Jaeger for traces) store it.

## Pitfalls

- **Label cardinality.** In Prometheus every distinct label combination is a separate time series that costs memory, CPU and disk. The instrumentation guide advises that most metrics should have no labels at all and that anything with cardinality over about a hundred, or able to grow that large, deserves a different design. Never put user ids or request ids in metric labels; put them in logs and traces.
- **Alerting on causes instead of symptoms.** Page on what users feel (errors, latency), and use cause-level metrics for diagnosis.
- **Uncorrelated signals.** Carry one trace id through logs, metrics exemplars where supported, and spans.

## Related technologies

OpenTelemetry produces and routes telemetry. Prometheus stores and queries metrics, Loki stores logs, Jaeger (a CNCF distributed tracing platform; its v2 is built on the OpenTelemetry Collector framework) stores and displays traces, and Grafana draws dashboards over several of them.

## Sources

- OpenTelemetry, "Signals": https://opentelemetry.io/docs/concepts/signals/
- OpenTelemetry, "Sampling": https://opentelemetry.io/docs/concepts/sampling/
- OpenTelemetry, "Collector": https://opentelemetry.io/docs/collector/
- Prometheus, "Metric types": https://prometheus.io/docs/concepts/metric_types/
- Prometheus, "Metric and label naming": https://prometheus.io/docs/practices/naming/
- Prometheus, "Instrumentation" practices: https://prometheus.io/docs/practices/instrumentation/
- Google SRE book, "Monitoring Distributed Systems": https://sre.google/sre-book/monitoring-distributed-systems/
- W3C, "Trace Context": https://www.w3.org/TR/trace-context/

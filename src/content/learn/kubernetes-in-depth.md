---
slug: "kubernetes-in-depth"
title: "Kubernetes"
level: "advanced"
summary: "How Kubernetes works: the control plane and nodes, the declarative API, Pods, Deployments, Services, controllers and reconciliation, with manifests you can apply."
minutes: 14
technologies: ["kubernetes", "etcd", "containerd", "docker", "k3s", "argo-cd"]
glossary: []
further_reading: [{"title":"Kubernetes components","url":"https://kubernetes.io/docs/concepts/overview/components/"},{"title":"Kubernetes Deployments","url":"https://kubernetes.io/docs/concepts/workloads/controllers/deployment/"},{"title":"Kubernetes Services","url":"https://kubernetes.io/docs/concepts/services-networking/service/"}]
order: 16
---

## What Kubernetes is

Kubernetes is an open source system for running containerised workloads across a group of machines. You tell it what you want (run three copies of this image, expose them on this port) and it works to make reality match, restarting, rescheduling and replacing containers as machines and processes fail. It does not build images and it does not replace the container runtime; it coordinates them.

## Cluster architecture

A cluster has a control plane and worker nodes. The official components page describes the control plane parts as follows:

- **kube-apiserver:** the front end of the control plane. Every other component and every user talks to the cluster through this API.
- **etcd:** a consistent and highly available key-value store holding all API server data. It is the cluster's source of truth.
- **kube-scheduler:** looks for Pods not yet bound to a node and assigns each to a suitable node.
- **kube-controller-manager:** runs the controller processes that watch state and move it towards the desired state.

Each node runs a **kubelet** (the agent that makes sure the containers of assigned Pods are running), a **container runtime** (such as containerd) and, in typical clusters, **kube-proxy** to implement Service networking.

```text
            kubectl / CI / controllers
                      |
              +-------v--------+      +------+
              | kube-apiserver |<---->| etcd |
              +--+----------+--+      +------+
   watches/binds |          | watches
      +----------v-+    +---v--------------------+
      |kube-scheduler|  |kube-controller-manager |
      +------------+    +------------------------+
                      |
        +-------------+--------------+
        v                            v
  [ node: kubelet + runtime ]  [ node: kubelet + runtime ]
        Pods                         Pods
```

## The declarative model and reconciliation

Kubernetes objects are records in the API with a `spec` (desired state) and a `status` (observed state). A controller is a loop: observe the current state, compare it with the spec, act to reduce the difference, repeat. This level-triggered design is why the system self-heals: if a node vanishes, the Pod count drops below the spec and the controller creates replacements.

Because everything is an API object, `kubectl apply -f` of a file is the usual way to change things, and tools such as Argo CD automate that from a Git repository.

## Pods

A Pod is the smallest deployable unit: one or more containers that share a network identity (one IP and port space) and can share volumes. Most Pods hold one main container. Pods are disposable; their IP addresses change when they are replaced, so you rarely create bare Pods yourself.

## Deployments and ReplicaSets

The documentation says a Deployment provides declarative updates for Pods and ReplicaSets: you describe the desired state and the Deployment controller changes the actual state to match at a controlled rate. A Deployment manages ReplicaSets, which keep a stated number of Pod replicas running.

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
        - name: web
          image: nginx:1.27
          ports:
            - containerPort: 80
```

Changing the image creates a new ReplicaSet and shifts Pods gradually. The default strategy is a rolling update, bounded by maximum unavailable and maximum surge settings, which the documentation shows as 25 percent each by default. `kubectl rollout status deployment/web` follows it and `kubectl rollout undo deployment/web` reverts it.

## Services and discovery

Pods come and go, so a Service gives a stable virtual address and name to a set of Pods chosen by labels. The Service documentation lists types; `ClusterIP`, the default, exposes the Service on a cluster-internal IP so it is reachable only inside the cluster. Other types (`NodePort`, `LoadBalancer`) expose it outside, and cluster DNS lets Pods find `web.<namespace>` by name.

```yaml
apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  selector:
    app: web
  ports:
    - port: 80
      targetPort: 80
```

Ingress or Gateway API resources, together with an ingress controller you install, route external HTTP traffic to Services. Those controllers are separate software, not part of the core.

## Configuration, storage and scheduling

- **ConfigMaps and Secrets** inject configuration into Pods. Note that Secrets are only base64-encoded by default; encryption at rest and tight access rules are separate settings you must enable.
- **PersistentVolumes and claims** attach durable storage; StatefulSets give Pods stable identities for databases and similar workloads.
- **Requests and limits** state CPU and memory a container needs and may use. The scheduler places Pods using requests; limits are enforced at runtime through the kernel's cgroups.
- **Probes** (liveness, readiness, startup) let the kubelet decide when to restart a container and when to send it traffic.

## Debugging

```bash
kubectl get pods -o wide
kubectl describe pod web-7d9c...        # events explain scheduling and pull errors
kubectl logs deploy/web --tail=50
kubectl get events --sort-by=.metadata.creationTimestamp
```

Common causes of a Pod stuck pending are insufficient resources or unsatisfied scheduling constraints; `ImagePullBackOff` means the image or registry credentials are wrong; `CrashLoopBackOff` means the container keeps exiting, so read its logs.

## Costs and limits

Kubernetes adds operational surface: upgrades, networking plugins, storage drivers, access control and observability all need decisions. For a handful of services, a simpler platform may fit better. Lightweight distributions such as K3s reduce the footprint for small or edge clusters.

## Related technologies

Kubernetes depends on etcd for state and uses a container runtime such as containerd to run containers. Docker is the common way to build the images. K3s is a lightweight distribution. Argo CD applies manifests from Git.

## Sources

- Kubernetes components: https://kubernetes.io/docs/concepts/overview/components/
- Deployments: https://kubernetes.io/docs/concepts/workloads/controllers/deployment/
- Services: https://kubernetes.io/docs/concepts/services-networking/service/

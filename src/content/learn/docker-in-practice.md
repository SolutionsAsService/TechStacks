---
slug: "docker-in-practice"
title: "Docker"
level: "intermediate"
summary: "Images, containers and Dockerfiles in practice: building and running an app, ports and volumes, Compose for several services, and habits for small, safe images."
minutes: 11
technologies: ["docker", "linux-kernel", "podman", "containerd", "alpine-linux"]
glossary: []
further_reading: [{"title":"Docker overview","url":"https://docs.docker.com/get-started/docker-overview/"},{"title":"Dockerfile reference","url":"https://docs.docker.com/reference/dockerfile/"},{"title":"The Linux kernel documentation","url":"https://www.kernel.org/doc/html/latest/"}]
order: 10
---

## The problem containers address

"It works on my machine" usually means the program depended on something local: a library version, a tool, a setting. Packaging an application together with its dependencies, and running it in an isolated environment, makes behaviour more repeatable across a laptop, a build server and production. Docker is a widely used tool for this. Its documentation describes it as a platform for developing, shipping and running applications in containers.

## Images and containers

Two terms carry most of the weight:

- An **image** is a read-only package: a file system snapshot plus metadata such as the default command. Images are built in **layers** and identified by a name and **tag** (`nginx:1.27`) or a content digest.
- A **container** is a running (or stopped) instance of an image, with a thin writable layer on top.

A container is not a small virtual machine. It is an ordinary process, or group of processes, on the host's kernel, isolated from others using kernel features. That means a Linux container needs a Linux kernel (Docker Desktop on macOS and Windows supplies one inside a lightweight VM), and a container shares the host kernel's security boundary rather than having its own kernel. The Linux kernel documentation covers the underlying isolation facilities such as control groups.

```
Registry (e.g. Docker Hub)
    |  docker pull / push
    v
 Image  --docker run-->  Container (process on host kernel)
    ^
    | docker build
 Dockerfile + source
```

## Running something

```bash
docker run --rm -d -p 8080:80 --name web nginx:1.27
curl http://localhost:8080/        # served by the container
docker ps                          # list running containers
docker logs web                    # container output
docker exec -it web sh             # open a shell inside
docker stop web                    # stop it (--rm removes it)
```

`-p 8080:80` publishes container port 80 on host port 8080. Without it, nothing outside the container can reach the service. The tag `1.27` is an example; check the image's page for versions that exist.

## Writing a Dockerfile

A **Dockerfile** is the recipe for an image. The reference documents each instruction. Here is one for a small Node.js application:

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
USER node
EXPOSE 3000
CMD ["node", "server.js"]
```

Reading it from the top:

1. `FROM` chooses the base image.
2. `WORKDIR` sets the working directory.
3. Copying `package*.json` and installing **before** copying the rest lets Docker reuse the cached install layer when only source code changes. Layer order matters for build speed.
4. `USER node` stops the process running as root inside the container.
5. `EXPOSE` documents a port; it does not publish it.
6. `CMD` sets the default command, in exec form (a JSON array) so signals reach the process.

Build and run it:

```bash
docker build -t myapp:dev .
docker run --rm -p 3000:3000 myapp:dev
```

Add a `.dockerignore` file listing `node_modules`, `.git` and local secrets so they are not sent in the build context.

## Data: volumes

A container's writable layer disappears with the container. Data that must survive belongs in a **volume** or a bind mount of a host directory.

```bash
docker volume create pgdata
docker run -d --name db -e POSTGRES_PASSWORD=change-me \
  -v pgdata:/var/lib/postgresql/data postgres:17
```

Treat the password above as a placeholder; pass real secrets through your orchestrator's secret mechanism, not in a command history or an image layer.

## Several services: Compose

Applications usually need more than one process. **Docker Compose** describes them in a YAML file:

```yaml
services:
  app:
    build: .
    ports: ["3000:3000"]
    environment:
      DATABASE_URL: postgres://postgres:change-me@db:5432/postgres
    depends_on: [db]
  db:
    image: postgres:17
    environment:
      POSTGRES_PASSWORD: change-me
    volumes: [pgdata:/var/lib/postgresql/data]
volumes:
  pgdata:
```

Run with `docker compose up`. Services reach each other by service name (`db`) on a network Compose creates. Note that `depends_on` controls start order, not readiness: the database may still be starting, so applications should retry connections.

## Small, safe images

- Use a **minimal base** such as an Alpine variant where compatible. Alpine uses musl rather than glibc, which occasionally affects binaries built for glibc, so test.
- Use **multi-stage builds**: compile in one stage with all the tools, copy only the result into a clean final stage.
- **Pin versions** of base images rather than relying on `latest`.
- **Run as non-root** and drop what you do not need.
- **Scan images** for known vulnerabilities with a tool such as Trivy, and rebuild regularly to pick up fixes.
- Keep **one main process** per container, and log to standard output so the platform can collect it.

## What Docker is not

A container is not a complete security sandbox. Because containers share the host kernel, a kernel flaw can matter more than for a VM, and stricter isolation options exist (for example gVisor and Firecracker take different approaches). Containers also do not by themselves provide scheduling, scaling or self-healing across machines; that is the role of an orchestrator such as Kubernetes.

## The wider ecosystem

Docker is one implementation of a set of open concepts. Images follow the Open Container Initiative formats, so other tools can build and run them: Podman offers a similar command line without a central daemon, and containerd is a runtime used underneath Docker and Kubernetes. Check each project's documentation for details, as the boundaries between these components have shifted over time.

## Related technologies

Docker, Podman and containerd are container tools; the Linux kernel supplies the isolation; Alpine Linux is a common minimal base. The containers section of this site and the Kubernetes lesson later in the series build on this one.

## Sources

- https://docs.docker.com/get-started/docker-overview/
- https://docs.docker.com/reference/dockerfile/
- https://www.kernel.org/doc/html/latest/

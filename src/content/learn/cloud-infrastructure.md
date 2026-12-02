---
slug: "cloud-infrastructure"
title: "Cloud infrastructure"
level: "advanced"
summary: "What cloud computing means in practice: the NIST model, IaaS, PaaS and SaaS, regions and availability zones, virtual networks, storage types, shared responsibility and cost."
minutes: 13
technologies: ["aws", "azure", "google-cloud", "hetzner", "cloudflare", "terraform", "opentofu", "ansible"]
glossary: []
further_reading: [{"title":"NIST SP 800-145: The NIST Definition of Cloud Computing","url":"https://csrc.nist.gov/pubs/sp/800/145/final"},{"title":"AWS shared responsibility model","url":"https://aws.amazon.com/compliance/shared-responsibility-model/"}]
order: 19
---

## A definition worth knowing

The US National Institute of Standards and Technology defines cloud computing in SP 800-145 as a model for enabling ubiquitous, convenient, on-demand network access to a shared pool of configurable computing resources that can be rapidly provisioned and released with minimal management effort. The publication lists five essential characteristics, three service models and four deployment models. Reading that short document gives you vocabulary that vendors' marketing tends to blur.

The five characteristics, in NIST's terms: on-demand self-service, broad network access, resource pooling, rapid elasticity and measured service. In plain words: you can get resources yourself through an API, from anywhere, from a shared pool, scaled up and down quickly, and you pay for what the provider measures.

## Service models

NIST names three service models, distinguished by how much the provider operates.

```text
              you manage                          provider manages
 On premises  everything
 IaaS         OS, runtime, apps, data             hardware, virtualization, network
 PaaS         apps, data                          OS, runtime, scaling
 SaaS         your configuration and data         everything else
```

- **Infrastructure as a Service (IaaS):** virtual machines, block storage, networks. You install and patch the operating system.
- **Platform as a Service (PaaS):** you deploy code or containers and the platform handles servers, scaling and routing.
- **Software as a Service (SaaS):** a finished application used through a browser or API.

Serverless functions and managed databases sit between these categories; the boundaries are a spectrum, not a rule. NIST also names deployment models: private, community, public and hybrid.

## Geography: regions and zones

Large providers divide their infrastructure into regions, each a geographic area, and divide regions into availability zones, which are separate failure domains inside a region. Terminology and exact guarantees vary by provider, so read each provider's definitions. The design consequence is general:

- A single zone is a single point of failure for a data center-level event.
- Spreading across zones within a region protects against that, at the cost of cross-zone latency and sometimes data transfer charges.
- Spreading across regions protects against regional failure and brings users closer, but adds the hardest problem, keeping data consistent across long distances.

## Core building blocks

**Compute.** Virtual machines on a hypervisor; containers on a managed cluster; functions that run on demand. Instance types trade CPU, memory, network and sometimes GPUs.

**Networking.** A virtual private network (VPC or virtual network) with subnets, route tables and gateways. Private subnets have no direct inbound internet route. Security groups or network rules act as stateful firewalls per instance or interface. Load balancers distribute traffic; DNS and CDN services sit in front. Content delivery and edge networks, as Cloudflare offers, cache and filter traffic close to users.

**Storage.** Three shapes are common across providers:
- *Object storage* for blobs addressed by key, durable and cheap, accessed over HTTP.
- *Block storage* for disks attached to one VM, used by databases and file systems.
- *File storage* for shared network file systems.

**Identity and access.** Every API call is authorised against an identity. The widely recommended practice is least privilege: grant the minimum permissions, use short-lived credentials and roles instead of long-lived keys, and separate accounts or projects for production.

## Shared responsibility

AWS's shared responsibility model puts it as a division between security "of" the cloud, which the provider handles, and security "in" the cloud, which the customer handles: customer data, platform, applications, operating system and firewall configuration, encryption and traffic protection. The exact line moves with the service model: with IaaS you patch the operating system, with SaaS you mostly manage access and data. Most cloud breaches publicly attributed to customers involve misconfiguration, such as public storage or over-broad permissions (a general observation, not a figure from the sources here).

## Infrastructure as code

Clicking in a console does not scale or audit well. Infrastructure as code describes resources in text files kept in Git, planned and applied by a tool.

```hcl
resource "aws_s3_bucket" "assets" {
  bucket = "example-assets-bucket-12345"
}
```

Terraform and its fork OpenTofu use a declarative language and a state file recording what exists; Ansible is typically used for configuring machines with ordered tasks. Treat state as sensitive, store it remotely with locking, and review plans before applying. For the OpenTofu and Terraform history and licensing differences, see their technology pages rather than assuming.

## Cost and architecture

The measured-service model means design decisions appear as bills. Data transfer out of a provider is often charged; idle capacity costs money; managed services trade money for operational time. Tag resources by owner, set budgets and alerts, and review regularly. Rapid elasticity helps only if the application can scale: stateless services behind a load balancer scale easily, while stateful systems need deliberate design.

## Avoiding lock-in thoughtfully

Portability costs effort. Containers, open protocols and standard databases reduce switching cost; proprietary managed services increase it while saving effort. Decide per component and write the decision down, rather than aiming for abstract neutrality. Smaller providers such as Hetzner offer a narrower catalogue, often at lower prices, so the trade is breadth for simplicity; compare against your actual needs.

## Related technologies

AWS, Azure and Google Cloud are the large general-purpose public clouds. Hetzner is a hosting provider with a narrower product range. Cloudflare provides edge, DNS and CDN services. Terraform, OpenTofu and Ansible automate provisioning and configuration.

## Sources

- NIST SP 800-145: https://csrc.nist.gov/pubs/sp/800/145/final
- AWS shared responsibility model: https://aws.amazon.com/compliance/shared-responsibility-model/

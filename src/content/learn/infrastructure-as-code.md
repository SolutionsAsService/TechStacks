---
slug: "infrastructure-as-code"
title: "Infrastructure as code"
level: "intermediate"
summary: "Describing servers, networks and cloud resources in version-controlled files: declarative versus procedural tools, the plan and apply workflow, state, drift, idempotence and review practices."
minutes: 10
technologies: ["terraform", "opentofu", "ansible", "kubernetes", "helm", "github-actions"]
glossary: []
further_reading: [{"title":"Terraform: What is Terraform","url":"https://developer.hashicorp.com/terraform/intro"},{"title":"Terraform: State","url":"https://developer.hashicorp.com/terraform/language/state"},{"title":"OpenTofu: Introduction","url":"https://opentofu.org/docs/intro/"},{"title":"Ansible: Introduction","url":"https://docs.ansible.com/ansible/latest/getting_started/introduction.html"}]
order: 29
---

## The problem it solves

Without infrastructure as code (IaC), environments are built by clicking through a cloud console or typing commands on a server. The result works, but nobody can say exactly what was done, a second environment differs in ways nobody remembers, and recovering from a disaster means recalling steps from memory. IaC replaces that with configuration files that describe the infrastructure. Files can be reviewed, versioned in Git, tested and re-run, which gives infrastructure the same workflow as application code.

The Terraform documentation puts the benefit as defining and managing infrastructure "in a consistent, repeatable way" using human-readable configuration. Terraform and OpenTofu describe what they manage as everything from low-level compute, storage and networking resources to higher-level pieces such as DNS entries.

## Declarative and procedural styles

Two styles are common, and many tools mix them.

- **Declarative:** you describe the desired end state ("there are two servers in this network") and the tool works out what to create, change or delete. Terraform and OpenTofu are declarative, as is a Kubernetes manifest.
- **Procedural (imperative):** you describe steps to run in order ("install this package, then start this service"). Shell scripts are procedural. Ansible playbooks are written as ordered tasks but are designed so each task checks the current state first.

Declarative tools have to compare what you want with what exists. Procedural tools lean on **idempotence**. Ansible's glossary defines an operation as idempotent when performing it once gives exactly the same result as performing it repeatedly with nothing in between, and its introduction states that when a system is already in the state a playbook describes, Ansible changes nothing even if the playbook runs again. Re-runnable automation is what makes it safe to apply the same code on a schedule or after a partial failure.

## The workflow: write, plan, apply

Terraform's introduction describes a three-stage workflow, which OpenTofu shares in its own documentation:

1. **Write** the resources in configuration files.
2. **Plan:** the tool compares your configuration with what exists and produces an execution plan listing what it will create, update or destroy.
3. **Apply:** on approval, it performs the operations in dependency order. The docs give the example that if you change a VPC's properties and the number of virtual machines inside it, Terraform recreates the VPC before scaling the machines.

The plan is the review checkpoint. Reading it before applying is the most important habit, because a small edit can imply a destroy-and-recreate of something with data on it.

A minimal configuration in Terraform's language (HCL), assuming the AWS provider is configured elsewhere:

```hcl
resource "aws_s3_bucket" "assets" {
  bucket = "example-assets-bucket-12345"
}

output "bucket_arn" {
  value = aws_s3_bucket.assets.arn
}
```

Typical commands:

```bash
terraform init      # download providers, set up the backend
terraform plan      # show what would change
terraform apply     # make the change, after confirmation
```

OpenTofu is a fork of Terraform created after HashiCorp moved Terraform from an open-source license to the BUSL, according to the OpenTofu FAQ; it is invoked as `tofu` with the same subcommands. Check each project's current licence and compatibility yourself before choosing, since they evolve independently.

## Providers: how the tool reaches a platform

Terraform creates and manages resources through the APIs of cloud platforms and other services. A **provider** is the plugin that knows one platform's API. The documentation says thousands exist, listed on the Terraform Registry, covering AWS, Azure, Google Cloud, Kubernetes, Helm, GitHub, Datadog and others. That reach is why one tool can describe a database, a DNS record and a Kubernetes namespace together.

## State and drift

A declarative tool must know which real objects correspond to which pieces of your configuration. Terraform's **state** stores those bindings: when it creates a remote object it records the object's identity against the resource instance in your configuration, and uses that to update or delete it later. By default state lives in a local file, `terraform.tfstate`, with a backup of the previous version. The documentation lists the drawbacks: local state limits collaboration and risks being lost, so it recommends HCP Terraform or a remote backend, and warns against storing state in version control or any storage lacking state locking and secure access control, because that can cause data loss or expose secrets held in the state.

```hcl
terraform {
  backend "s3" {
    bucket = "example-terraform-state"
    key    = "prod/network.tfstate"
    region = "eu-west-1"
  }
}
```

**Drift** is the gap that opens when someone changes a resource by hand. The next plan will show the difference and, if you apply it, revert the manual change. The remedy is cultural as much as technical: make the code the only path to change.

Because state can contain secrets, treat it as sensitive data with restricted access, as the documentation's warning implies.

## Configuration management with Ansible

Ansible covers a neighbouring job: configuring machines. Its documentation lists agentless design (it uses SSH with existing OS credentials rather than software installed on targets), simple YAML playbooks, and idempotence as design principles. A small playbook:

```yaml
- name: Web servers
  hosts: web
  become: true
  tasks:
    - name: Install nginx
      ansible.builtin.package:
        name: nginx
        state: present
    - name: Ensure nginx is running
      ansible.builtin.service:
        name: nginx
        state: started
        enabled: true
```

A common division, which is a convention rather than a rule, is to use a provisioning tool such as Terraform to create servers and networks and Ansible to configure what runs on them. Where workloads run in containers, much of this configuration moves into images and Kubernetes manifests, which are themselves declarative; Helm packages those manifests.

## Practices that make IaC safe

- Keep all infrastructure code in Git and change it through pull requests.
- Run plan automatically on each proposed change and post the output for review; apply from a CI pipeline (for example GitHub Actions) on merge, not from laptops.
- Use remote state with locking where the backend supports it, one state per environment or component to limit blast radius.
- Split code into reusable modules but keep them small and versioned.
- Never put secrets in configuration files; pass them from a secrets manager.

## Related technologies

Terraform and OpenTofu provision infrastructure declaratively. Ansible configures machines. Kubernetes and Helm apply the same declarative idea to workloads. GitHub Actions is one of the CI systems used to run plan and apply.

## Sources

- Terraform introduction: https://developer.hashicorp.com/terraform/intro
- Terraform state: https://developer.hashicorp.com/terraform/language/state
- OpenTofu introduction: https://opentofu.org/docs/intro/
- OpenTofu FAQ: https://opentofu.org/faq/
- Ansible introduction: https://docs.ansible.com/ansible/latest/getting_started/introduction.html
- Ansible glossary (idempotency): https://docs.ansible.com/ansible/latest/reference_appendices/glossary.html

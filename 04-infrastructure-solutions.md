---
layout: default
title: "04 — Infrastructure Solutions"
nav_order: 6
description: "Design infrastructure solutions: compute (VMs, AKS, Container Apps, Functions, App Service, batch), messaging (Service Bus, Event Grid, Event Hubs), API Management, configuration (App Configuration), automated deployment (Bicep, template specs, deployment stacks, GitHub Actions, Azure Pipelines), migrations (CAF, Azure Catalyst, databases, unstructured data), and networking (internet connectivity, VPN, ExpressRoute, performance, load balancing, hub-spoke). AZ-305 Domain 4 (30–35%)."
permalink: /04-infrastructure-solutions/
mermaid: true
---

# 04 — Design Infrastructure Solutions
> **Official Exam Weight: 30–35%** — Heaviest Domain
> 📁 [← Back to Home](/az-305-study-notes/)

---

## 🗺️ Domain Overview

```mermaid
mindmap
  root((Infrastructure Solutions))
    Compute Solutions
      Virtual Machines & VMSS
      Azure App Service
      Azure Kubernetes Service
      Azure Container Instances
      Azure Container Apps
      Azure Functions
      Azure Batch
    Application Architecture
      Service Bus & Event Grid
      Event Hubs
      API Management
      Azure Managed Redis
      Azure CDN & Front Door
      Logic Apps
      Azure App Configuration
      IaC & CI/CD
        Bicep & Template Specs
        Deployment Stacks
        GitHub Actions & Azure Pipelines
    Migration Solutions
      Cloud Adoption Framework
      Azure Catalyst formerly Azure Migrate
      Migration strategies
      Database migration
      Storage Mover & Data Box
    Network Solutions
      Internet connectivity & NAT Gateway
      VPN Gateway & ExpressRoute
      Network performance
      Load balancing & routing
      Azure Firewall & NSGs
      Azure Bastion
      Private Endpoints
      Hub-and-Spoke
      Azure Virtual WAN
```

---

## 📋 Study Guide Skill Map

The study guide (skills measured as of **April 17, 2026**) lists this domain's skills as below. Use this table to find where each skill is covered.

| Study guide skill | Where it's covered |
|-------------------|--------------------|
| **Design compute solutions** | |
| Specify components of a compute solution based on workload requirements | [Compute Service Decision Tree](#compute-service-decision-tree) |
| Recommend a virtual machine-based solution | [Virtual Machine-Based Solutions](#-virtual-machine-based-solutions) · [Azure VM Scale Sets](#azure-vm-scale-sets-vmss) · [00 — Virtual Machines](/az-305-study-notes/00-azure-prerequisites/#virtual-machines--key-sku-families) |
| Recommend a container-based solution | [Azure Kubernetes Service](#azure-kubernetes-service-aks) · [Container Apps vs AKS vs Container Instances](#-container-apps-vs-aks-vs-container-instances) |
| Recommend a serverless-based solution | [Azure Functions — Hosting Plans](#azure-functions--hosting-plans-comparison) · [Container Apps](#-container-apps-vs-aks-vs-container-instances) |
| Recommend a compute solution for batch processing | [Batch Processing](#-batch-processing--azure-batch-container-apps-jobs--functions) |
| **Design an application architecture** | |
| Recommend a messaging architecture | [Messaging Service Comparison](#messaging-service-comparison) |
| Recommend an event-driven architecture | [Messaging Service Comparison](#messaging-service-comparison) (Event Grid vs Event Hubs) |
| Recommend a solution for API integration | [API Management — SKU Comparison](#api-management-apim--sku-comparison) |
| Recommend a caching solution for applications | [Azure Managed Redis](#azure-managed-redis--tier-comparison) |
| Recommend an application configuration management solution | [Azure App Configuration](#-azure-app-configuration--configuration-management) |
| Recommend an automated deployment solution for applications | [Bicep, ARM & Terraform](#-automated-deployment--bicep-arm--terraform) · [GitHub Actions vs Azure Pipelines](#-automated-deployment--github-actions-vs-azure-pipelines) |
| **Design migrations** | |
| Evaluate a migration solution that leverages the Microsoft Cloud Adoption Framework for Azure | [Evaluating a Migration with the Cloud Adoption Framework](#-evaluating-a-migration-with-the-cloud-adoption-framework) |
| Evaluate on-premises servers, data, and applications for migration | [Azure Migrate — Core Tools](#azure-migrate--core-tools) |
| Recommend a solution for migrating workloads to infrastructure as a service (IaaS) and platform as a service (PaaS) | [Migration Strategy](#migration-strategy--the-6-rs--retire) · [Azure Migrate — Core Tools](#azure-migrate--core-tools) |
| Recommend a solution for migrating databases | [Migrating Databases](#-migrating-databases) |
| Recommend a solution for migrating unstructured data | [Migrating Unstructured Data](#-migrating-unstructured-data) |
| **Design network solutions** | |
| Recommend a connectivity solution that connects Azure resources to the internet | [Internet Connectivity](#-internet-connectivity--inbound-and-outbound) |
| Recommend a connectivity solution that connects Azure resources to on-premises networks | [Connectivity Options Comparison](#connectivity-options-comparison) · [Hub-and-Spoke](#hub-and-spoke-network-topology) |
| Recommend a solution to optimize network performance | [Optimizing Network Performance](#-optimizing-network-performance) |
| Recommend a solution to optimize network security | [Network Security Layering](#network-security-layering-defence-in-depth) · [Private Endpoints vs Service Endpoints](#private-endpoints-vs-service-endpoints) |
| Recommend a load-balancing and routing solution | [Load Balancing and Routing](#-load-balancing-and-routing--choosing-a-service) |

---

## 🖥️ 4.1 Design Compute Solutions

### Compute Service Decision Tree

```mermaid
flowchart TD
    START([What is the workload?]) --> VM{Need full OS control\nor lift-and-shift IaaS?}
    VM -->|Yes| VMSERVICE["🖥️ Azure Virtual Machines\n+ VMSS for autoscaling"]
    VM -->|No| WEB{Web app or REST API\nno containers?}
    WEB -->|Yes| APP["🌐 Azure App Service\nPaaS, managed runtime"]
    WEB -->|No| CONT{Containerised?}
    CONT -->|"Short-lived,\nno orchestration"| ACI["📦 Azure Container Instances\nServerless containers"]
    CONT -->|"Production\nKubernetes"| AKS["☸️ Azure Kubernetes Service\nManaged K8s"]
    CONT -->|"Serverless\nmicroservices"| CAPP["🔲 Azure Container Apps\n(built on K8s + KEDA)"]
    CONT -->|No| EVENT{Event-triggered,\nshort execution?}
    EVENT -->|Yes| FUNC["⚡ Azure Functions\nServerless compute"]
    EVENT -->|No| BATCH["⚙️ Azure Batch\nHPC / parallel jobs"]
```

---

### Azure VM Scale Sets (VMSS)

**Key features:**

- 🔢 Scale from 0 to **1,000 VMs** (custom images: 600)
- ⚖️ Autoscale based on metrics (CPU, memory, queue depth) or schedule
- 🔄 **Rolling upgrades** — update VMs in batches to avoid downtime
- 🏗️ Two orchestration modes:

| Mode | Description | Best For |
|------|-------------|---------|
| **Uniform** | All instances identical, same SKU | Stateless workloads, AKS node pools |
| **Flexible** | Mix of VM configs, better fault domain spread | Workloads requiring VM-level flexibility |

> **Exam Caveats ⚠️:**
> - For new VMSS deployments, **Flexible orchestration** is the Microsoft-recommended mode
> - The Basic Load Balancer was retired on **September 30, 2025**. Put scale sets behind a **Standard Load Balancer** or Application Gateway
> - Define autoscale rules with **cool-down periods** to prevent flapping (scale in/out too rapidly)
> - Spread the scale set across **availability zones** for the 99.99% VM SLA. See [03 — High Availability for Compute](/az-305-study-notes/03-business-continuity/#-high-availability-for-compute--vms-scale-sets--paas)

### 💻 Virtual Machine-Based Solutions

> 📋 **Study guide skill:** *Recommend a virtual machine-based solution.* Choose VMs when you need full control of the operating system, software that PaaS can't run, or a lift-and-shift with no code changes. VM series and sizes are summarised in [00 — Virtual Machines](/az-305-study-notes/00-azure-prerequisites/#virtual-machines--key-sku-families).

| Requirement | VM Option |
|-------------|-----------|
| Many identical VMs that scale with load | **Virtual Machine Scale Sets** (Flexible orchestration) |
| Cheapest compute for interruptible work (batch, test, rendering) | **Spot VMs**: spare capacity at a discount, evicted with 30 seconds' notice when Azure needs it back |
| Steady 24×7 workload, lower price | **Reservations** (1 or 3 years, one VM size and region) or a **savings plan for compute** (1 or 3 years, flexible across sizes and regions) |
| Existing Windows Server or SQL Server licences with Software Assurance | **Azure Hybrid Benefit** |
| Physical server not shared with other customers (compliance, licensing) | **Azure Dedicated Host** |
| Protect data in use, even from the host operator | **Confidential VMs** (hardware-based trusted execution environment) |
| Protect against boot kits and rootkits | **Trusted Launch** (Secure Boot + vTPM) on Gen2 VMs |
| Many users need a managed Windows desktop | **Azure Virtual Desktop** |

> **Exam Caveats ⚠️:**
> - VMs are IaaS: **you** patch the OS, configure backups and design high availability. Prefer PaaS when the workload allows it
> - Spot VMs have **no SLA** and can be evicted at any time, so never use them for production state
> - A single VM's SLA depends on its disks and is highest (**99.9%**) with Premium SSD or Ultra Disk. For 99.95% or 99.99% you need two or more VMs in an availability set or across zones

---

### Azure Functions — Hosting Plans Comparison

| Plan | Scale | Cold Start | Timeout (Default / Max) | VNet Integration | Zone Redundancy |
|------|-------|-----------|---------|-----------------|-----|
| **Flex Consumption** (recommended serverless plan) | Auto, per function, + always-ready instances | ✅ Reduced | 30m / Unbounded | ✅ Yes | ✅ |
| **Consumption** (legacy) | Auto | ✅ Yes | 5m / 10m | ❌ No | ❌ |
| **Premium (EP)** | Auto | ❌ Pre-warmed | 30m / Unbounded | ✅ Yes | ✅ (set at creation) |
| **Dedicated (App Svc)** | Manual / auto | ❌ Always on | 30m / Unbounded | ✅ Yes | ✅ (on the App Service plan) |
| **Container Apps** | Auto (KEDA) | ✅ Possible | 30m / Unbounded | ✅ Yes | ✅ (on the environment) |

> **Exam Caveats ⚠️:**
> - **Flex Consumption** is Microsoft's recommended plan for serverless functions: VNet integration, always-ready instances and zone redundancy, while still scaling to zero. It runs on **Linux only**
> - Hosting function apps on **Linux in the Consumption plan retires on September 30, 2028**, and that option gets no new features. Migrate those apps to Flex Consumption. Windows Consumption apps aren't affected yet
> - The **Consumption plan** can't use **VNet integration** or zone redundancy. Use Flex Consumption, Premium or Dedicated
> - **Premium plan** eliminates cold starts via pre-warmed instances
> - **Durable Functions** enables stateful workflows across multiple function executions

---

### Azure Kubernetes Service (AKS)

**Key design decisions:**

| Decision | Options |
|---------|---------|
| **Network plugin** | **Azure CNI Overlay** (recommended: pods get IPs from a private range, saving VNet addresses, up to 5,000 nodes) vs **Azure CNI Pod Subnet** (pods get VNet IPs and can be reached directly). Kubenet is legacy and retiring |
| **Node pools** | System (K8s system services) + User (your workloads) — separate for isolation |
| **HA** | Availability Zones for node distribution (raises the API server SLA to 99.95%) |
| **Autoscaling** | Cluster Autoscaler (nodes) + Horizontal Pod Autoscaler (pods) |
| **Cluster tier** | Free (no SLA) / Standard (uptime SLA) / Premium (Standard + long-term support) |

**AKS SLAs** (Kubernetes API server):

| Tier | SLA | Notes |
|------|-----|-------|
| **Free** | No SLA | Dev/test only |
| **Standard** | **99.9%** | Production recommended |
| **Standard + Availability Zones** | **99.95%** | Mission-critical production |
| **Premium** | Same as Standard | Adds long-term support (LTS) for Kubernetes versions |

> **Exam Caveats ⚠️:**
> - **Kubenet retires on March 31, 2028.** It supports only Linux node pools and up to 400 nodes, and needs route tables. Migrate to **Azure CNI Overlay** (a one-way change)
> - Choose **Azure CNI Pod Subnet** only when pods must be reachable directly from the VNet or on-premises. Overlay pods can start connections out, but nothing outside the cluster can connect to a pod IP
> - Ingress (Application Gateway ingress controller, NGINX) works with every network model, so "needs ingress" no longer means "needs Azure CNI"
> - The SLA covers the **control plane** only; node pools are covered by the VM SLAs. **AKS Automatic** clusters come preconfigured on the Standard tier with production defaults
> - AKS System node pools **cannot be scaled to 0** — they must always have at least 1 node

### 📦 Container Apps vs AKS vs Container Instances

> 📋 **Study guide skill:** *Recommend a container-based solution.* Microsoft suggests starting with Container Apps unless you need the Kubernetes API.

| Need | Azure Container Apps | AKS | Azure Container Instances |
|------|---------------------|-----|---------------------------|
| What it is | Serverless containers on managed Kubernetes, with KEDA, Dapr and Envoy built in | Managed Kubernetes cluster in your subscription | A single group of Hyper-V-isolated containers, on demand |
| Kubernetes API access | ❌ | ✅ Full | ❌ |
| Scaling | Automatic, event-driven (KEDA), **scale to zero** | Cluster autoscaler + HPA, which you configure | None: create more instances yourself |
| Jobs | ✅ On-demand, scheduled and event-driven jobs | ✅ Kubernetes Jobs | ✅ Run-to-completion containers |
| Operations effort | Low | Highest (upgrades, node pools, add-ons) | Lowest |
| Best for | Microservices, APIs and event-driven apps without cluster management | Many workloads sharing a cluster, custom operators, network policies, full control | Short tasks, build agents, bursting from AKS through virtual nodes |

> **Exam Caveats ⚠️:**
> - "Run microservices **without managing Kubernetes**" → **Container Apps**. "Needs custom operators, CRDs or Kubernetes network policies" → **AKS**
> - A Container Apps **environment** is the security boundary: apps inside it can talk to each other freely and share one Log Analytics workspace. Use separate environments, or AKS, for workloads that need isolation
> - Web apps that just need a container host can also use **App Service (Web App for Containers)**

### 🧮 Batch Processing — Azure Batch, Container Apps Jobs & Functions

> 📋 **Study guide skill:** *Recommend a compute solution for batch processing.* Batch work runs to completion and then stops, so the choice depends on how many machines it needs, how long each task runs, and whether it's already in containers.

| Workload | Best Fit |
|----------|----------|
| Large-scale parallel or HPC jobs across many VMs (rendering, simulations, risk models) | **Azure Batch**: managed pools of VMs, job and task scheduling, pool autoscale and Spot VMs |
| Existing HPC cluster with its own scheduler (Slurm, PBS, LSF) | **Azure CycleCloud** |
| Containerised task that runs on demand, on a schedule, or per event (such as a queue message) | **Container Apps jobs** |
| Code that fans out across many items and collects the results | **Durable Functions** (fan-out/fan-in pattern) |
| Batch jobs alongside other workloads on an existing cluster | **AKS Jobs and CronJobs** |

> **Exam Caveats ⚠️:**
> - Azure Batch itself is free: you pay only for the VMs, storage and networking it uses
> - **Spot VMs** cut the cost of interruptible batch work, and Batch requeues tasks from evicted nodes. Low-priority VMs have been folded into Spot, and Batch pools that use Spot need the **User subscription** pool allocation mode
> - A function in the Consumption plan times out after **10 minutes**. Use Durable Functions, Flex Consumption, Premium or a Container Apps job for longer tasks

---

### Azure App Service — Deployment Slots

```mermaid
flowchart LR
    DEV["👨‍💻 Developer\npushes code"] --> STAGING["🔵 Staging Slot\n(pre-production)"]
    STAGING --> TEST["🧪 Testing &\nWarm-up"]
    TEST --> SWAP["🔄 Slot Swap\n(zero-downtime deploy)"]
    SWAP --> PROD["🟢 Production Slot\n(live traffic)"]
    SWAP -.->|"Rollback:\nswap back"| STAGING
```

**Slot behaviour:**

- ✅ Slots share the same App Service Plan resources
- 🔁 **Swap** exchanges slot content and settings with zero downtime
- ⚙️ Some settings are "slot-sticky" (stay with the slot) vs non-sticky (swap with deployment)
- 📊 **Traffic routing** — send % of traffic to a slot for A/B testing
- Slots per tier: **Standard = 5**, **Premium = 20**, **Isolated = 20**

---

## 🏛️ 4.2 Design Application Architecture

### Messaging Service Comparison

```mermaid
graph LR
    subgraph "MESSAGES (pull/push, reliable delivery)"
        SB["📬 Azure Service Bus\n————————\nQueues: point-to-point\nTopics: fan-out pub/sub\nMax message: 100 MB\nOrdered, FIFO, DLQ\nSLA: 99.9%"]
        SQ["📋 Azure Storage Queue\n————————\nSimple FIFO queue\nMax message: 64 KB\nHigh volume, low cost\nSLA: 99.9%"]
    end

    subgraph "EVENTS (fire-and-forget, reactive)"
        EG["⚡ Azure Event Grid\n————————\nEvent routing (push or pull)\nDiscrete events\nRetries up to 24 h\nthen dead-letter or drop"]
        EH["📡 Azure Event Hubs\n————————\nEvent streaming (pull)\nKafka-compatible\nRetention: 1–90 days\nMB/s to GB/s throughput"]
    end
```
**Detailed comparison — Event Grid vs Event Hubs:**

| Feature | Azure Event Grid | Azure Event Hubs |
|---------|-----------------|-----------------|
| Pattern | Event routing (push; pull with namespace topics) | Event streaming (pull/checkpoint) |
| Retention | Push: retried for up to **24 hours** (default), then dead-lettered or dropped. Namespace topics keep events for 1–7 days for pull delivery | 1–90 days (depends on tier) |
| Consumer model | Push to subscribers (handlers such as Functions, webhooks, queues) | Pull via consumer groups |
| Throughput | Millions of events/sec | Millions of events/sec |
| Ordering | ❌ | ✅ (within partition) |
| Replay | ❌ | ✅ |
| Kafka compat | ❌ | ✅ |
| SLA | Covers event publishing | Higher on Premium and Dedicated |
| Use when | Trigger serverless functions, webhooks | Log aggregation, telemetry, analytics |

**Detailed comparison — Service Bus vs Storage Queue:**

| Feature | Azure Service Bus | Azure Storage Queue |
|---------|------------------|-------------------|
| Max message size | 256 KB–100 MB | 64 KB |
| Max queue size | 80 GB | Unlimited (storage limit) |
| Guaranteed ordering (FIFO) | ✅ (with sessions) | ❌ Best-effort |
| Dead-letter queue (DLQ) | ✅ | ❌ |
| Duplicate detection | ✅ | ❌ |
| Transactions | ✅ | ❌ |
| Message lock / peek-lock | ✅ | ✅ |
| Pub/sub topics | ✅ | ❌ |
| SLA | **99.9%** | **99.9%** |
| Cost | Higher | Lower |
| Use when | Enterprise messaging, ordering, reliability | Simple, high-volume, cheap queuing |

> **Exam Caveats ⚠️:**
> - **Event Grid** = reactive programming trigger (e.g., blob created → trigger a function)
> - Event Grid **dead-lettering is off by default**: undelivered events are dropped after the retry period unless you configure a storage account as the dead-letter destination
> - **Event Hubs** = high-throughput streaming (think: Apache Kafka use cases, IoT telemetry)
> - **Event-driven architecture:** producers publish events without knowing who consumes them. Use Event Grid for discrete "something happened" events, Event Hubs for streams of telemetry, and Service Bus when each message is a command that must be processed exactly once and in order
> - **Storage Queue** = simplest, cheapest; use only when Service Bus features are not needed
> - **Service Bus** = enterprise messaging (reliability, ordering, DLQ, AMQP) — use when message delivery guarantee matters

---

### API Management (APIM) — SKU Comparison

> 📋 **Study guide skill:** *Recommend a solution for API integration.* API Management sits in front of your back-end APIs and adds a single gateway, policies (rate limits, transformation, caching, authentication), a developer portal and analytics. The **v2 tiers** (Basic v2, Standard v2, Premium v2) run on a newer platform that deploys and scales faster.

| Tier | Max Scale Units | SLA | Virtual Network | Inbound Private Endpoint | Availability Zones | Multi-Region | Self-hosted Gateway |
|------|-----------------|-----|-----------------|--------------------------|--------------------|--------------|---------------------|
| **Consumption** | Automatic | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Developer** | 1 | ❌ No SLA | Injection (external or internal) | ✅ | ❌ | ❌ | ✅ (one node) |
| **Basic** | 2 | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ |
| **Basic v2** | 10 | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Standard** | 4 | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ |
| **Standard v2** | 10 | ✅ | Outbound integration (reach private back ends) | ✅ | ⚠️ See caveat | ❌ | ❌ |
| **Premium** (classic) | 12 per region | ✅ | Injection (external or internal) | ✅ | ✅ | ✅ | ✅ |
| **Premium v2** | 30 | ✅ | Injection or outbound integration | ✅ | ✅ | ❌ | ❌ |

> **Exam Caveats ⚠️:**
> - **Classic Premium** is the only tier for **multi-region deployment** and for a production **self-hosted gateway** (on-premises or other clouds). Developer allows only a single self-hosted gateway node and has no SLA
> - **Gateway inside your VNet** (internal mode, no public endpoint) → **Premium** or **Premium v2** (Developer for test only). **Standard v2** only reaches private back ends through outbound VNet integration; use an inbound private endpoint to keep clients private
> - The SLA goes up when units are spread across **availability zones** or **regions**. Premium and Premium v2 support zones. Learn's tier comparison doesn't list zones for Standard v2, but the API Management reliability guide says Standard v2 supports them, so Premium is the safe exam answer
> - **Consumption** is serverless and billed per call, with no VNet support and no built-in cache (an external Redis cache still works)
> - You can't move a classic instance to a v2 tier in place. Upgrades and downgrades work within the classic tiers and between Basic v2 and Standard v2

---

### Azure Managed Redis — Tier Comparison

> ⚠️ **Azure Cache for Redis is retiring.** Azure Managed Redis (AMR) is now GA and the recommended replacement. Basic/Standard/Premium retire **September 30, 2028**; Enterprise/Enterprise Flash retire **March 31, 2027**. Microsoft recommends migrating now rather than waiting.

Azure Managed Redis is built on **Redis Enterprise** software (not the community OSS fork). All tiers support clustering, persistence, and active geo-replication by default — enterprise features that were previously gated behind higher tiers in Azure Cache for Redis.

**Performance tier selection — the new model:**

| Tier | vCPU:Memory Ratio | Storage | Best For | Status |
|------|------------------|---------|---------|--------|
| **Memory Optimized** | 1:8 (most memory per vCPU) | RAM only | Memory-intensive workloads; large datasets, lower throughput needs | GA (≤235 GB); Preview (>235 GB) |
| **Balanced** | 1:4 | RAM only | Standard workloads; healthy mix of memory and compute | GA (≤235 GB); Preview (>235 GB) |
| **Compute Optimized** | 1:2 (most vCPU per GB) | RAM only | Throughput-intensive, high-performance, mission-critical | GA (≤235 GB); Preview (>235 GB) |
| **Flash Optimized** | — | 20% RAM + 80% NVMe | Large datasets at lower cost; read-heavy, infrequently accessed data | Preview |

**SLA and availability:**

| Configuration | SLA |
|--------------|-----|
| High availability disabled (no replication) | No SLA — dev/test only |
| HA enabled (primary + replica across 2 nodes) | **99.99%** |
| HA + deployment across 3+ regions with 3+ AZs | **99.999%** |

**Key architectural details:**

- **Zone redundant by default** when HA is enabled — primary and replica shards placed across AZs automatically
- **~20% memory reserved** per instance as a buffer for replication, failover, and active geo-replication operations
- **Active geo-replication** available on all tiers (was Enterprise-only in Azure Cache for Redis)
- **Clustering on by default** — clients must support Redis Cluster API; nonclustered option available up to 25 GB
- **Flash Optimized**: keys always in RAM, values spill to NVMe; well-suited for read-heavy workloads with large values and a "hot" key subset; not suitable for write-heavy or uniformly random access patterns

**Legacy Azure Cache for Redis — tier mapping for migration:**

| Legacy Tier | Retiring | Recommended Migration Target |
|-------------|---------|------------------------------|
| Basic | Sep 30, 2028 | AMR Balanced (smallest SKU, disable HA for dev/test) |
| Standard | Sep 30, 2028 | AMR Balanced |
| Premium | Sep 30, 2028 | AMR Memory Optimized or Balanced |
| Enterprise | Mar 31, 2027 | AMR Compute Optimized or Balanced |
| Enterprise Flash | Mar 31, 2027 | AMR Flash Optimized |

> **Exam Caveats ⚠️:**
> - **Active geo-replication is no longer Enterprise-only** — it is available on all Azure Managed Redis tiers. The old rule (Enterprise required) applied to Azure Cache for Redis, which is now retiring.
> - **SLA requires HA to be enabled.** Disabling HA halves cost but gives no SLA and risks data loss — dev/test only.
> - **Flash Optimized** is still in **Public Preview** — avoid it as the exam answer when "production" or "GA" is a constraint.
> - **Tiers select by workload profile, not by feature gates.** In AMR, all tiers get clustering, persistence, and geo-replication; tier choice is about the memory-to-compute ratio you need.
> - The exam may still reference Azure Cache for Redis tiers until materials are updated — know both models and watch for context clues (retirement notices, "new deployment", "Azure Managed Redis") to determine which tier model a question uses.

---

### 🧩 Azure App Configuration — Configuration Management

> 📋 **Study guide skill:** *Recommend an application configuration management solution.*

**Where does a setting belong?**

```mermaid
flowchart TD
    START([New setting to store]) --> Q1{Is it a secret?\nPassword, key,\nconnection string}
    Q1 -->|Yes| KV["🔑 Azure Key Vault\nReferenced from App Configuration\nor an App Service app setting"]
    Q1 -->|No| Q2{Feature on/off switch\nor gradual rollout?}
    Q2 -->|Yes| FF["🚩 App Configuration\nfeature flag"]
    Q2 -->|No| Q3{Shared by several apps,\nor must change without\na redeploy or restart?}
    Q3 -->|Yes| AC["🧩 Azure App Configuration\nkey-value + labels"]
    Q3 -->|No| AS["⚙️ App Service app setting\nPer app, optionally\nslot-specific"]
```

**App settings vs App Configuration vs Key Vault:**

| Dimension | App Service App Settings | Azure App Configuration | Azure Key Vault |
|-----------|-------------------------|------------------------|-----------------|
| Holds | Per-app environment variables | Shared key-values and **feature flags** | **Secrets**, keys, certificates |
| Scope | One app (optionally sticky to a deployment slot) | Many apps on any host: App Service, Functions, AKS, Container Apps, VMs | Any app or Azure service |
| Change without restart | ❌ A settings change restarts the app | ✅ Providers refresh dynamically | Key Vault references refresh within 24 hours |
| Environments | Per app or per slot | **Labels**, or one store per environment | One vault per app per environment |
| History & rollback | ❌ | **Revision history** + immutable **snapshots** | Object versions |
| Right place for secrets? | Encrypted at rest, but no secret management | ❌ Store a **Key Vault reference** instead | ✅ |

**Key features:**

| Feature | What It Does | Why It Matters |
|---------|-------------|---------------|
| **Feature flags** | Switch features on or off at runtime, or target users, groups or a percentage of traffic | Separates **release** from **deployment**: switching a feature off needs no redeploy |
| **Key Vault references** | A key-value that stores the secret's **URI**, not its value | The app resolves the secret from Key Vault with its **own identity**. App Configuration never reads the secret |
| **Snapshots** | An immutable, named, point-in-time set of key-values | Deploy against a known-good configuration, and roll back by pointing at the previous snapshot |
| **Labels** | Variants of the same key (`dev`, `prod`, `v2`) | One store serves several environments when they can share permissions |
| **Geo-replication** | Read-write replicas in other regions, with provider failover between them | Regional resilience, on Standard and Premium only |
| **App Configuration references** | `@Microsoft.AppConfiguration(Endpoint=…; Key=…)` in an App Service or Functions app setting | Existing apps read central configuration with no code change |

**Tiers:**

| Tier | Purpose | SLA | Request Quota | Storage | Geo-replication | Private Link | CMK |
|------|---------|-----|--------------|---------|----------------|-------------|-----|
| **Free** | Evaluation | None | 1,000 / day | 10 MB | ❌ | ❌ | ❌ |
| **Developer** | Low-volume dev/test | None | 6,000 / hour | 500 MB | ❌ | ✅ | ❌ |
| **Standard** | Production | **99.9%** (**99.95%** with geo-replication) | 30,000 / hour | 1 GB | ✅ | ✅ | ✅ |
| **Premium** | High-volume / enterprise | **99.9%** (**99.99%** with geo-replication) | No quota | 4 GB | ✅ (one replica included) | ✅ | ✅ |

> **Exam Caveats ⚠️:**
> - **Don't put secrets in App Configuration.** Store a Key Vault reference instead. The app then needs access to **both** stores: an App Configuration data role (for example, *App Configuration Data Reader*) and a Key Vault role (*Key Vault Secrets User*)
> - App Configuration Key Vault references aren't the same as [App Service Key Vault references](/az-305-study-notes/01-identity-governance-monitoring/#-key-vault--managed-identities--key-vault-references). For a network-restricted vault, or when the app must follow the latest secret version on its own, Microsoft recommends the App Service approach
> - **Feature flags** change behaviour inside one deployment, while [deployment slots](#azure-app-service--deployment-slots) swap whole versions of the app. A scenario can call for either, or both
> - **Free and Developer have no SLA**, so production means Standard or Premium. Geo-replication needs Standard or Premium, and **99.99%** needs Premium **with** geo-replication
> - Access is controlled **per store**. Use separate stores when environments need different permissions, and labels when they don't

---

### 📜 Automated Deployment — Bicep, ARM & Terraform

> 📋 **Study guide skill:** *Recommend an automated deployment solution for applications.* The IaC tool comparison and the CI/CD pipeline stages are in [05 — Infrastructure as Code (IaC) Comparison](/az-305-study-notes/05-well-architected-framework/#infrastructure-as-code-iac-comparison) and [05 — CI/CD Pipeline Patterns](/az-305-study-notes/05-well-architected-framework/#cicd-pipeline-patterns). This section adds the design decisions built on them.

```mermaid
flowchart TD
    START([Automate an Azure deployment]) --> Q1{Other clouds too, or\nthe team already\nruns Terraform?}
    Q1 -->|Yes| TF["🟪 Terraform\nHCL, multi-cloud\nState file in a remote backend"]
    Q1 -->|"No — Azure only"| BICEP["💪 Bicep (or ARM JSON)\nCompiles to ARM JSON\nNo state file"]
    BICEP --> Q2{Share approved,\nversioned templates\nacross teams?}
    Q2 -->|Yes| TS["📚 Template specs\n(or a Bicep module registry)"]
    Q2 -->|No| Q3
    TS --> Q3{Manage the deployed\nresources as one unit\nand protect them?}
    Q3 -->|Yes| STACK["🧱 Deployment stack\nDeny settings + clean-up\nof removed resources"]
    Q3 -->|No| DEPLOY["🚀 Standard deployment\nfrom a pipeline"]
```

**Template specs vs Bicep module registry vs deployment stacks:**

| Dimension | Template Spec | Bicep Module Registry | Deployment Stack |
|-----------|--------------|----------------------|-----------------|
| Job | **Store and version** an ARM/Bicep template as an Azure resource | **Share Bicep modules** from Azure Container Registry | **Deploy and manage** a set of resources as one unit |
| Consumed by | Portal, CLI, PowerShell, REST, pipelines, Bicep modules | Other Bicep files only | CLI, PowerShell, REST, pipelines |
| Access control | Azure RBAC: **Template Spec Reader** can deploy without editing | Registry RBAC (`AcrPull` to consume) | Azure RBAC + **deny settings** on the managed resources |
| Scope | Stored in a resource group, deploys to any scope | — | Resource group, subscription or management group |
| Lifecycle | Versions only | Versions (tags) only | Create, update, delete. `actionOnUnmanage` **detaches** or **deletes** resources removed from the template |
| Replaces from Azure Blueprints | Blueprint **definitions** | — | Blueprint **assignments** and **locks** |

> ⚠️ **Azure Blueprints retires on January 31, 2027.** A phased retirement started on July 31, 2026, and you can no longer create new blueprint definitions or assignments. Microsoft's replacement is **deployment stacks** (deployment, lifecycle and deny-assignment locks) together with **template specs** or Git (storage and versioning).

> **Exam Caveats ⚠️:**
> - **Bicep and ARM need no state file**, because Azure itself is the source of truth. **Terraform** keeps a state file, so store it in a remote backend such as an Azure Storage account
> - Run **what-if** (`az deployment group what-if`) to preview the changes before a Bicep or ARM deployment
> - **Template specs store, deployment stacks manage.** A template spec on its own doesn't track or protect what it deployed, so use the two together
> - Deployment stack **deny settings** (`denyDelete` or `denyWriteAndDelete`) are deny assignments. They block even Owners, unless those principals are listed in `excludedPrincipals` (up to 5)

### 🔁 Automated Deployment — GitHub Actions vs Azure Pipelines

| Dimension | GitHub Actions | Azure Pipelines |
|-----------|---------------|----------------|
| Lives in | GitHub: YAML workflows in `.github/workflows` | Azure DevOps: YAML (or classic) pipelines |
| Source repos | GitHub | Azure Repos, GitHub, Bitbucket, other Git |
| Authentication to Azure | `azure/login` with **OpenID Connect**, using a federated credential on an Entra app or user-assigned managed identity | **Azure Resource Manager service connection** with **workload identity federation** |
| Approval gates | **Environments** with protection rules (required reviewers, branch limits) | **Environments** with approvals and checks |
| Build agents | GitHub-hosted or self-hosted runners | Microsoft-hosted or self-hosted agents |
| Best fit | Code already on GitHub, marketplace actions | Organisations already on Azure DevOps (Boards, Repos, Artifacts, Test Plans) |

> **Exam Caveats ⚠️:**
> - **Prefer OIDC and workload identity federation over client secrets.** No secret is stored in GitHub or Azure DevOps, so nothing can leak and nothing needs rotating
> - Give the deployment identity the **least-privileged role at the narrowest scope**, for example *Website Contributor* on one app rather than Contributor on the subscription
> - For zero-downtime app releases, deploy to a **staging slot** and **swap**. See [App Service deployment slots](#azure-app-service--deployment-slots)
> - Both tools run the same Bicep or Terraform. Exam answers usually turn on **where the code and the team already are**

---

## 🚀 4.3 Design Migration Solutions

### Migration Strategy — The 6 Rs (+ Retire)

```mermaid
graph LR
    CURRENT["🏢 On-premises\nWorkload"]

    CURRENT -->|"Low effort\nLift & Shift"| REHOST["🔁 Rehost\n(IaaS)\nVMs in Azure"]
    CURRENT -->|"Minor changes\nfor PaaS"| REPLATFORM["🔼 Replatform\n(Lift & Optimize)\nApp Service, SQL MI"]
    CURRENT -->|"Code changes,\nsame architecture"| REFACTOR["🛠️ Refactor\nImprove the code"]
    CURRENT -->|"Redesign for cloud"| REARCH["🏗️ Rearchitect\nMicroservices, PaaS"]
    CURRENT -->|"Rewrite from scratch"| REBUILD["🔨 Rebuild\nCloud-native app"]
    CURRENT -->|"Replace with SaaS"| REPLACE["🔄 Replace\nSaaS alternative"]
    CURRENT -->|"Keep on-prem"| RETAIN["⏸️ Retain\nNot ready to migrate"]
    CURRENT -->|"Decommission"| RETIRE["🗑️ Retire\nNo longer needed"]
```

| Strategy | Cloud Benefit | Effort | Time to Cloud |
|----------|--------------|--------|--------------|
| **Rehost** (Lift & Shift) | Low | Low | Fastest |
| **Replatform** (Lift & Optimize) | Medium | Medium | Moderate |
| **Refactor** (change the code, keep the architecture) | Medium–High | Medium | Moderate |
| **Rearchitect** (change the architecture and the code) | High | High | Slower |
| **Rebuild** | Very High | Very High | Slowest |
| **Replace** | Variable | Low | Fast |
| **Retain** | None | None | N/A |
| **Retire** | Cost eliminated | Minimal | Immediate |

> **Exam Caveats ⚠️:**
> - Exam scenarios frequently have budget or time constraints. **Rehost = fastest, lowest risk**. **Rearchitect = best long-term cloud benefit but most expensive and risky**
> - The Cloud Adoption Framework decides in two steps. First, **rationalize** each workload: retire, retain, replace (with SaaS) or migrate. Then pick a **migration strategy** for the ones that move: rehost, replatform, refactor, rearchitect or rebuild
> - **IaaS vs PaaS:** rehost lands on Azure VMs (IaaS). Replatform moves to PaaS with few code changes: App Service for web apps, Azure SQL Managed Instance for SQL Server databases, AKS or Container Apps for containerised apps

### Azure Migrate — Core Tools

> 📋 **Study guide skill:** *Evaluate on-premises servers, data, and applications for migration.*

> ℹ️ **Azure Migrate is now called Azure Catalyst.** Microsoft Learn shows it as "Azure Catalyst (formerly Azure Migrate)". Exam questions and older material may still say Azure Migrate: it's the same central hub for discovering, assessing and migrating to Azure, and it works in three phases: **Decide, Plan, Execute**.

| Tool or Feature | Purpose |
|-----------------|---------|
| **Discovery and assessment** | Discover on-premises servers, databases and web apps, check their Azure readiness, right-size them and estimate costs. Discovery uses the **appliance** (agentless), the **Collector** for an offline snapshot of environments that can't connect to Azure, or a **CSV import** |
| **Business case** | Compare the cost of running on-premises with the cost in Azure |
| **Dependency analysis** | Map which servers talk to each other, so they move in the same wave |
| **Migration and modernization** | Replicate and migrate VMware VMs (agentless or agent-based), Hyper-V VMs, physical servers and VMs in other clouds to Azure |
| **Azure Database Migration Service (DMS)** | Migrate databases: see [Migrating Databases](#-migrating-databases) |
| **Azure Storage Mover** and the **Data Box** family | Move file shares and other unstructured data, online or offline: see [Migrating Unstructured Data](#-migrating-unstructured-data) |

> **Exam Caveats ⚠️:**
> - **Assess before you migrate:** discovery and assessment gives readiness, right-sized SKUs and monthly cost, and dependency analysis stops you moving a server without the servers it calls
> - **Physical servers** and **VMs in other clouds** use the **agent-based** migration method. VMware VMs can migrate agentlessly
> - Assessments can be **as-is** (match on-premises sizes) or **performance-based** (right-size from collected utilisation data). Performance-based usually costs less

**Migration Workflow:**

```mermaid
flowchart LR
    P1["1️⃣ Create\nproject"] --> P2["2️⃣ Deploy\nAppliance\n(on-premises)"]
    P2 --> P3["3️⃣ Discover\nVMs, servers,\ndatabases, apps"]
    P3 --> P4["4️⃣ Assess\nReadiness + sizing\n+ cost estimation"]
    P4 --> P5["5️⃣ Replicate\n(continuous\nreplication)"]
    P5 --> P6["6️⃣ Test\nMigration\n(isolated test)"]
    P6 --> P7["7️⃣ Migrate\n(cutover)"]
    P7 --> P8["8️⃣ Optimise\n& Monitor"]
```

### 🧭 Evaluating a Migration with the Cloud Adoption Framework

> 📋 **Study guide skill:** *Evaluate a migration solution that leverages the Microsoft Cloud Adoption Framework for Azure.* The CAF methodologies (Strategy, Plan, Ready, Adopt, Govern, Secure, Manage) are summarised in [05 — CAF Lifecycle](/az-305-study-notes/05-well-architected-framework/#caf-lifecycle). The Migrate guidance breaks a migration into the steps below.

| Step | What You Decide or Do |
|------|-----------------------|
| **Plan** | Rationalize each workload (retire, retain, replace or migrate) and pick a migration strategy. Assess readiness and cost, build the business case, and group workloads into **migration waves** using dependency analysis. Choose **with downtime** or **near-zero downtime** per workload, and write a failure plan with **rollback criteria** and a **fallback period**. Get the roadmap approved |
| **Prepare** | Build the **landing zone** (CAF Ready) first, fix readiness issues found in the assessment, and run test migrations |
| **Execute** | Replicate, test, and cut over wave by wave |
| **Evaluate** | Check performance, cost and functionality against the baseline, then optimise |
| **Decommission** | Shut down the source only after the fallback period ends, and stop paying for it |

> **Exam Caveats ⚠️:**
> - Migrate in **waves** of related workloads, starting with low-risk ones, rather than all at once
> - The **landing zone** (identity, networking, governance, management) must exist **before** the first wave lands
> - Keep the source system running until the **fallback period** is over, so you can roll back

### 💾 Migrating Databases

> 📋 **Study guide skill:** *Recommend a solution for migrating databases.* The deciding questions are the target service, the source version and how much downtime the business accepts.

| Source → Target | Option | Downtime |
|-----------------|--------|----------|
| SQL Server → **Azure SQL Managed Instance** | **Managed Instance link**: replicates in near real time over a distributed availability group (SQL Server 2016 and later). The replica in Azure is readable during the migration, and you can fail back to SQL Server 2022 or later | Online (minimal) |
| SQL Server → **Azure SQL Managed Instance** | **Log Replay Service (LRS)**: restores log backups from Blob storage (SQL Server 2008 and later). The database can't be read until cutover, and a job can run for up to 30 days | Online (minimal) |
| SQL Server → **Azure SQL Managed Instance** | **Azure Database Migration Service** or native **backup and restore** from Blob storage | DMS: online or offline. Backup/restore: offline |
| SQL Server → **Azure SQL Database** | **Azure Database Migration Service** | **Offline only** |
| SQL Server → **SQL Server on Azure VMs** | **Azure Database Migration Service**, or rehost the whole server with Migration and modernization | Online or offline |
| SQL Server enabled by **Azure Arc** (2014 and later) → **Azure SQL Managed Instance** | Assess and migrate from the Azure portal, using Managed Instance link (real-time replication) or Log Replay Service | Online (minimal) |
| MySQL → **Azure Database for MySQL Flexible Server** | **Azure Database Migration Service** | Online or offline |
| PostgreSQL → **Azure Database for PostgreSQL Flexible Server** | **Migration service in Azure Database for PostgreSQL** (fully managed, no database size limit; recommended over DMS classic) | Online or offline |
| MongoDB → **Azure Cosmos DB for MongoDB** | **Azure Database Migration Service** | Online or offline |

> **Exam Caveats ⚠️:**
> - "SQL Server to **Business Critical** managed instance with minimal downtime" → **Managed Instance link**. LRS can't restore straight into Business Critical: migrate to General Purpose first, then change the tier
> - **Azure SQL Database has no online DMS path.** If the database can't take a downtime window, target SQL Managed Instance instead
> - Run a **database assessment** first (Azure Catalyst discovery and assessment) to find compatibility blockers and the right SKU. SQL Managed Instance has near-100% SQL Server compatibility, including SQL Agent and cross-database queries

### 🚚 Migrating Unstructured Data

> 📋 **Study guide skill:** *Recommend a solution for migrating unstructured data.* Choose by data size, available bandwidth and whether the source keeps changing during the move.

| Scenario | Option |
|----------|--------|
| One-off copy, roughly under 1 TB, good bandwidth | **AzCopy** (command line) |
| File shares or object storage (SMB, NFS, S3) at terabyte to petabyte scale, repeated syncs, keep file metadata | **Azure Storage Mover** → Azure Blob storage or Azure Files |
| Keep a Windows file server on-premises as a cache of Azure Files | **Azure File Sync** (cloud tiering) |
| Too little bandwidth, under 40 TB | **Data Box Disk**: 1–5 SSDs of 8 TB, about 35 TB usable per order |
| Too little bandwidth, 40–480 TB | **Data Box 120** (order several devices for more) |
| Too little bandwidth, over 480 TB | **Data Box 525** |

> **Exam Caveats ⚠️:**
> - Data that keeps changing → ship the bulk **offline with Data Box**, then catch up the changes **online with Storage Mover** before cutover
> - Go offline when the network transfer would take too long or use too much of the link. Data Box is the answer whenever the scenario says bandwidth is limited
> - The original 80 TB Data Box is being replaced by **Data Box 120** and **Data Box 525**

---

## 🌐 4.4 Design Network Solutions

### 🌍 Internet Connectivity — Inbound and Outbound

> 📋 **Study guide skill:** *Recommend a connectivity solution that connects Azure resources to the internet.* Design the two directions separately: how users reach your workloads (inbound), and how your workloads reach the internet (outbound).

| Direction | Requirement | Solution |
|-----------|-------------|----------|
| Inbound | Global web app or API with WAF, TLS offload and caching | **Azure Front Door** |
| Inbound | Regional web app with WAF | **Application Gateway** (WAF) |
| Inbound | Non-HTTP traffic (TCP/UDP) to VMs | **Standard public Load Balancer**, or DNAT rules on **Azure Firewall** |
| Inbound | Admin access (RDP/SSH) to VMs | **Azure Bastion**, not a public IP on each VM |
| Outbound | Many VMs share a few static public IPs, no SNAT exhaustion | **NAT Gateway** on the subnet (recommended) |
| Outbound | All internet traffic inspected and filtered by FQDN | **Azure Firewall** in the hub + a route table sending 0.0.0.0/0 to it |
| Outbound | One VM needs its own public IP | **Public IP on the NIC** |
| Outbound | VMs behind a public Standard Load Balancer | **Outbound rules** on the load balancer |

> **Exam Caveats ⚠️:**
> - **Default outbound access is going away.** VMs in a subnet with no explicit outbound method used to get a hidden, Microsoft-owned public IP. With API versions released after **March 31, 2026**, subnets in new virtual networks are **private by default**, and the portal already creates them that way. Existing VNets aren't changed
> - In a private subnet, VMs reach the internet only through an **explicit** method: NAT Gateway, a public IP, load balancer outbound rules, or a firewall. Windows activation and Windows Update need one too
> - **NAT Gateway** gives **64,512 SNAT ports per public IP** and takes up to **16 public IPs**, so it's the fix for SNAT port exhaustion. It handles outbound only: inbound traffic still needs a load balancer, Application Gateway or Front Door

### Connectivity Options Comparison

```mermaid
graph LR
    ONPREM["🏢 On-premises"]

    subgraph "Over Public Internet (encrypted)"
        VPN["🔒 VPN Gateway\nSite-to-Site IPsec\nUp to 10 Gbps\nSLA: 99.9%–99.95%"]
        P2S["📱 Point-to-Site VPN\nIndividual client\nUp to 1 Gbps"]
    end

    subgraph "Private Circuit (not internet)"
        ER["🔷 ExpressRoute\nDedicated private circuit\n50 Mbps – 100 Gbps\nSLA: 99.95%"]
        ERD["⚡ ExpressRoute Direct\nDirect to Microsoft peering\n10/100 Gbps\nSLA: 99.95%"]
    end

    subgraph "Azure-to-Azure"
        PEER["🔗 VNet Peering\nMicrosoft backbone\nLow latency\nNot transitive"]
        VWAN["🌐 Azure Virtual WAN\nManaged hub-spoke\nAny-to-any routing"]
    end

    ONPREM --> VPN
    ONPREM --> P2S
    ONPREM --> ER
    ONPREM --> ERD
```

| Option | Private? | Bandwidth | Latency | SLA | Cost |
|--------|---------|-----------|---------|-----|------|
| **Site-to-Site VPN** | ✅ Encrypted | Up to 10 Gbps | Variable | **99.9%–99.95%** | Low |
| **ExpressRoute** | ✅ True private | 50 Mbps–100 Gbps | Consistent, low | **99.95%** | High |
| **ExpressRoute + VPN** | ✅ Both | ExpressRoute primary | Low + failover | **99.95%+** | Highest |
| **VNet Peering** | ✅ (Azure backbone) | Limited by VMs | Very low | Depends on VMs | Low |
| **Azure Virtual WAN** | ✅ | Aggregated | Low | **99.9%** | Medium-High |

> **Exam Caveats ⚠️:**
> - **ExpressRoute** = private circuit, NOT over public internet — for sensitive data, regulatory requirements
> - **VPN Gateway** = encrypted **over** the public internet (still passes through internet infrastructure)
> - **VNet Peering is NOT transitive** — use Azure Virtual WAN or custom route tables for hub-and-spoke transitivity
> - Each ExpressRoute circuit already has **two redundant connections**, but both go to **one peering location**. To survive losing that site, add a **second circuit at another peering location**, or a **site-to-site VPN** as a backup path

### Network Security Layering (Defence in Depth)

```mermaid
graph TD
    INTERNET["🌍 Internet\nInbound Traffic"]
    DDOS["🛡️ Azure DDoS Protection\n(Network Protection per VNet,\nor IP Protection per public IP)"]
    AFD["🌐 Azure Front Door / App Gateway\n(WAF, SSL Termination)"]
    FW["🔥 Azure Firewall\n(L3-L7, FQDN filtering, threat intel)"]
    NSG_SUB["📋 NSG — Subnet Level\n(L3-L4 filter)"]
    NSG_NIC["📋 NSG — NIC Level\n(L3-L4 filter)"]
    HOST["💻 Host-based (Defender for Endpoint)"]
    APP["🔒 Application / Data Layer\n(encryption, Key Vault, auth)"]

    INTERNET --> DDOS --> AFD --> FW --> NSG_SUB --> NSG_NIC --> HOST --> APP
```

**Azure Firewall vs NSG:**

| Feature | Azure Firewall | NSG |
|---------|---------------|-----|
| OSI Layer | L3–L7 | L3–L4 |
| FQDN filtering | ✅ (e.g., allow \*.microsoft.com) | ❌ |
| Threat intelligence | ✅ | ❌ |
| TLS inspection | ✅ (Premium) | ❌ |
| Stateful | ✅ | ✅ |
| Scope | Centralised (hub) | Per subnet or NIC |
| SLA | **99.99%** | N/A (free service) |
| Approx cost | ~€1,100+/month | Free |

> **Exam Caveats ⚠️:**
> - **NSGs** are free but operate only at L3-L4 (IP/port) — cannot filter by domain name
> - **Azure Firewall** is required when you need FQDN-based rules or threat intelligence
> - In hub-and-spoke, place **Azure Firewall in the hub** and route all spoke traffic through it

### Private Endpoints vs Service Endpoints

| Feature | Service Endpoints | Private Endpoints |
|---------|------------------|-------------------|
| Resource gets private IP in VNet | ❌ (traffic routes via Azure backbone) | ✅ Yes — private IP in your VNet |
| Accessible from on-premises (VPN/ER) | ❌ | ✅ |
| DNS required | ❌ | ✅ (private DNS zone) |
| Cost | Free | ~€7–10/month per endpoint |
| Network path | Azure backbone (still exits VNet) | Stays entirely in VNet |
| SLA impact | None | None (follows service SLA) |

> **Exam Caveats ⚠️:**
> - **Private Endpoints** are required when on-premises resources need to access Azure PaaS services privately (over VPN or ExpressRoute)
> - Service Endpoints do NOT give on-premises resources access to Azure PaaS services
> - Private Endpoints require a **Private DNS Zone** for name resolution to work correctly

### Hub-and-Spoke Network Topology

```mermaid
graph TD
    HUB["🏛️ HUB VNet\n————————\n🔥 Azure Firewall\n🔒 VPN / ER Gateway\n🖥️ Azure Bastion\n📊 Shared Services\n🔐 AD DS / Entra ID"]

    SPOKE1["🔵 Spoke 1 — Production\nApp + DB subnets\nPeered to Hub"]
    SPOKE2["🟡 Spoke 2 — Development\nDev workloads\nPeered to Hub"]
    SPOKE3["🟢 Spoke 3 — DMZ\nInternet-facing\nPeered to Hub"]

    ONPREM["🏢 On-premises\n(via VPN or ExpressRoute)"]

    HUB <-->|"VNet Peering"| SPOKE1
    HUB <-->|"VNet Peering"| SPOKE2
    HUB <-->|"VNet Peering"| SPOKE3
    ONPREM <-->|"VPN / ExpressRoute"| HUB

    note["⚠️ Spokes do NOT peer\nto each other directly\nAll inter-spoke traffic\nroutes via Hub Firewall"]
```

**Hub-and-Spoke design rules:**

- ✅ Spokes peer **only to the hub**, never directly to each other
- 🔥 Use a **User Defined Route (UDR)** in each spoke to force traffic through the Hub Firewall
- 🔒 Hub contains all **shared security services** (firewall, gateway, Bastion, monitoring)
- 💰 Centralising shared services in the hub reduces cost compared to per-spoke duplication

### ⚡ Optimizing Network Performance

> 📋 **Study guide skill:** *Recommend a solution to optimize network performance.*

| Problem | Solution |
|---------|----------|
| VM-to-VM latency, jitter and CPU spent on networking | **Accelerated Networking**: traffic bypasses the host's virtual switch (SR-IOV). No extra cost, on most VM sizes with 2 or more vCPUs |
| VMs must sit as close together as possible (HPC, chatty tiers) | **Proximity placement group**: keeps the VMs in the same datacenter |
| ExpressRoute traffic into the VNet is slowed by the gateway | **ExpressRoute FastPath**: sends data straight to the VMs, bypassing the gateway |
| Not enough bandwidth to on-premises | A larger **ExpressRoute** circuit, **ExpressRoute Direct** (10 or 100 Gbps ports), or a bigger, active-active **VPN gateway** |
| Users around the world get slow web pages | **Azure Front Door**: anycast entry at the edge closest to the user, caching, and Microsoft's backbone to the origin |
| Outbound connections fail under load (SNAT port exhaustion) | **NAT Gateway** |
| Latency between regions | **Global VNet peering** over Microsoft's backbone, and deploy the workload in the regions closest to users |

> **Exam Caveats ⚠️:**
> - FastPath needs an **Ultra Performance**, **ErGw3AZ**, or **ErGwScale** (10 or more scale units) gateway. FastPath to peered VNets, and over routes from a UDR, needs **ExpressRoute Direct**
> - A proximity placement group trades resilience and capacity for latency: everything sits in one datacenter. Don't use one when the requirement is zone redundancy
> - Accelerated Networking is a VM-level setting and must be enabled on **both** VMs for the full benefit

### 🚦 Load Balancing and Routing — Choosing a Service

> 📋 **Study guide skill:** *Recommend a load-balancing and routing solution.* The two questions are: **global or regional?** and **HTTP(S) or any TCP/UDP?** Feature-level differences are in [00 — Load Balancer Comparison](/az-305-study-notes/00-azure-prerequisites/#load-balancer-comparison).

```mermaid
flowchart TD
    START([Traffic to distribute]) --> HTTP{HTTP or HTTPS?}
    HTTP -->|Yes| G1{Across regions?}
    G1 -->|Yes| AFD["🌐 Azure Front Door\nGlobal, layer 7\nWAF, caching"]
    G1 -->|No| AGW["🛡️ Application Gateway\nRegional, layer 7\nWAF, path routing"]
    HTTP -->|No| G2{Across regions?}
    G2 -->|No| LB["⚖️ Standard Load Balancer\nRegional, layer 4"]
    G2 -->|Yes| G3{One static anycast IP\nor DNS-based?}
    G3 -->|"Static IP"| CRLB["🌍 Cross-region Load Balancer\nGlobal, layer 4"]
    G3 -->|"DNS, any endpoint"| TM["🧭 Traffic Manager\nGlobal, DNS-based"]
```

| Service | Scope | Layer | Use For |
|---------|-------|-------|---------|
| **Azure Front Door** | Global | 7 (HTTP/S) | Global web apps: WAF, TLS offload, caching, path-based routing, fast failover between regions |
| **Traffic Manager** | Global | DNS | Any protocol. Routes by priority, weight, performance or geography, and endpoints can be outside Azure |
| **Application Gateway** | Regional | 7 (HTTP/S) | WAF, path-based routing, TLS termination, AKS ingress, internal web apps |
| **Standard Load Balancer** | Regional | 4 (TCP/UDP) | VMs and scale sets, public or internal, zone-redundant. HA ports for NVAs |
| **Cross-region Load Balancer** | Global | 4 (TCP/UDP) | One static anycast IP in front of regional Standard Load Balancers |
| **Gateway Load Balancer** | Regional | 4 | Insert third-party appliances (firewalls, packet inspection) into the traffic path transparently |

> **Exam Caveats ⚠️:**
> - **Traffic Manager only answers DNS queries**: clients connect straight to the endpoint, and failover waits for DNS caches to expire. Front Door proxies the traffic, so it fails over faster and can add WAF and caching
> - Combine them for defence in depth: **Front Door** (global entry, WAF) → **Application Gateway** or **Load Balancer** in each region → back ends
> - The **Basic Load Balancer** was retired on September 30, 2025. Use the **Standard** SKU, which is closed to inbound traffic unless an NSG allows it

---

## 🎯 Domain 4 — Exam Scenario Quick-Reference

| Scenario | Answer |
|----------|--------|
| Modernise .NET app — minimal code changes, PaaS | **Replatform** → Azure App Service |
| Run containerised microservices at enterprise scale | **AKS** (Standard tier + Availability Zones, 99.95% API server SLA) |
| Microservices that scale to zero, no Kubernetes to manage | **Azure Container Apps** |
| AKS cluster needs Windows node pools and must save VNet IP addresses | **Azure CNI Overlay** |
| Existing AKS cluster uses kubenet | Migrate to **Azure CNI Overlay** before March 31, 2028 |
| Serverless API, no cold start tolerance, needs VNet | **Azure Functions Premium (EP)**, or **Flex Consumption** with always-ready instances |
| New serverless functions need VNet access and scale to zero | **Azure Functions Flex Consumption** |
| Interruptible rendering or simulation jobs at the lowest cost | **Azure Batch** with **Spot VMs** |
| Containerised task that runs nightly, no cluster to manage | **Container Apps job** (scheduled) |
| Steady 24×7 VM workload, cut compute cost | **Reservations** or a **savings plan**, plus **Azure Hybrid Benefit** for existing licences |
| Decouple order processing, guarantee message ordering | **Azure Service Bus** (queues with sessions) |
| IoT telemetry ingestion at millions of events/sec | **Azure Event Hubs** |
| Route events from blob upload to trigger a function | **Azure Event Grid** |
| Event handler may be down longer than Event Grid's 24-hour retry period | Configure **dead-lettering** to a storage account |
| Expose internal APIs to external partners securely | **API Management Premium** (Internal VNet mode) |
| One API gateway for APIs on-premises and in other clouds | **API Management Premium** with **self-hosted gateways** |
| API gateway must reach back ends in a VNet, without classic Premium cost | **API Management Standard v2** (outbound VNet integration) |
| API gateway deployed in several regions | **API Management Premium** (classic): the only multi-region tier |
| Switch a feature off in production instantly, without redeploying | **App Configuration feature flag** |
| Twenty microservices share settings that change at runtime | **Azure App Configuration** (+ Key Vault references for secrets) |
| Roll back a bad configuration change to a known-good set | **App Configuration snapshot** |
| Central app configuration must ride out a regional outage at 99.99% | **App Configuration Premium** + geo-replication |
| Azure-only IaC with the simplest syntax and no state file | **Bicep** |
| Teams deploy approved, versioned templates but can't edit them | **Template specs** + Template Spec Reader role |
| Deploy a landing-zone baseline and stop anyone deleting it | **Deployment stack** with `denyDelete` deny settings |
| Replace Azure Blueprints before it retires | **Deployment stacks** + template specs |
| GitHub workflow must deploy to Azure with no stored secret | **OIDC** federated credential + `azure/login` |
| Lift-and-shift 500 VMware VMs to Azure | **Azure Catalyst (formerly Azure Migrate): Migration and modernization**, agentless |
| Find which servers must move together | **Dependency analysis** → group them into one migration wave |
| Justify the migration cost to the business | **Business case** in Azure Catalyst (Azure Migrate) |
| Migrate 20 TB on-prem SQL Server to Business Critical SQL MI, minimal downtime | **Managed Instance link** (or DMS online migration for General Purpose) |
| Migrate SQL Server to Azure SQL Database | **DMS offline migration** (no online option) |
| Migrate PostgreSQL to Azure with minimal downtime | **Migration service in Azure Database for PostgreSQL** (online) |
| Transfer 200 TB of files to Azure, internet too slow | **Azure Data Box 120** (offline transfer) |
| Transfer 30 TB to Azure over a slow link | **Data Box Disk** |
| Move NAS file shares at petabyte scale, keep metadata, sync changes until cutover | **Azure Storage Mover** |
| VMs in a new VNet can't reach the internet | Subnets are private by default: add a **NAT Gateway** |
| Outbound connections fail with SNAT port exhaustion | **NAT Gateway** |
| Lowest latency between the VMs of an HPC cluster | **Proximity placement group** + **Accelerated Networking** |
| ExpressRoute gateway is a throughput bottleneck | **ExpressRoute FastPath** |
| Global HTTP app with WAF and failover between regions | **Azure Front Door** |
| Non-HTTP app in two regions behind one static IP | **Cross-region Load Balancer** |
| Insert a third-party firewall appliance transparently | **Gateway Load Balancer** |
| Private connection to Azure — not over public internet | **ExpressRoute** |
| ExpressRoute must survive the loss of a peering location | A **second circuit** at another peering location, or a **site-to-site VPN** as backup |
| Centrally control all Azure network security (FQDN rules) | **Azure Firewall** in Hub VNet |
| Allow RDP/SSH to VMs without public IPs | **Azure Bastion** |
| Block all traffic except from specific subnets | **NSG with Deny All + specific Allow rules** |
| DDoS protection with analytics and response team | **Azure DDoS Network Protection** |
| Connect multiple Azure regions with any-to-any routing | **Azure Virtual WAN (Standard)** |
| Storage account access from on-premises via VPN | **Private Endpoint** for Storage (not Service Endpoint) |

---

[← 03 - Business Continuity](/az-305-study-notes/03-business-continuity/) | [05 - Well-Architected Framework →](/az-305-study-notes/05-well-architected-framework/)

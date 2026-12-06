---
layout: default
title: "05 — Well-Architected Framework & CAF"
nav_order: 7
description: "Azure Well-Architected Framework 5 pillars (Reliability, Security, Cost Optimisation, Operational Excellence, Performance Efficiency) and Microsoft Cloud Adoption Framework lifecycle and Landing Zones."
permalink: /05-well-architected-framework/
mermaid: true
---

# 05 — Azure Well-Architected Framework & Cloud Adoption Framework
> - Based on Microsoft Learn modules: *Azure Well-Architected Framework Introduction* & *Cloud Adoption Framework Introduction*
> - 📁 [← Back to Home](/az-305-study-notes/)

---

## 🏛️ Part 1: Azure Well-Architected Framework (WAF)

### Five Pillars Overview

```mermaid
graph TD
    WAF["🏛️ Azure Well-Architected Framework"]

    WAF --> REL["🛡️ Reliability\n———————\nSLA targets\nRedundancy\nFault tolerance\nDisaster recovery"]
    WAF --> SEC["🔒 Security\n———————\nZero Trust\nIdentity\nData protection\nNetwork security"]
    WAF --> COST["💰 Cost Optimisation\n———————\nRight-sizing\nReservations\nWaste elimination\nFinOps"]
    WAF --> OPS["⚙️ Operational Excellence\n———————\nIaC (Bicep/Terraform)\nCI/CD\nMonitoring\nIncident management"]
    WAF --> PERF["⚡ Performance Efficiency\n———————\nScaling\nCaching\nPartitioning\nPerformance testing"]
```

> **Exam Tip 🎯:** Many AZ-305 scenario questions can be answered by mapping the scenario to the correct WAF pillar. When in doubt, ask: "which pillar does this requirement address?"

---

## 🛡️ Pillar 1: Reliability

**Goal:** Ensure the workload meets its defined uptime commitments and recovers quickly from failures.

### Design Principles

- 📊 **Define reliability targets** — establish SLO (Service Level Objectives) before designing
- 🔁 **Use redundancy** — eliminate every single point of failure
- ⚡ **Design for failure** — assume components will fail; build self-healing responses
- 🧪 **Test failure modes** — chaos engineering, DR drills, game days
- 📈 **Monitor reliability** — track error rates, availability, and error budgets

### Reliability Patterns

| Pattern | Problem it Solves | Implementation |
|---------|------------------|----------------|
| **Retry with backoff** | Transient failures (e.g., network blip) | Exponential backoff + jitter |
| **Circuit Breaker** | Cascading failures (don't hammer a failing service) | Azure SDK policies, Polly library |
| **Bulkhead** | One component failure bringing down entire system | Separate resource pools per consumer |
| **Health endpoint monitoring** | Detect failures before users do | App Service health probes, AKS liveness probes |
| **Queue-based load levelling** | Traffic spikes overwhelming a component | Service Bus / Storage Queue as buffer |
| **Compensating transaction** | Undo a failed distributed transaction | Saga pattern |
| **Throttling** | Protect a service from being overwhelmed | API Management rate limiting |

> **Exam Caveat ⚠️:** When a scenario describes "Service A fails and takes down Service B and C" — the answer involves the **Circuit Breaker** or **Bulkhead** pattern.

---

## 🔒 Pillar 2: Security

**Goal:** Protect the workload from attacks, unauthorised access, and data breaches throughout its lifecycle.

### Zero Trust Model

```mermaid
graph LR
    ZT["🔐 Zero Trust Principles"]
    ZT --> V["✅ Verify Explicitly\n—————————\nAlways authenticate\nand authorise\nusing all available\ndata points"]
    ZT --> LP["🔽 Use Least Privilege\n—————————\nJust-in-time (PIM)\nJust-enough-access\nRisk-based adaptive\npolicies"]
    ZT --> AB["💥 Assume Breach\n—————————\nMinimise blast radius\nEnd-to-end encryption\nSegment access\nUse analytics to detect"]
```

### Security Layers

| Layer | Key Services | Key Controls |
|-------|-------------|-------------|
| **Identity** | Entra ID, PIM, Conditional Access | MFA, passwordless, JIT access |
| **Network perimeter** | Azure DDoS, Azure Firewall, Front Door | WAF, DDoS protection, forced tunnelling |
| **Network** | VNet, NSG, Private Endpoints | Micro-segmentation, deny-by-default NSGs |
| **Compute** | Defender for Servers, Azure Bastion | Patching, vulnerability scanning |
| **Application** | API Management, Key Vault | Secrets management, input validation |
| **Data** | Storage SSE, TDE, CMK | Encryption at rest and in transit |
| **Monitoring** | Microsoft Sentinel, Defender for Cloud | SIEM, threat detection, Secure Score |

### Azure Key Vault — Tiers

| Feature | Standard Tier | Premium Tier |
|---------|--------------|-------------|
| Secrets | ✅ | ✅ |
| Keys (software-protected) | ✅ | ✅ |
| **Keys (HSM-protected)** | ❌ | ✅ |
| Certificates | ✅ | ✅ |
| Certificate auto-renewal | ✅ | ✅ |
| Software-protected keys — FIPS 140-2 Level 1 | ✅ | ✅ |
| **HSM-protected keys — FIPS 140-3 Level 3** | ❌ | ✅ |
| SLA | **99.9%** | **99.9%** |

> New Premium HSM keys and key versions are created on HSM Platform 2, which is FIPS 140-3 Level 3 validated. Key versions created earlier on HSM Platform 1 remain FIPS 140-2 Level 2, and a key's `hsmPlatform` attribute tells you which platform it's on. For single-tenant HSMs (Managed HSM, Azure Cloud HSM), see [01 — Azure Key Vault — Choosing a Key Store](/az-305-study-notes/01-identity-governance-monitoring/#-azure-key-vault--choosing-a-key-store).

> **Exam Caveats ⚠️:**
> - Applications should use **Managed Identity** to access Key Vault — never store credentials
> - **CMK (Customer-Managed Keys)** in Key Vault gives you control over encryption keys for Azure services
> - Key Vault **Soft Delete** is always on and can't be disabled. Deleted vaults and objects stay recoverable for **7–90 days** (default 90), and you can set that retention period only when you create the vault
> - Key Vault **Purge Protection** is optional, but once it's enabled it can't be turned off. Nothing can be permanently deleted until the retention period ends
> - Key Vault **Premium tier** is required for HSM-protected keys (FIPS 140-3 Level 3). When the requirement is a single-tenant HSM or a customer-controlled root of trust, use **Managed HSM** instead

---

## 💰 Pillar 3: Cost Optimisation

**Goal:** Eliminate unnecessary spending and maximise the business value delivered per euro spent on Azure.

### Cost Optimisation Strategies

```mermaid
graph LR
    COST["💰 Cost Optimisation\nStrategies"]
    COST --> RS["📐 Right-Sizing\n20–40% savings\nMatch VM size to\nactual utilisation"]
    COST --> RES["📅 Reservations\nUp to 72% savings\n1-year or 3-year\ncommitment"]
    COST --> HB["🪟 Azure Hybrid Benefit\nUp to 55% savings\nExisting Windows/SQL\nlicences"]
    COST --> SPOT["⚡ Spot VMs\nUp to 90% savings\nFault-tolerant,\nevictable workloads"]
    COST --> AUTO["🕐 Auto-shutdown\nDev/test VMs off\nwhen not in use"]
    COST --> LIFE["📦 Lifecycle Mgmt\nBlob tier transitions\nHot→Cool→Archive"]
```

**Azure Reservations:**

| Commitment | Savings vs Pay-as-you-go | Flexibility |
|-----------|------------------------|------------|
| **1-year reservation** | Up to 40% | ✅ Exchange or cancel (with fee) |
| **3-year reservation** | Up to 72% | ✅ Exchange or cancel (with fee) |
| **Savings Plans (1-year)** | Up to 65% | ✅ More flexible — applies to multiple VM families |
| **Savings Plans (3-year)** | Up to 72% | ✅ More flexible than reservations |

> **Exam Caveats ⚠️:**
> - Reservations apply to: VMs, SQL DB, Cosmos DB, App Service, AKS, Redis, and more
> - **Azure Hybrid Benefit** + **3-year reservation** can save up to **80%** combined
> - **Spot VMs** can be evicted with 30-second notice — only for fault-tolerant/stateless workloads
> - **Azure Advisor** provides personalised recommendations including right-sizing suggestions (free)

---

## ⚙️ Pillar 4: Operational Excellence

**Goal:** Build, deploy, monitor, and run workloads reliably and efficiently through mature processes.

### Infrastructure as Code (IaC) Comparison

| Tool | Language | Scope | Idempotent | Best For |
|------|---------|-------|-----------|---------|
| **ARM Templates** | JSON | Azure-only | ✅ | Legacy / direct ARM compatibility |
| **Bicep** | DSL (compiles to ARM) | Azure-only | ✅ | ✅ Recommended for Azure-only IaC |
| **Terraform** | HCL | Multi-cloud | ✅ | ✅ Recommended for multi-cloud IaC |
| **Pulumi** | Python/TypeScript/etc. | Multi-cloud | ✅ | Developers who prefer real code |
| **Azure CLI / PowerShell** | Bash / PS1 | Azure-only | ❌ (imperative) | Scripts, one-off operations |

> **Exam Caveats ⚠️:**
> - **Bicep** is the Microsoft-recommended IaC for Azure-only deployments (cleaner syntax than ARM JSON)
> - **Terraform** is preferred when you manage resources across Azure, AWS, and GCP
> - ARM Templates are not going away but Bicep is the preferred new format

### CI/CD Pipeline Patterns

```mermaid
flowchart LR
    CODE["👨‍💻 Code\nCommit"] --> CI["🔨 CI Pipeline\n(Build + Test)"]
    CI --> VALIDATE["✅ Validate\n(Linting, unit tests,\nsecurity scan)"]
    VALIDATE --> DEV["🔵 Deploy to Dev\n(auto)"]
    DEV --> STAGING["🟡 Deploy to Staging\n(auto or gated)"]
    STAGING --> PROD["🟢 Deploy to Prod\n(manual approval gate)"]

    subgraph "Tools"
        GH["GitHub Actions"]
        AZD["Azure DevOps Pipelines"]
    end
```

### Monitoring for Operational Excellence

| Tool | What It Monitors | Key Feature |
|------|-----------------|------------|
| **Azure Monitor** | Metrics, logs, alerts | Unified platform for all Azure monitoring |
| **Log Analytics (KQL)** | Log queries and analysis | Complex cross-resource queries |
| **Application Insights** | App performance (APM) | Request tracing, dependency mapping |
| **Azure Monitor Workbooks** | Custom dashboards | Rich interactive visualisations |
| **Service Health** | Azure platform incidents | Affects your subscriptions/regions |
| **Activity Log** | Azure management operations | Audit trail (90-day retention, extend with LA) |
| **Change Analysis** (in Azure Resource Graph) | Resource configuration changes (14 days, no onboarding, no extra cost) | "What changed before the incident?" The classic Azure Monitor version is retiring |
| **Azure Advisor** | Recommendations | Cost, security, reliability, performance, ops |

---

## ⚡ Pillar 5: Performance Efficiency

**Goal:** Use resources efficiently and maintain performance as demand scales up or down.

### Scaling Strategies

```mermaid
graph LR
    SCALE["⚖️ Scaling\nStrategies"]
    SCALE --> OUT["↔️ Scale Out\n(Horizontal)\n———————\nAdd more instances\nCloud-native default\nNo downtime"]
    SCALE --> UP["⬆️ Scale Up\n(Vertical)\n———————\nLarger VM SKU\nDowntime needed\nHas ceiling limit"]
    SCALE --> AUTO["🤖 Autoscale\n———————\nMetric-based rules\nSchedule-based rules\nCool-down periods"]
```

**Performance Patterns:**

| Pattern | Service | Benefit |
|---------|---------|---------|
| **Caching** | Azure Managed Redis | Reduce DB load, sub-ms latency |
| **CDN / Edge caching** | Azure Front Door, Azure CDN | Serve static content from edge nodes |
| **Read replicas** | SQL Business Critical, Cosmos DB | Offload reads from primary |
| **Database partitioning** | Cosmos DB, Azure SQL Hyperscale | Distribute data and queries |
| **CQRS** | Event Hubs + Cosmos DB | Separate read and write paths for independent scaling |
| **Load levelling** | Service Bus, Event Hubs | Absorb traffic spikes |

---

## 🗺️ Part 2: Cloud Adoption Framework (CAF)

### CAF Lifecycle

The current CAF has two parts. The **foundation** is what every organisation needs in Azure: Strategy, Planning, Architecture (Ready), Governance, Security and Management. **Adoption scenarios** build on that foundation and replace the old Adopt methodology (Migrate and Innovate): Migration, Modernization, Cloud-native, AI, Agents, Unified data platform, Azure VMware Solution and Sovereignty.

```mermaid
flowchart LR
    STR["🎯 Strategy\n—————\nBusiness motivations\nBusiness outcomes\nJustification / ROI"]
    PLAN["📋 Planning\n—————\nDigital estate\nSkills and org readiness\nAdoption plan"]
    READY["🏗️ Architecture (Ready)\n—————\nAzure landing zone"]
    GOV["🔒 Governance\n—————\nRisks, policies,\nenforcement, compliance"]
    SEC["🛡️ Security\n—————\nSecure the Azure estate"]
    MANAGE["📊 Management\n—————\nReady, Administer,\nMonitor, Protect (RAMP)"]
    SCEN["🚀 Adoption scenarios\n—————\nMigration, Modernization,\nCloud-native, AI, Agents,\nData, AVS, Sovereignty"]

    STR --> PLAN --> READY
    PLAN --> GOV
    PLAN --> SEC
    PLAN --> MANAGE
    READY --> SCEN
    GOV -.-> SCEN
    SEC -.-> SCEN
    MANAGE -.-> SCEN
```

### Stage Details

**Strategy:**
- 🎯 Identify business motivations: cost savings, risk reduction, scalability, innovation
- 📊 Define measurable business outcomes (KPIs)
- 💶 Build financial justification (cloud economics, TCO analysis)

**Planning:**
- 🏘️ **Digital estate** assessment — discover and rationalise every workload (retire, retain, replace or migrate)
- 👥 **Organisational readiness** — skills gaps, team structure, cloud operating model
- 📅 Create a detailed cloud adoption plan with timelines

**Architecture / Ready (Azure landing zones):**
- 🏗️ An **Azure landing zone** is a pre-configured, governed Azure environment, built from code (Bicep or Terraform) rather than by hand in the portal
- It has two layers:

| Layer | What It Contains |
|-------|------------------|
| **Platform landing zone** (usually one per Entra tenant) | The **management group hierarchy** and policy baseline, plus centralised resources: connectivity (hub network, firewall, DNS, hybrid links), identity, management (Log Analytics) and security tooling. It also hands out workload subscriptions (**subscription vending**) |
| **Workload (application) landing zones** | One per workload, holding its dev, test and production subscriptions. Placed under the **Corp** (internal only), **Online** (internet-facing) or **Local** management group, so they inherit the matching policies |

**Reference management group hierarchy:** intermediate root → **Platform** (Security, Management, Identity, Connectivity), **Landing zones** (Corp, Online, Local), **Sandbox** and **Decommissioned**. Microsoft provides platform landing zone accelerators that deploy this hierarchy and its policies.

**Adoption scenarios (formerly Adopt):**
- **Migration:** move existing workloads to Azure, see [04 — Evaluating a Migration with the CAF](/az-305-study-notes/04-infrastructure-solutions/#-evaluating-a-migration-with-the-cloud-adoption-framework)
- **Modernization** and **Cloud-native:** improve existing workloads or build new ones with modern Azure services

**Governance:**
- A continuous five-step process: **build a cloud governance team** (once), then **assess cloud risks** → **document governance policies** → **enforce policies** → **monitor compliance**, repeated as risks change
- Enforced with Azure Policy, management groups, RBAC and deployment stacks. Azure Blueprints is retiring and has no place in new designs

**Security:**
- Secure the whole estate, alongside governance and management rather than after them. See the Security pillar above

**Management:**
- The **RAMP** approach: **Ready** your cloud operations (operating model, owners, runbooks), **Administer** (change, deployments, configuration drift), **Monitor** (health, compliance, cost) and **Protect** (security operations, backup and disaster recovery)
- Responsibilities split between the **central platform** team and **workload** teams

---

## 🎯 WAF + CAF — Exam Scenario Quick-Reference

| Scenario | Answer |
|----------|--------|
| Service A fails and cascades to bring down Service B | **Circuit Breaker** pattern |
| Prevent one component from starving resources from others | **Bulkhead** pattern |
| Absorb traffic spikes before hitting the database | **Queue-based load levelling** (Service Bus) |
| Recommended IaC for new Azure-only infrastructure | **Bicep** |
| Recommended IaC for multi-cloud (Azure + AWS) | **Terraform** |
| App needs secrets without storing them in code | **Managed Identity** + **Azure Key Vault** |
| Reduce Azure VM costs for a 3-year committed workload | **3-year Reservations** (up to 72% off) |
| VM cost saving with existing Windows Server licences | **Azure Hybrid Benefit** (up to 40%) |
| Dev/test VMs running overnight unnecessarily | **Auto-shutdown** schedule |
| Organisation starting cloud adoption journey | CAF: begin at **Strategy** → **Planning** → **Architecture (Ready)** |
| Need a standardised governed Azure environment for workloads | **Azure Landing Zone** |
| Internet-facing workload vs internal-only workload in a landing zone | **Online** vs **Corp** management group under Landing zones |
| Hand new teams pre-governed subscriptions quickly and repeatably | **Subscription vending** from the platform landing zone |
| Structure for day-to-day cloud operations in CAF | **Manage: RAMP** (Ready, Administer, Monitor, Protect) |
| "What changed on this resource before the outage?" | **Change Analysis** in Azure Resource Graph |
| Detect poor security configurations across Azure | **Defender for Cloud — Secure Score** |
| Monitor all Azure operations for audit trail | **Activity Log** (extend with Log Analytics for >90 days) |

---

[← 04 - Infrastructure Solutions](/az-305-study-notes/04-infrastructure-solutions/) | [06 - Quick Reference Cheatsheet →](/az-305-study-notes/06-quick-reference-cheatsheet/)

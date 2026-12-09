---
layout: default
title: "06 — Quick Reference Cheatsheet"
nav_order: 8
description: "AZ-305 last-minute exam review: key numbers to memorise, SLA uptime tables, service selection decision matrices, Entra ID licence requirements, cost savings reference, and a comprehensive list of common exam traps."
permalink: /06-quick-reference-cheatsheet/
mermaid: true
---

# 06 — Quick Reference Cheatsheet
> - Last-minute exam review — key numbers, SLAs, decision tables, and traps
> - 📁 [← Back to Home](/az-305-study-notes/)

---

## 📋 Exam At a Glance

| Detail | Value |
|--------|-------|
| Passing Score | **700 / 1000** |
| Duration | **~120 minutes** |
| Cost (EU) | **~€126 EUR** *(varies by EU country + VAT)* |
| Renewal | Annual — free online assessment |

### Domain Weights (Official Ranges)

```mermaid
pie title AZ-305 Domain Weight Distribution
    " Infrastructure (30–35%)" : 32
    " Identity & Governance (25–30%)" : 28
    " Data Storage (20–25%)" : 22
    " Business Continuity (15–20%)" : 18
```

---

## 🔢 Key Numbers to Memorise

### Azure Architecture Limits

| Fact | Value |
|------|-------|
| Management Group max depth | **6 levels** (excl. root and subscription) |
| Management Groups per tenant | **10,000** |
| Tags per resource | **50** |
| Availability Zones per region (typical) | **3** |
| Availability Set fault domains | **2–3** |
| Availability Set update domains | **5 (default), up to 20** |
| App Service Standard slots | **5** |
| App Service Premium slots | **20** |
| Cosmos DB max logical partition size | **20 GB** |
| SQL Active Geo-Replication max secondaries | **4** |
| Azure VM VMSS max instances (standard) | **1,000** |
| Azure VM VMSS max instances (custom image) | **600** |
| Azure Blob max block blob size | **190.7 TB** |
| Azure Functions Consumption timeout | **5 min (max 10 min)** |
| Linux apps on the Functions Consumption plan retire | **September 30, 2028** (move to Flex Consumption) |
| AKS kubenet retirement | **March 31, 2028** (move to Azure CNI Overlay) |
| Basic Load Balancer retired | **September 30, 2025** |
| New VNets have private subnets (no default outbound access) | API versions released after **March 31, 2026** |
| NAT Gateway SNAT ports | **64,512 per public IP**, up to **16** public IPs |
| Event Grid default delivery retry | **24 hours** or 30 attempts, then dead-letter or drop |
| SQL Database Hyperscale max size | **128 TB** (100 TB per database in an elastic pool) |
| Azure Backup soft delete retention | **14 days** default, configurable **14–180 days** (first 14 days free) |
| Key Vault soft delete retention | **7–90 days** (default 90, set at creation) |
| Key Vault key rotation minimum interval | **7 days** |
| Key Vault certificate / secret near-expiry event | **30 days** before expiry |
| App Service Key Vault reference refresh | **Every 24 hours** (immediately on restart) |
| App Configuration request quota (Standard) | **30,000 / hour** |
| Key Vault API versions older than 2026-02-01 retire | **February 27, 2027** |
| Azure Blueprints retirement | **January 31, 2027** |
| Azure Dedicated HSM support ends | **July 31, 2028** |

### SLA Uptime Reference Table

```mermaid
graph LR
    subgraph T5["🏆 99.999% — ~26 sec downtime/month"]
        A1["Cosmos DB\nMulti-region write"]
    end
    subgraph T4["✅ 99.99% — ~4.4 min downtime/month"]
        B1["Azure VM\n+ Avail. Zones"]
        B2["Azure SQL DB\nGP / BC"]
        B3["Azure Load Balancer\nStandard"]
        B4["Azure Front Door\nStd / Premium"]
        B5["Traffic Manager"]
        B7["Azure Firewall"]
        B8["Storage RA-GRS\n(read SLA)"]
    end
    subgraph T3["🟡 99.95% — ~22 min downtime/month"]
        C1["App Service\nStd / Premium"]
        C2["Azure VM\n+ Avail. Set"]
        C3["AKS Standard\n+ Avail. Zones"]
        C4["VPN Gateway\nActive-Active"]
        C5["ExpressRoute"]
    end
    subgraph T2["🟠 99.9% — ~43 min downtime/month"]
        D1["Azure VM\nSingle (Premium SSD)"]
        D2["Storage\nLRS / ZRS / GRS"]
        D3["AKS Standard\n(API server)"]
    end
    subgraph T1["❌ No SLA"]
        E1["App Service Free/Shared"]
        E2["AKS Free tier"]
        E3["Azure Managed Redis\n(HA disabled)"]
    end
```

| Service | Configuration | SLA | Downtime/Month |
|---------|-------------|-----|---------------|
| **Cosmos DB** | Multi-region write | **99.999%** | ~26 seconds |
| **Azure Storage** | RA-GRS read | **99.99%** | ~4.4 minutes |
| **Azure VM** | 2+ VMs across Availability Zones | **99.99%** | ~4.4 minutes |
| **Azure SQL DB** | General Purpose / Business Critical | **99.99%** | ~4.4 minutes |
| **Azure Load Balancer** | Standard | **99.99%** | ~4.4 minutes |
| **Azure Front Door** | Standard/Premium | **99.99%** | ~4.4 minutes |
| **Traffic Manager** | — | **99.99%** | ~4.4 minutes |
| **App Service** | Standard / Premium | **99.95%** | ~22 minutes |
| **AKS** (API server) | Standard tier | **99.9%** | ~43 minutes |
| **AKS** (API server) | Standard + Availability Zones | **99.95%** | ~22 minutes |
| **Azure Firewall** | — | **99.99%** | ~4.4 minutes |
| **Azure VPN Gateway** | Active-active | **99.95%** | ~22 minutes |
| **ExpressRoute** | — | **99.95%** | ~22 minutes |
| **Azure VM** | Single VM + Premium SSD | **99.9%** | ~43 minutes |
| **Azure VM** | Availability Set (2+ VMs) | **99.95%** | ~22 minutes |
| **App Service** | Basic tier | **99.95%** | ~22 minutes |
| **App Service** | Free / Shared | **No SLA** | — |
| **AKS** | Free tier | **No SLA** | — |
| **Azure Managed Redis** | HA disabled | **No SLA** | — |
| **Azure Managed Redis** | HA enabled | **99.99%** | ~4.4 minutes |
| **Azure Managed Redis** | HA + deployment across 3+ regions with 3+ AZs | **99.999%** | ~26 seconds |
| **Cosmos DB** | Single region | **99.99%** | ~4.4 minutes |
| **App Configuration** | Standard / Premium | **99.9%** | ~43 minutes |
| **App Configuration** | Premium + geo-replication | **99.99%** | ~4.4 minutes |
| **App Configuration** | Free / Developer | **No SLA** | — |

---

## ⚖️ Service Selection Decision Tables

### SQL Storage Decision

| Requirement | Service |
|------------|---------|
| Full SQL Server compatibility (SQL Agent, CLR, linked servers) | **SQL Managed Instance** |
| 100% SQL Server compat + full OS control | **SQL Server on Azure VM** |
| Standard T-SQL cloud workload, fully managed | **Azure SQL Database** |
| Multiple DBs sharing compute resources flexibly | **Azure SQL Elastic Pool** |
| Highest IOPS + readable secondary included | **SQL DB Business Critical tier** |
| Up to 128 TB database storage | **SQL DB Hyperscale tier** |
| Failover without changing connection string | **Failover group** (formerly auto-failover group) |
| Existing Windows/SQL Server licence to reuse | **Azure Hybrid Benefit (vCore)** |
| Intermittent, unpredictable usage; pay per second and pause when idle | **Serverless compute tier** (General Purpose or Hyperscale) |
| Steady, predictable load | **Provisioned compute tier** |
| Near-real-time analytics on Cosmos DB or Azure SQL data without ETL | **Microsoft Fabric mirroring** (replaces Synapse Link for new projects) |

### Compute Service Decision

| Requirement | Service |
|------------|---------|
| Full OS control, custom software, lift-and-shift | **Azure Virtual Machines** |
| Web app / REST API, managed runtime, no containers | **Azure App Service** |
| One-off short-lived container, no orchestration | **Azure Container Instances (ACI)** |
| Production Kubernetes, enterprise scale | **Azure Kubernetes Service (AKS)** |
| Serverless microservices with autoscaling | **Azure Container Apps** |
| Event-triggered, short-running code | **Azure Functions** |
| No cold start, VNet access for functions | **Azure Functions Premium Plan**, or **Flex Consumption** with always-ready instances |
| Serverless functions with VNet access that scale to zero | **Azure Functions Flex Consumption** |
| HPC, batch processing, parallel scientific jobs | **Azure Batch** (Spot VMs for interruptible work) |
| Containerised task that runs on a schedule or per event | **Container Apps jobs** |
| AKS networking for a new cluster | **Azure CNI Overlay** (kubenet retires March 31, 2028) |

### Messaging & Events Decision

| Requirement | Service |
|------------|---------|
| Guaranteed FIFO ordering | **Service Bus** (queues with sessions) |
| Dead-letter queue (DLQ) | **Service Bus** |
| Enterprise pub/sub with multiple topic subscribers | **Service Bus Topics** |
| Simple high-volume queue, cheapest option | **Azure Storage Queue** |
| High-throughput event streaming (Kafka-style) | **Azure Event Hubs** |
| Trigger a function when a blob is created | **Azure Event Grid** |
| Keep events the handler couldn't receive within Event Grid's retry period | **Event Grid dead-lettering** to a storage account |
| API gateway in several regions, or self-hosted gateways on-premises | **API Management Premium** (classic) |
| API gateway reaching private back ends, without classic Premium | **API Management Standard v2** (outbound VNet integration) |
| Real-time stream analytics (IoT, logs) | **Azure Stream Analytics** |

### Networking Decision

| Requirement | Service |
|------------|---------|
| Private connection NOT over public internet | **ExpressRoute** |
| Encrypted connection over public internet | **VPN Gateway (Site-to-Site)** |
| Individual user VPN to Azure | **Point-to-Site VPN** |
| L7 HTTP/HTTPS routing + WAF (regional) | **Application Gateway** |
| Global HTTP load balancing + CDN + WAF | **Azure Front Door** |
| DNS-based failover, non-HTTP | **Traffic Manager** |
| L4 TCP/UDP load balancing (regional) | **Azure Load Balancer Standard** |
| L4 global load balancing behind one static anycast IP | **Cross-region Load Balancer** |
| Insert a third-party appliance into the traffic path transparently | **Gateway Load Balancer** |
| Outbound internet for VMs in private subnets, no SNAT exhaustion | **NAT Gateway** |
| Lowest latency between VMs | **Proximity placement group** + **Accelerated Networking** |
| ExpressRoute gateway is the bottleneck | **ExpressRoute FastPath** |
| Central firewall with FQDN rules | **Azure Firewall** |
| VM RDP/SSH without public IP | **Azure Bastion** |
| PaaS service access from on-premises privately | **Private Endpoint** (not Service Endpoint) |
| VNet access control at IP/port level | **NSG** |

### High Availability Decision

| SLA Target | Solution |
|-----------|---------|
| 99.9% (VM) | Single VM + Premium SSD |
| 99.95% (VMs) | **Availability Set** (2+ VMs, free) |
| 99.99% (VMs) | **Availability Zones** (2+ VMs across zones) |
| 99.99% (SQL) | Azure SQL DB General Purpose or Business Critical (Hyperscale needs HA replicas) |
| 99.999% (DB) | **Cosmos DB multi-region write** |

### Secrets, Keys & Configuration Decision

| Requirement | Service |
|------------|---------|
| Secrets, certificates and software-protected keys | **Key Vault Standard** |
| HSM-protected keys, multitenant is acceptable | **Key Vault Premium** |
| Single-tenant HSM, customer-owned root of trust, PaaS CMKs | **Key Vault Managed HSM** |
| IaaS app needs PKCS#11 or moves off an on-premises HSM | **Azure Cloud HSM** |
| App reads secrets with no credentials in code | **Managed Identity** + **Key Vault Secrets User** role |
| App Service setting pulls a secret and picks up rotations | **Key Vault reference** (versionless) |
| Settings shared by many apps, changeable at runtime | **Azure App Configuration** |
| Turn a feature on or off without redeploying | **App Configuration feature flag** |

### On-Premises Access Decision

| Requirement | Service |
|------------|---------|
| Remote users reach an on-premises **web app** without a VPN | **Microsoft Entra application proxy** (P1/P2) |
| Replace the VPN for **any TCP/UDP** app (RDP, SMB, SSH) | **Microsoft Entra Private Access** |
| Admins sign in to on-premises servers with Entra ID + Azure RBAC | **Azure Arc-enabled servers** + VM Administrator/User Login roles |

### Deployment Automation Decision

| Requirement | Service |
|------------|---------|
| Azure-only IaC, simplest syntax, no state file | **Bicep** |
| Multi-cloud IaC | **Terraform** (state in a remote backend) |
| Share approved, versioned templates across the organisation | **Template specs** |
| Manage deployed resources as a unit and block deletion | **Deployment stack** with deny settings |
| Replacement for Azure Blueprints | **Deployment stacks** + template specs |
| Pipeline authenticates to Azure without a stored secret | **OIDC / workload identity federation** |

### Migration Decision

| Requirement | Service |
|------------|---------|
| Discover and assess on-premises servers, build a business case | **Azure Catalyst (formerly Azure Migrate)**: discovery and assessment |
| Lift-and-shift VMware, Hyper-V or physical servers | **Azure Catalyst: Migration and modernization** |
| SQL Server → SQL Managed Instance (including Business Critical), minimal downtime | **Managed Instance link** |
| SQL Server → Azure SQL Database | **DMS**, offline only |
| PostgreSQL → Azure Database for PostgreSQL | **Migration service in Azure Database for PostgreSQL** |
| File shares at TB–PB scale, keep metadata, sync until cutover | **Azure Storage Mover** |
| Offline transfer: under 40 TB / 40–480 TB / over 480 TB | **Data Box Disk** / **Data Box 120** / **Data Box 525** |

---

## 🪪 Entra ID Licence Requirements

| Feature | P1 | P2 |
|---------|----|----|
| Basic Conditional Access | ✅ | ✅ |
| **Risk-based Conditional Access** | ❌ | ✅ |
| MFA (per-user) | ✅ | ✅ |
| **Privileged Identity Management (PIM)** | ❌ | ✅ |
| **Identity Protection (risk scores)** | ❌ | ✅ |
| **Access Reviews** | ❌ | ✅ |
| **Entitlement Management** | ❌ | ✅ |
| Application Proxy | ✅ | ✅ |
| SSO (unlimited apps) | ✅ | ✅ |
| Named Locations in CA | ✅ | ✅ |
| Device-based Conditional Access | ✅ | ✅ |
| **MFA Registration Policy** | ❌ | ✅ |
| Microsoft Entra Private Access | ❌ | ❌ *(separate licence, or Microsoft Entra Suite)* |
| Lifecycle Workflows | ❌ | ❌ *(needs Entra ID Governance, or Microsoft Entra Suite)* |

> Advanced Access Reviews and Entitlement Management features (machine-learning recommendations, inactive-user reviews, custom extensions, auto-assignment) need the **Entra ID Governance** add-on, which itself needs P1 or P2.

---

## 💰 Azure Cost Optimisation — Savings Reference

| Strategy | Savings vs PAYG | Requirements |
|---------|----------------|-------------|
| **3-year Reservation** | Up to **72%** | 3-year commitment, specific region/SKU |
| **1-year Reservation** | Up to **40%** | 1-year commitment |
| **3-year Savings Plan** | Up to **72%** | More flexible than reservations |
| **Azure Hybrid Benefit (Windows)** | Up to **40%** | Active Windows Server SA licence |
| **Azure Hybrid Benefit (SQL)** | Up to **55%** | Active SQL Server SA licence |
| **Azure Hybrid Benefit + 3yr Reservation** | Up to **80%** | Combined — maximum savings |
| **Dev/Test Pricing** | Variable (~55%) | Visual Studio subscriber, non-production |
| **Spot VMs** | Up to **90%** | Evictable workload tolerance required |
| **Right-sizing** | **20–40%** | Azure Advisor recommendations |

---

## 🚨 Common Exam Traps — Don't Fall For These!

```mermaid
mindmap
  root((❌ Exam Traps))
    Network
      VPN Gateway is NOT private\n(goes over public internet)
      Service Endpoints DON'T\nwork for on-premises access
      VNet Peering is NOT transitive
      Functions Consumption\nhas NO VNet integration
      New VNet subnets are\nprivate by default
    Storage
      Archive blobs CANNOT be\nread before rehydration
      LRS backup has NO\ncross-region restore
      Tags DON'T inherit\nto child resources
    Identity
      Contributor CANNOT\nmanage access
      PIM requires P2\n(NOT P1)
      Risk-based CA requires P2\n(NOT P1)
    HA & DR
      Availability Sets DON'T\nprotect from DC failure
      Can't convert existing VM\nto AZ or AvSet
      Basic LB was retired\non September 30, 2025
    SQL
      SQL DB has NO SQL Agent\n(use Elastic Jobs instead)
      Failover group\nfor same-endpoint failover
      Hybrid Benefit only\nworks with vCore model
    Security & DevOps
      Managed HSM has NO\nsecrets or certificates
      Purge protection\nCANNOT be disabled
      Template specs DON'T\nmanage deployed resources
```

**Expanded trap list:**

| ❌ Wrong Assumption | ✅ Correct Answer |
|--------------------|-----------------|
| VPN Gateway = private connection | VPN Gateway is **encrypted over public internet** — ExpressRoute is truly private |
| Service Endpoints = on-prem PaaS access | Service Endpoints don't work from on-prem — use **Private Endpoints** |
| VNet Peering is transitive | VNet Peering is **NOT transitive** — use Virtual WAN or route tables |
| Functions Consumption has VNet integration | Consumption plan has **NO VNet integration** — use Flex Consumption, Premium or Dedicated |
| New VNets give VMs internet access by default | Subnets in new VNets are **private by default** (API versions after March 31, 2026) — add a **NAT Gateway** or another explicit method |
| kubenet is fine for a new AKS cluster | kubenet **retires March 31, 2028** — use **Azure CNI Overlay** |
| Ingress controllers need Azure CNI | Ingress works with **every** AKS network model |
| Event Grid has no retries | Event Grid retries for **24 hours**, then dead-letters (if configured) or drops the event |
| API Management Standard v2 can be injected into a VNet | Standard v2 has **outbound VNet integration** only. Injection needs **Premium** or **Premium v2** |
| DMS can migrate SQL Server to Azure SQL Database online | DMS to Azure SQL Database is **offline only**. For minimal downtime, target SQL MI with **Managed Instance link** |
| Archive blobs can be read immediately | Archive blobs must be **rehydrated** first (hours) |
| LRS Backup supports cross-region restore | Cross-region restore requires **GRS** on the vault |
| Tags inherit from resource groups | Tags do **NOT inherit** — use Azure Policy to enforce inheritance |
| Contributor role can assign roles | Contributor **cannot assign roles** — need Owner or User Access Administrator |
| PIM is a P1 feature | PIM requires **Entra ID P2** |
| Risk-based Conditional Access needs P1 | Risk-based CA (sign-in/user risk) requires **P2** |
| Availability Sets protect against datacenter failure | AvSets only protect against **rack/hardware failure** — AZs for DC protection |
| Can convert existing VM to use Availability Zones | You **cannot convert** an existing VM — must redeploy |
| Azure SQL DB includes SQL Agent | Azure SQL DB does NOT have SQL Agent — use **Elastic Jobs** |
| Active Geo-Replication supports SQL MI | Active Geo-Replication is **SQL DB only** — SQL MI uses failover groups |
| Azure Hybrid Benefit works with DTU model | Hybrid Benefit requires **vCore model** for SQL |
| Basic Load Balancer = production ready | **Basic LB was retired on September 30, 2025** — use Standard LB |
| Hyperscale SQL has highest SLA | Hyperscale's SLA depends on its HA replicas (**99.9%–99.99%**). General Purpose and Business Critical give 99.99% |
| Use Synapse Link for new Cosmos DB analytics | Synapse Link isn't offered for new projects. Use **Microsoft Fabric mirroring** |
| Cosmos DB Strong consistency + multi-region write | Strong consistency is **not compatible** with multi-region write |
| Key Vault access policies are the recommended model | **Azure RBAC** is recommended, and it's the default for new vaults from API version 2026-02-01 |
| Contributor on a key vault can read its secrets | Under Azure RBAC, control-plane roles grant **no data access**. Assign a data-plane role such as Key Vault Secrets User |
| Managed HSM can hold secrets and certificates | Managed HSM stores **keys only** |
| Purge protection can be switched off later | Purge protection is **irreversible** once enabled |
| Azure Cloud HSM can hold PaaS customer-managed keys | Cloud HSM is **IaaS only**. Use **Managed HSM** for PaaS CMKs |
| Application proxy can publish RDP and SMB | Application proxy publishes **web apps only**. Use **Entra Private Access** for any TCP/UDP |
| Owner on an Arc-enabled server can sign in to it | Sign-in needs **Virtual Machine Administrator Login** or **User Login** |
| Secrets can live in App Configuration | Store a **Key Vault reference** there, and keep the secret in Key Vault |
| Template specs protect what they deploy | Template specs only **store** templates. **Deployment stacks** add lifecycle and deny settings |
| Use Azure Blueprints for new governance baselines | Blueprints **retires January 31, 2027**. Use deployment stacks |

---

## ✅ Pre-Exam Checklist

### Domain 1 — Identity, Governance & Monitoring (25–30%)
- [ ] Entra ID hybrid identity options (PHS vs PTA vs Federation)
- [ ] Conditional Access policy construction and signal types
- [ ] PIM — what it does, P2 requirement, JIT activation
- [ ] RBAC — Owner vs Contributor vs Reader, scope inheritance
- [ ] Managed Identity — system-assigned vs user-assigned
- [ ] Management Group hierarchy design patterns
- [ ] Azure Policy effects (Deny vs Audit vs DeployIfNotExists vs Modify)
- [ ] Azure Monitor architecture — metrics vs logs vs alerts
- [ ] Routing logs — diagnostic settings destinations, Azure Monitor Agent + data collection rules, Event Hubs to a third-party SIEM
- [ ] External identities — B2B collaboration vs Microsoft Entra External ID (Azure AD B2C closed to new customers)
- [ ] Compliance — Policy initiatives, remediation, exemptions, Defender for Cloud regulatory compliance
- [ ] Log Analytics Workspace — single vs multiple workspace decisions
- [ ] Application Insights — workspace-based vs classic, auto vs SDK instrumentation
- [ ] Microsoft Sentinel — SIEM vs Azure Monitor, Log Analytics dependency
- [ ] Key Vault Standard vs Premium vs Managed HSM vs Azure Cloud HSM
- [ ] Key Vault Azure RBAC vs access policies, and the data-plane roles
- [ ] Soft delete vs purge protection, plus key, certificate and secret rotation
- [ ] Key Vault references + managed identity for App Service and Functions
- [ ] On-premises access — application proxy vs Entra Private Access vs Azure Arc

### Domain 2 — Data Storage (20–25%)
- [ ] Azure SQL DB vs SQL Managed Instance vs SQL on VM decision tree
- [ ] SQL DB tiers: General Purpose vs Business Critical vs Hyperscale
- [ ] Provisioned vs serverless compute tier; elastic pools, read scale-out, Hyperscale replicas
- [ ] Relational data protection — TDE, Always Encrypted, Dynamic Data Masking, auditing, Defender for SQL
- [ ] Active Geo-Replication vs failover groups
- [ ] Cosmos DB APIs — when to use each
- [ ] Cosmos DB consistency levels — all 5 levels
- [ ] Cosmos DB partition key design principles
- [ ] Blob storage tiers (Hot/Cool/Cold/Archive) and minimum durations
- [ ] Storage redundancy options (LRS/ZRS/GRS/RA-GRS/GZRS/RA-GZRS)
- [ ] ADLS Gen2 = Blob + hierarchical namespace (existing accounts can be upgraded; it can't be turned off)
- [ ] Storage account types (Standard GPv2 vs Premium block blob / file share / page blob), Azure Files vs Azure NetApp Files
- [ ] Blob data protection — soft delete, versioning, point-in-time restore, immutable storage
- [ ] Private Endpoints vs Service Endpoints for storage
- [ ] Azure Synapse — Dedicated SQL Pool vs Serverless SQL Pool vs Spark
- [ ] Microsoft Fabric — OneLake and mirroring (replaces Synapse Link for new projects)

### Domain 3 — Business Continuity (15–20%)
- [ ] RPO vs RTO definitions and exam application
- [ ] Composite SLA calculation (serial = multiply, parallel = 1 - (1-p)^n)
- [ ] Availability Set vs Availability Zones — protection level and SLA
- [ ] Azure Backup vault types — Recovery Services vs Backup Vault
- [ ] Backup redundancy for cross-region restore (must use GRS)
- [ ] Soft delete — on by default, 14 days (configurable 14–180); always-on is an optional, irreversible setting
- [ ] Backup and recovery for databases (PITR, LTR, geo-restore) and for blobs and Azure Files (operational vs vaulted)
- [ ] Choosing a recovery solution by RPO and RTO
- [ ] ASR — supported scenarios, RPO < 30 sec, Test Failover concept
- [ ] Failover groups — same listener endpoint, RTO typically under 60 seconds with the customer-managed policy

### Domain 4 — Infrastructure Solutions (30–35%)
- [ ] Compute decision tree — VM, App Service, ACI, AKS, Functions, Container Apps
- [ ] Azure Functions hosting plans — Flex Consumption vs Consumption vs Premium vs Dedicated
- [ ] AKS networking — Azure CNI Overlay vs Pod Subnet (kubenet retiring)
- [ ] AKS SLAs — Free vs Standard vs Standard + AZs
- [ ] VMSS — Uniform vs Flexible orchestration; Spot, reservations, savings plan, Dedicated Host
- [ ] Container Apps vs AKS vs Container Instances; batch with Azure Batch, Container Apps jobs, Durable Functions
- [ ] Service Bus vs Storage Queue vs Event Hubs vs Event Grid
- [ ] API Management tiers, including the v2 tiers, and their networking
- [ ] Azure Managed Redis tiers (Memory Optimized / Balanced / Compute Optimized / Flash Optimized) — SLA depends on HA enabled, not tier; all tiers support geo-replication and persistence
- [ ] CAF migration — rationalize (retire, retain, replace, migrate), then rehost, replatform, refactor, rearchitect or rebuild; waves and rollback plans
- [ ] Azure Catalyst (formerly Azure Migrate) workflow — discovery → assessment → replicate → test → migrate
- [ ] Database migration — Managed Instance link vs LRS vs DMS (online vs offline)
- [ ] Unstructured data migration — AzCopy vs Storage Mover vs Data Box family
- [ ] Internet connectivity — NAT Gateway, default outbound access, Front Door / App Gateway inbound
- [ ] Network performance — Accelerated Networking, proximity placement groups, ExpressRoute FastPath
- [ ] Load balancing — Front Door vs Traffic Manager vs App Gateway vs Load Balancer (regional, cross-region, gateway)
- [ ] VPN Gateway vs ExpressRoute — encrypted internet vs private circuit
- [ ] Azure Firewall vs NSG — L7 FQDN vs L4 IP/port
- [ ] Hub-and-spoke topology — what goes in the hub, UDRs for spoke routing
- [ ] Private Endpoints vs Service Endpoints — on-prem access requirement
- [ ] Azure Bastion — RDP/SSH without public IPs
- [ ] DDoS Protection tiers — Network Protection (per VNet, with rapid response) vs IP Protection (per public IP)
- [ ] App Configuration vs app settings vs Key Vault — feature flags, snapshots, tiers
- [ ] Template specs vs deployment stacks (Azure Blueprints is retiring)
- [ ] GitHub Actions vs Azure Pipelines — OIDC / workload identity federation, environments

### Domain cross-cutting
- [ ] Well-Architected Framework — all 5 pillars and key patterns per pillar
- [ ] CAF foundation — Strategy, Planning, Architecture (Ready), Governance, Security, Management — plus adoption scenarios (Migration, Modernization, Cloud-native, AI)
- [ ] Azure landing zones — platform vs workload landing zones, Corp vs Online management groups
- [ ] Circuit Breaker and Bulkhead reliability patterns
- [ ] Bicep (Azure-only IaC) vs Terraform (multi-cloud IaC)

---

[← 05 - Well-Architected Framework](/az-305-study-notes/05-well-architected-framework/) | [07 — Azure Architectures →](/az-305-study-notes/07-azure-architectures/)


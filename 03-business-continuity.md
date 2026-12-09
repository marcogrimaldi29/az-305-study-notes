---
layout: default
title: "03 — Business Continuity"
nav_order: 5
description: "Design business continuity solutions: RPO, RTO, SLA calculations, Availability Sets vs Availability Zones, HA for compute, relational and non-relational data, Azure Backup for VMs, databases, blobs and files, Azure Site Recovery, failover groups. AZ-305 Domain 3 (15–20%)."
permalink: /03-business-continuity/
mermaid: true
---

# 03 — Design Business Continuity Solutions
> **Official Exam Weight: 15–20%**
> 📁 [← Back to Home](/az-305-study-notes/)

---

## 🗺️ Domain Overview

```mermaid
mindmap
  root((Business Continuity))
    Core Concepts
      RTO – Recovery Time Objective
      RPO – Recovery Point Objective
      SLA – Service Level Agreement
      Composite SLA calculation
    High Availability
      Availability Sets
      Availability Zones
      Load Balancers
      Zone-redundant services
      Relational and NoSQL data
    Backup
      Azure Backup
      Recovery Services Vault
      Backup Vault
      Soft Delete
      Databases, Blobs and Files
    Disaster Recovery
      Azure Site Recovery
      Recovery Plans
      Geo-replication
      Failover Groups
```

---

## 📋 Study Guide Skill Map

The study guide (skills measured as of **April 17, 2026**) lists this domain's skills in the order below, starting with backup and disaster recovery. These notes keep their own section numbers, so use this table to find where each skill is covered.

| Study guide skill | Where it's covered |
|-------------------|--------------------|
| **Design solutions for backup and disaster recovery** | |
| Recommend a recovery solution for Azure and hybrid workloads that meets recovery objectives | [Key Metrics](#key-metrics--definitions) · [ASR Supported Scenarios](#asr-supported-scenarios) · [Choosing a Recovery Solution by RPO and RTO](#-choosing-a-recovery-solution-by-rpo-and-rto) |
| Recommend a backup and recovery solution for compute | [Backup Vault Types](#backup-vault-types) · [Enhanced Backup Policy](#enhanced-backup-policy-hourly-backups) · [Backup and Recovery for Compute](#-backup-and-recovery-for-compute--vms-disks--aks) |
| Recommend a backup and recovery solution for databases | [Backup and Recovery for Databases](#-backup-and-recovery-for-databases) |
| Recommend a backup and recovery solution for unstructured data | [Backup and Recovery for Blobs and Azure Files](#-backup-and-recovery-for-blobs-and-azure-files) |
| **Design for high availability** | |
| Recommend a high availability solution for compute | [Availability Sets vs Availability Zones](#availability-sets-vs-availability-zones) · [High Availability for Compute](#-high-availability-for-compute--vms-scale-sets--paas) |
| Recommend a high availability solution for relational data | [High Availability for Relational Data](#-high-availability-for-relational-data) · [Zone-Redundant Services SLAs](#zone-redundant-services-slas) |
| Recommend a high availability solution for semi-structured and unstructured data | [High Availability for Semi-Structured and Unstructured Data](#-high-availability-for-semi-structured-and-unstructured-data) |

---

## ⏱️ 3.1 Core BC/DR Concepts

### Key Metrics — Definitions

```mermaid
graph LR
    subgraph BEFORE["⏪ Before Incident"]
        BACKUP["💾 Last backup\nor replica sync"]
    end

    subgraph INCIDENT["💥 Incident Occurs"]
        FAIL["❌ Service\nFails"]
    end

    subgraph WINDOW_RPO["📊 RPO Window"]
        RPO_NOTE["Data written between\nlast backup and failure\n= LOST DATA\n⟵ RPO measures this gap ⟶"]
    end

    subgraph RECOVERY["🔧 Recovery Phase"]
        DETECT["Detect\nincident"]
        RESTORE["Restore\nservice"]
        ONLINE["✅ Service\nback online"]
    end

    subgraph WINDOW_RTO["📊 RTO Window"]
        RTO_NOTE["Time from failure\nto full recovery\n= DOWNTIME\n⟵ RTO measures this gap ⟶"]
    end

    BACKUP -->|"time passes"| FAIL
    FAIL --> DETECT --> RESTORE --> ONLINE
    BACKUP -.->|"RPO gap"| RPO_NOTE
    FAIL -.->|"RTO gap"| RTO_NOTE
```

| Metric | Full Name | Question it Answers | Lower = ? |
|--------|-----------|--------------------|-----------| 
| **RPO** | Recovery Point Objective | *"How much data can we afford to lose?"* | More expensive |
| **RTO** | Recovery Time Objective | *"How long can we be offline?"* | More expensive |
| **SLA** | Service Level Agreement | *"What uptime does Azure guarantee?"* | Higher = better |
| **MTTR** | Mean Time to Repair | *"How long to fix on average?"* | Lower = better |
| **MTBF** | Mean Time Between Failures | *"How often does it break?"* | Higher = better |

> **Exam Caveats ⚠️:**
> - In exam scenarios, lower RPO and RTO = **more redundancy = higher cost**
> - The exam will often ask you to choose the **cheapest solution that meets the RTO/RPO requirement**
> - Never confuse RPO (data loss) with RTO (downtime)

---

### SLA Calculations

**Single-service SLA examples:**

| Service | Tier / Config | SLA Uptime | Downtime / Month |
|---------|--------------|-----------|-----------------|
| Azure VM | Single VM, Premium SSD | **99.9%** | ~43 min/month |
| Azure VM | Availability Set (2+ VMs) | **99.95%** | ~22 min/month |
| Azure VM | Availability Zones (2+ VMs) | **99.99%** | ~4.4 min/month |
| Azure SQL DB | General Purpose | **99.99%** | ~4.4 min/month |
| Azure SQL DB | Business Critical | **99.99%** | ~4.4 min/month |
| Cosmos DB | Single region | **99.99%** | ~4.4 min/month |
| Cosmos DB | Multi-region write | **99.999%** | ~26 sec/month |
| App Service | Standard/Premium | **99.95%** | ~22 min/month |
| Azure Storage | LRS / ZRS / GRS | **99.9%** | ~43 min/month |
| Azure Storage | RA-GRS / RA-GZRS | **99.99%** (read) | ~4.4 min/month |
| Azure Kubernetes Service | Standard tier (API server) | **99.9%** | ~43 min/month |
| AKS + Availability Zones | Standard tier + AZs (API server) | **99.95%** | ~22 min/month |

> **Exam Caveat ⚠️:** The AKS uptime SLA covers the **Kubernetes API server** and applies only to the **Standard** and **Premium** tiers; the Free tier has no SLA. Your nodes are covered by the VM SLAs instead, so spread node pools across zones as well.

### Composite SLA — Serial Dependencies

When services depend on each other **in series**, multiply the SLAs:

```mermaid
graph LR
    WEB["🌐 Web App\nSLA: 99.95%"] --> SQL["🗄️ SQL Database\nSLA: 99.99%"] --> STOR["💾 Storage\nSLA: 99.9%"]

    RESULT["📊 Composite SLA\n= 99.95% × 99.99% × 99.9%\n= 99.84%"]
```

> ⚠️ **Composite SLA is always lower than the weakest component** in a serial chain.

### Composite SLA — Parallel (Redundant) Services

When services are **parallel** (either one can serve the request), availability increases:

```
Parallel availability = 1 - (probability both fail)
= 1 - ((1 - 0.999) × (1 - 0.999))
= 1 - (0.001 × 0.001)
= 1 - 0.000001
= 99.9999%
```

> **Exam Caveats ⚠️:**
> - Adding redundancy in **parallel** improves availability
> - Adding dependencies in **series** always lowers the composite SLA
> - The exam frequently tests composite SLA math with 2–3 services in a dependency chain

---

## 🏗️ 3.2 High Availability Design

### Availability Sets vs Availability Zones

```mermaid
graph TD
    subgraph "Availability Zones"
        direction LR
        REGION["🌍 Azure Region"]
        REGION --> Z1["🏢 Zone 1\n(DC A)"]
        REGION --> Z2["🏢 Zone 2\n(DC B)"]
        REGION --> Z3["🏢 Zone 3\n(DC C)"]
        Z1 --> VMZ1["VM 1"]
        Z2 --> VMZ2["VM 2"]
        Z3 --> VMZ3["VM 3"]
    end

    subgraph "Availability Set"
        direction LR
        DC1["🏢 Single Datacenter"]
        DC1 --> FD1["🔧 Fault Domain 1\n(Rack A)"]
        DC1 --> FD2["🔧 Fault Domain 2\n(Rack B)"]
        DC1 --> FD3["🔧 Fault Domain 3\n(Rack C)"]
        FD1 --> VM1["VM 1"]
        FD2 --> VM2["VM 2"]
        FD3 --> VM3["VM 3"]
    end
```

| Feature | Availability Set | Availability Zones |
|---------|-----------------|-------------------|
| Protects against | Rack / hardware failure | Entire datacenter failure |
| Scope | Single datacenter | Multiple DCs in same region |
| Fault Domains | 2–3 (separate racks) | 1 per zone (separate DCs) |
| Update Domains | 5–20 (rolling updates) | Independent per zone |
| SLA | **99.95%** | **99.99%** |
| Extra cost | ❌ Free | ⚠️ Minor inter-zone data transfer cost |
| VM type required | Any | Zone-compatible SKU |

> **Exam Caveats ⚠️:**
> - **Availability Sets do NOT protect** against datacenter failure — only Availability Zones do
> - You **cannot convert** an existing VM into an Availability Set or Zone — must redeploy
> - Not all regions support Availability Zones — always check regional availability
> - **Azure Load Balancer Standard** + Availability Zones = zone-redundant load balancing (99.99% SLA)

### 🔁 High Availability for Compute — VMs, Scale Sets & PaaS

> 📋 **Study guide skill:** *Recommend a high availability solution for compute.* For individual VMs, choose between availability sets and zones (above). For scale-out and PaaS compute, turn on the platform's zone redundancy and run enough instances to survive losing a zone.

| Compute | High Availability Option | Requirements and Notes |
|---------|-------------------------|------------------------|
| **Virtual machines** | 2+ VMs across **availability zones** behind a Standard Load Balancer | 99.99% SLA. Use availability sets (99.95%) only where the region has no zones |
| **Virtual Machine Scale Sets** | **Flexible orchestration** spread across zones | Autoscale replaces failed instances. Flexible orchestration is recommended for new deployments |
| **App Service** | **Zone redundancy** on the plan | Premium v2, v3 or v4 plans (Isolated v2/v4 in an App Service Environment). Minimum **2 instances**; no extra charge beyond those instances |
| **Azure Functions** | Zone redundancy on the **Flex Consumption**, **Premium** or Dedicated plan | The host storage account must be **ZRS**. Premium: set when the plan is created, minimum 2 instances. Flex Consumption: keeps at least 2 always-ready instances, so the app no longer scales to zero. The Consumption plan has no zone support |
| **AKS** | Node pools across zones + **Standard** (or Premium) tier | API server SLA 99.95% with availability zones, 99.9% without |
| **Container Apps** | Zone redundancy on the Container Apps environment | Set when the environment is created (it can't be changed later); needs a VNet; set a minimum of 2 replicas. No extra charge |

> **Exam Caveats ⚠️:**
> - Zone redundancy protects against a **zone** failure, not a **region** failure. For regional outages, add a second region behind Front Door or Traffic Manager
> - Size for losing a zone: the instances left in the other zones must carry the full load. Autoscale might not find capacity quickly during a zone outage, so **over-provision** critical tiers
> - Keep compute **stateless** and put state in zone-redundant data services (zone-redundant SQL, ZRS storage, Cosmos DB with zones, Azure Managed Redis with HA)

### Zone-Redundant Services SLAs

| Service | Zone-Redundant Mode | SLA |
|---------|-------------------|-----|
| Azure Load Balancer Standard | Zone-redundant frontend | **99.99%** |
| Application Gateway v2 | Zone-redundant deployment | **99.95%** |
| Azure SQL Database | Zone-redundant (General Purpose, Business Critical, Hyperscale; DTU Premium) | **99.99%** |
| Azure Storage ZRS | Automatic across zones | **99.9%** |
| Azure Kubernetes Service | Standard tier + availability zones (API server) | **99.95%** |
| Azure Managed Redis | High availability on (zone-redundant by default) | **99.99%** (99.999% with active geo-replication across 3+ regions) |
| Azure Service Bus | Zone redundancy is automatic in every tier in AZ regions | **99.9%**, higher for Premium with partitioning in an AZ region |

> **Exam Caveats ⚠️:**
> - **Azure Managed Redis** has **no SLA** when high availability is turned off. With HA on it's 99.99%, and 99.999% with active geo-replication across three or more regions that each have three or more zones. See [04 — Azure Managed Redis](/az-305-study-notes/04-infrastructure-solutions/#azure-managed-redis--tier-comparison) for the tier model
> - **Azure Storage ZRS** has very high *durability*, but its availability SLA is still 99.9%. Redundancy protects against data loss, not necessarily against downtime
> - **Azure SQL Database** Basic and Standard (DTU) can't be zone-redundant. Zone redundancy is free on Business Critical and Premium, and on Hyperscale it can only be set when the database is created
> - **Service Bus** no longer needs Premium for zone redundancy; every namespace in a region with zones is zone-redundant at no extra cost

### 🔗 High Availability for Relational Data

> 📋 **Study guide skill:** *Recommend a high availability solution for relational data.* Pick the layer of failure you must survive. Zone redundancy covers a datacenter; geo-replication or failover groups cover a region.

| Database | Zone Failure | Region Failure | Notes |
|----------|--------------|----------------|-------|
| **Azure SQL Database** | **Zone redundancy** (General Purpose, Business Critical, Hyperscale; DTU Premium) | **Failover groups** or **active geo-replication** | Zone redundancy gives RPO 0 for a zone failure. Not available on Basic or Standard |
| **Azure SQL Managed Instance** | Zone redundancy (General Purpose, Next-gen General Purpose, Business Critical) | **Failover groups** | Active geo-replication isn't available on MI |
| **SQL Server on Azure VMs** | **Always On availability group** with replicas in different zones | Availability group replica in another region, or Azure Site Recovery | You manage the cluster, listener and patching |
| **Azure Database for PostgreSQL / MySQL flexible server** | **Zone-redundant HA**: synchronous standby in another zone, automatic failover with no data loss | **Cross-region read replica**, promoted manually | HA needs General Purpose or Memory Optimized (Business Critical on MySQL); not Burstable. Same-zone HA is the fallback where a region has one zone |

For failover groups and active geo-replication compared side by side (scope, listeners, RPO and RTO), see [02 — Active Geo-Replication vs Failover Groups](/az-305-study-notes/02-data-storage-solutions/#active-geo-replication-vs-auto-failover-groups).

> **Exam Caveats ⚠️:**
> - "Survive a datacenter outage with **no data loss** and no connection-string change" → **zone-redundant** Azure SQL. "Survive a **region** outage without changing connection strings" → **failover group**
> - Geo-replication is **asynchronous**, so a regional failover can lose the last few seconds of transactions. Only zone redundancy (synchronous) gives RPO 0
> - A **read replica** is a scale-out and DR feature, not automatic HA: you promote it yourself, and replication is asynchronous, so recent writes can be lost

### 🌐 High Availability for Semi-Structured and Unstructured Data

> 📋 **Study guide skill:** *Recommend a high availability solution for semi-structured and unstructured data.* For Cosmos DB, availability comes from zones and extra regions. For Azure Storage, it comes from the redundancy option you choose for the account.

| Data Store | Zone Failure | Region Failure | Notes |
|-----------|--------------|----------------|-------|
| **Azure Cosmos DB** | Enable **availability zones** on each region | Add regions. Turn on **service-managed failover** for single-write accounts, or use **multi-region writes** | Multi-region writes give 99.999% for reads and writes. See [02 — Cosmos DB](/az-305-study-notes/02-data-storage-solutions/#-22-design-non-relational-data-storage-cosmos-db) |
| **Azure Blob / ADLS Gen2** | **ZRS** | **GRS / GZRS**, read-access with **RA-GRS / RA-GZRS** | GZRS combines zone and geo redundancy |
| **Azure Files** | **ZRS** | **GRS / GZRS** | Check redundancy support per file share type |
| **Azure Managed Redis** | High availability on (zone-redundant by default) | **Active geo-replication** | Used as a cache or session store in front of other data |

**Storage account failover (customer-managed):**

| Failover Type | When | Result |
|---------------|------|--------|
| **Planned** | Primary is healthy (DR drill, or moving the primary region) | Primary and secondary swap. Geo-redundancy is kept and **no data is lost** |
| **Unplanned** | Primary region is unavailable | The secondary becomes primary and the account becomes **LRS**. Data written after the **Last Sync Time** is lost. RPO is typically under 15 minutes but not guaranteed |

> **Exam Caveats ⚠️:**
> - "Read data from the secondary region **without failing over**" → **RA-GRS / RA-GZRS**. Plain GRS keeps the secondary unreadable until a failover
> - After an **unplanned** storage failover, reconfigure geo-redundancy yourself. Check the **Last Sync Time** property to estimate how much data is at risk
> - Cosmos DB **service-managed failover** promotes a secondary region automatically during a regional outage. Without it, an account with a single write region stops accepting writes until you fail over manually

---

## 💾 3.3 Design Azure Backup Solutions

### Backup Vault Types

```mermaid
graph LR
    subgraph "Recovery Services Vault"
        RSV1["✅ Azure VMs"]
        RSV2["✅ SQL on Azure VM"]
        RSV3["✅ SAP HANA on Azure VM"]
        RSV4["✅ Azure Files"]
        RSV5["✅ On-prem (MARS agent)"]
        RSV6["✅ On-prem VMware/Hyper-V (MABS)"]
    end

    subgraph "Backup Vault (newer)"
        BV1["✅ Azure Managed Disks"]
        BV2["✅ Azure Blob Storage"]
        BV3["✅ Azure Database for PostgreSQL\nflexible server"]
        BV4["✅ Azure Kubernetes Service"]
        BV5["✅ Azure Cosmos DB\n(vaulted backup)"]
    end
```

> **Exam Caveats ⚠️:**
> - Know which vault type supports which workload. **Recovery Services vault**: Azure VMs, SQL Server and SAP HANA in Azure VMs, Azure Files, and on-premises backups (MARS agent, MABS, DPM). **Backup vault**: managed disks, blobs, PostgreSQL flexible server, AKS and Cosmos DB
> - **Immutable vault** (both vault types) stops anyone from deleting recovery points before they expire or shortening retention. Once it's **locked**, it can't be turned off
> - **Multi-user authorization** with a Resource Guard makes critical operations, such as disabling soft delete, need approval from a second person

### Backup Redundancy Options

| Redundancy | Copies | SLA | Cross-Region Restore? | Use Case |
|-----------|--------|-----|-----------------------|---------|
| **LRS** | 3 in same DC | — | ❌ | Cost-optimised, no geo requirement |
| **ZRS** | 3 across zones | — | ❌ | Zone failure protection |
| **GRS** | 6 (3+3 paired region) | — | ✅ (must be enabled) | Cross-region DR |

> **Exam Caveats ⚠️:**
> - For **Cross Region Restore** (CRR), the vault must use **GRS** and CRR must be turned on. CRR raises the storage price (a Backup vault with CRR is billed at RA-GRS rates)
> - Set the vault's storage redundancy **before** you protect the first item; it can't be changed afterwards

### Soft Delete Protection

| Setting | Current Behaviour |
|---------|-------------------|
| Default state | **On by default** for new Recovery Services and Backup vaults, for every workload |
| Retention after delete | **14 days** by default, configurable from **14 to 180 days** |
| Cost | The first **14 days are free**; longer soft-delete retention is charged |
| Always-on soft delete | Optional. Once it's turned on, soft delete **can't be disabled** for that vault |

> **Exam Caveats ⚠️:**
> - Soft delete protects against **accidental deletion** and **ransomware** that deletes backups
> - Soft delete is only irreversible when you choose **always-on**. Otherwise an admin can turn it off, so pair it with **multi-user authorization** or an **immutable vault**
> - Older material says soft delete is free and fixed at 14 days, or that SQL and Files need it turned on manually. Both are outdated

### Enhanced Backup Policy (Hourly Backups)

| Policy | Backups per Day | Instant Restore Snapshots | Notes |
|--------|-----------------|---------------------------|-------|
| **Standard** | 1 | 1–5 days (default 2) | Legacy option for VMs that don't need the newer features |
| **Enhanced** | Several: every **4, 6, 8, 12 or 24 hours** | 1–30 days (default 7) | Zone-redundant snapshots. Multi-disk crash consistency. **Required** for Trusted Launch VMs, Premium SSD v2 and Ultra Disks |

> **Exam Caveats ⚠️:**
> - The Enhanced policy is for **Azure VMs**. Its shortest interval is **4 hours**, so the lowest VM backup RPO is 4 hours, not 1 hour
> - You can move a VM from the Standard to the Enhanced policy, but **not back**
> - **SQL Server and SAP HANA in Azure VMs** don't use the Enhanced VM policy. Their **workload policies** add log backups (as often as every 15 minutes) for a much lower RPO

### 🧰 Backup and Recovery for Compute — VMs, Disks & AKS

> 📋 **Study guide skill:** *Recommend a backup and recovery solution for compute.*

| Workload | Solution | Vault | Notes |
|----------|----------|-------|-------|
| **Azure VMs** | Azure Backup for VMs (snapshot, then copy to the vault) | Recovery Services | Standard or Enhanced policy. Restore a whole VM, individual disks or single files. Cross-subscription backup and Cross Region Restore (GRS vault) are supported |
| **Managed disks** | **Azure Disk Backup** | Backup vault | Agentless incremental snapshots kept in a resource group in your subscription. Good for frequent, fast restores of single disks |
| **AKS** | **AKS backup** (backup extension in the cluster) | Backup vault | Backs up cluster resources and persistent volumes. Snapshot tier for quick restores, vault tier for an offsite copy and Cross Region Restore |
| **On-premises files and folders** | **MARS agent** | Recovery Services | No backup server needed. Up to 3 backups a day |
| **On-premises VMs and apps** (Hyper-V, VMware, SQL Server, Exchange, SharePoint) | **MABS** or **System Center DPM** | Recovery Services | Backs up to local disk first, then to Azure for offsite retention |

> **Exam Caveats ⚠️:**
> - **Backup ≠ disaster recovery.** Azure Backup restores point-in-time copies (RPO of hours, RTO of hours). ASR replicates continuously so you can fail over in minutes. Critical workloads usually need both
> - **Instant Restore** from snapshots is much faster than restoring from the vault tier. Keep the snapshot retention long enough for the restores you expect
> - Windows VM backups are **application-consistent** through VSS. Linux VMs need pre- and post-scripts for application consistency; otherwise they're file-system consistent

### 📀 Backup and Recovery for Databases

> 📋 **Study guide skill:** *Recommend a backup and recovery solution for databases.* PaaS databases back themselves up automatically; your design choices are retention, backup storage redundancy, and whether you need long-term or vaulted copies.

| Database | Built-in Backup and Restore | Long-Term and Cross-Region |
|----------|-----------------------------|----------------------------|
| **Azure SQL Database** | Automatic full, differential and log backups. **Point-in-time restore (PITR)** for 1–35 days (default 7; Basic up to 7) | **LTR** of full backups for up to **10 years**. **Geo-restore** from geo-redundant backup storage |
| **Azure SQL Managed Instance** | Same model: PITR for 1–35 days | LTR up to 10 years; geo-restore |
| **SQL Server in an Azure VM** | **Azure Backup** workload backup (Recovery Services vault): full, differential and **log backups as often as every 15 minutes**. Snapshot-based backup is also available | Vault retention per policy; Cross Region Restore with a GRS vault |
| **PostgreSQL flexible server** | Automatic backups with PITR | **Azure Backup vaulted backup** (Backup vault) keeps copies for up to **10 years** |
| **Azure Cosmos DB** | **Periodic** mode: a backup every 4 hours by default, 2 copies kept, restore through a support request. **Continuous** mode: self-service PITR with a 7-, 30- or 35-day window, restored to a new or the existing account. API for Cassandra isn't supported | **Azure Backup vaulted backup** for long-term copies |

> **Exam Caveats ⚠️:**
> - **Azure SQL backup storage** is geo-redundant by default; LRS, ZRS and GZRS are the alternatives. **Geo-restore only works with GRS or GZRS** backup storage, and its RPO can be up to 1 hour
> - **Geo-restore** is the cheapest regional DR for Azure SQL (hours of RTO). For an RTO of minutes, use a **failover group**
> - Deleting a logical server deletes its databases and their PITR backups; **LTR backups survive**. Use LTR (optionally immutable) for compliance retention
> - Cosmos DB **continuous** backup is a one-way change from periodic. The 7-day tier has no backup storage charge (30 and 35 days do), and every restore is charged

### 📁 Backup and Recovery for Blobs and Azure Files

> 📋 **Study guide skill:** *Recommend a backup and recovery solution for unstructured data.* Both services offer a fast local tier and a vaulted tier that keeps a copy outside the storage account.

**Azure Blob backup (Backup vault):**

| <span class="sr-only">Feature</span> | Operational Backup | Vaulted Backup |
|---|-------------------|----------------|
| Where the data lives | In the source storage account (uses point-in-time restore, versioning, soft delete and change feed) | **Copied to the Backup vault** |
| Maximum retention | 360 days | 10 years |
| Schedule | Continuous | Daily or weekly |
| Restore target | The same storage account | Another storage account |
| Survives deletion of the storage account | ❌ | ✅ |

**Azure Files backup (Recovery Services vault):**

| <span class="sr-only">Feature</span> | Snapshot Tier | Vault-Standard Tier |
|---|---------------|---------------------|
| Where the data lives | **Share snapshots** in the storage account (max 200 per share) | **Copied to the Recovery Services vault** |
| Restore options | Whole share or individual files and folders | Whole share |
| Survives deletion of the storage account or ransomware | ❌ | ✅ |
| Microsoft's recommendation | Quick, local restores | ✅ Recommended for protection |

> **Exam Caveats ⚠️:**
> - Snapshots live in the **same storage account** as the data. If the account is deleted or encrypted by an attacker, they go with it. Choose **vaulted** backup when the requirement mentions ransomware, account deletion or offsite copies
> - A new blob backup policy must include **vaulted** backup; operational-only policies can't be created any more
> - With **Azure File Sync**, back up the **Azure file share** (the cloud endpoint), not the on-premises servers
> - Backup adds to, but doesn't replace, soft delete, versioning and immutability. See [02 — Blob Data Protection & Durability](/az-305-study-notes/02-data-storage-solutions/#-blob-data-protection--durability)

---

## 🔄 3.4 Azure Site Recovery (ASR)

### ASR Supported Scenarios

```mermaid
graph LR
    subgraph "Sources"
        VM1["☁️ Azure VMs\n(Region A)"]
        VM2["🖥️ VMware VMs\n(On-premises)"]
        VM3["🖥️ Hyper-V VMs\n(On-premises)"]
        VM4["🖥️ Physical Servers\n(Windows / Linux)"]
    end

    subgraph "Target"
        AZ["☁️ Azure\n(Secondary Region\nor different Availability Zone)"]
    end

    VM1 -->|"Azure-to-Azure"| AZ
    VM2 -->|"VMware-to-Azure"| AZ
    VM3 -->|"Hyper-V-to-Azure"| AZ
    VM4 -->|"Physical-to-Azure"| AZ
```

### ASR Key Metrics

| Metric | Value | Notes |
|--------|-------|-------|
| **RPO (Azure-to-Azure)** | < 30 seconds | Continuous replication |
| **RTO** | ~1–2 hours | Time to complete failover + VM boot |
| **Crash-consistent snapshot** | Every 5 minutes | Data as if power was cut |
| **App-consistent snapshot** | Every 1–12 hours (configurable) | VSS snapshot, application-aware |
| **Replication frequency** | Continuous | Not scheduled |
| **SLA** | **99.9%** | ASR service SLA |

> **Exam Caveats ⚠️:**
> - **Crash-consistent** = no guarantee app is in a clean state (like power failure)
> - **App-consistent** = VSS-based, ensures app is in a recoverable state (fewer per day, higher RPO)
> - **Test Failover** uses an isolated VNet — does NOT impact production replication
> - ASR doesn't back up data — it replicates the VM state for DR purposes (use Azure Backup for data protection)

### ASR Recovery Plans

**What Recovery Plans provide:**

- 📋 **Ordered failover** — define which VMs boot first (e.g., AD → DB → App → Web)
- 🤖 **Automation** — include Azure Automation runbooks for scripted steps
- 🧪 **Test failover** — DR drills without impacting production
- 📊 **RTO estimation** — test and measure actual failover time

### 🧭 Choosing a Recovery Solution by RPO and RTO

> 📋 **Study guide skill:** *Recommend a recovery solution for Azure and hybrid workloads that meets recovery objectives.* Start from the RPO and RTO the business needs, then pick the **cheapest** option that meets both.

```mermaid
graph TD
    Q1{"What must you recover from?"}
    Q1 -->|"Deleted or corrupted data,\nransomware"| B["💾 Azure Backup\n(restore a point in time)"]
    Q1 -->|"Zone or region outage"| Q2{"Where does\nthe workload run?"}
    Q2 -->|"IaaS VMs\n(Azure or on-premises)"| ASR["🔄 Azure Site Recovery\n(replicate and fail over)"]
    Q2 -->|"PaaS data service"| GEO["🌍 Built-in replication\n(zone redundancy, failover groups,\nCosmos DB regions, GZRS)"]
    Q2 -->|"Stateless PaaS compute"| MR["🌐 Deploy to 2 regions\n+ Front Door / Traffic Manager"]
```

| Workload and Requirement | Solution | Typical RPO | Typical RTO |
|--------------------------|----------|-------------|-------------|
| Azure VM, restore after deletion or corruption | **Azure Backup**, Standard policy | Up to 24 hours | Hours |
| Azure VM, several restore points a day | **Azure Backup**, Enhanced policy | 4 hours | Hours (minutes from Instant Restore snapshots) |
| Azure VM, survive a region outage | **ASR** Azure-to-Azure | Seconds to minutes | Minutes to ~2 hours |
| On-premises VMware, Hyper-V or physical servers, DR to Azure | **ASR** to Azure | Seconds to minutes | Minutes to ~2 hours |
| On-premises files and folders | **MARS agent** to a Recovery Services vault | Up to 3 backups a day | Hours |
| On-premises SQL Server, Exchange, SharePoint or VMs | **MABS / DPM** to a Recovery Services vault | Per backup schedule | Hours |
| SQL Server in an Azure VM | **Azure Backup** SQL workload policy | 15 minutes (log backups) | Hours |
| Azure SQL Database, zone outage | **Zone redundancy** | 0 | Seconds |
| Azure SQL Database, region outage | **Failover group** | Seconds | About a minute once failover starts |
| Azure SQL Database, cheapest regional DR | **Geo-restore** (GRS backup storage) | Up to 1 hour | Hours |
| Storage account, region outage | **GRS / GZRS** + customer-managed failover | Typically < 15 minutes | About an hour |

> **Exam Caveats ⚠️:**
> - **Replication isn't backup.** ASR and geo-replication copy deletions and corruption to the secondary as well. Pair them with Azure Backup or point-in-time restore
> - "Hybrid" in a question usually means on-premises servers: **MARS** (files and folders, no server), **MABS/DPM** (application-aware, local copy first), **ASR** (fail over to Azure)
> - When the RTO is hours and cost matters, restoring from backup or using geo-restore beats running a warm standby. When the RTO is minutes, you need replication

---

## 🎯 Domain 3 — Exam Scenario Quick-Reference

| Scenario | Answer |
|----------|--------|
| Protect Azure VMs from rack-level failure | **Availability Set** (99.95% SLA) |
| Protect Azure VMs from full datacenter failure | **Availability Zones** (99.99% SLA) |
| Lowest cost option that still gets a VM SLA | **Single VM on Premium SSD** (99.9%). For 99.95%, add VMs to an **Availability Set** (no charge for the set itself) |
| Replicate Azure VMs to another Azure region for DR | **Azure Site Recovery (Azure-to-Azure)** |
| Back up on-premises files to Azure | **MARS Agent + Recovery Services Vault** |
| Back up Azure VM with cross-region restore capability | **Recovery Services Vault + GRS + enable CRR** |
| SQL DB failover without changing connection strings | **Failover group** (same listener endpoint) |
| Cosmos DB survives a regional outage automatically | Add a region and turn on **service-managed failover** (or use multi-region writes) |
| Protect backup data from accidental deletion | **Soft delete** (on by default; 14 days free, up to 180) |
| Stop anyone, admins included, from deleting backups early | **Immutable vault** (locked) + **multi-user authorization** |
| Conduct DR drill without impacting production | **ASR Test Failover** in isolated VNet |
| App needs 99.99% SLA, currently on a single VM | Redeploy across **Availability Zones** + Standard Load Balancer |
| Calculate composite SLA for web + SQL + storage | Multiply all SLAs (result always lower than weakest link) |
| Need several backups a day for an Azure VM | **Enhanced Backup Policy** (every 4, 6, 8, 12 or 24 hours) |
| Back up a Trusted Launch VM or a VM with Premium SSD v2 / Ultra Disks | **Enhanced Backup Policy** (required) |
| Replicate on-premises Hyper-V VMs to Azure for DR | **ASR Hyper-V-to-Azure** replication |
| Azure SQL survives a zone failure with no data loss | **Zone-redundant** General Purpose, Business Critical or Hyperscale |
| Cheapest cross-region recovery for Azure SQL, 1-hour RPO acceptable | **Geo-restore** from geo-redundant backup storage |
| Keep Azure SQL backups for 7 years | **Long-term retention (LTR)**, up to 10 years |
| SQL Server in an Azure VM with a 15-minute RPO | **Azure Backup** SQL workload policy with log backups |
| Back up AKS workloads and persistent volumes | **AKS backup** to a Backup vault |
| Blob backups must survive deletion of the storage account | **Vaulted** blob backup (Backup vault) |
| Restore single files from an Azure file share quickly | **Snapshot** tier of Azure Files backup |
| Read storage data from the secondary region without failing over | **RA-GRS / RA-GZRS** |
| Web app survives a zone failure | **Zone-redundant** App Service plan (Premium v2 or later, 2+ instances) |
| Container Apps survive a zone failure | **Zone-redundant environment**, set at creation, minimum 2 replicas |

---

### 📊 HA Tier Quick-Reference Ladder

```mermaid
graph TD
    L1["❌ No redundancy\nSingle point of failure\nNever for production"]
    L2["🟡 Availability Set\n99.95% SLA\nFree — protects against rack failure"]
    L3["🟢 Availability Zones\n99.99% SLA\nProtects against datacenter failure"]
    L4["🔵 Region Pair + ASR / Geo-Replication\nProtects against full region outage\nHigher cost + complexity"]
    L5["🏆 Multi-Region Active-Active\n99.999% SLA (Cosmos DB)\nHighest cost — mission-critical only"]

    L1 --> L2 --> L3 --> L4 --> L5
```

---

[← 02 - Data Storage Solutions](/az-305-study-notes/02-data-storage-solutions/) | [04 - Infrastructure Solutions →](/az-305-study-notes/04-infrastructure-solutions/)

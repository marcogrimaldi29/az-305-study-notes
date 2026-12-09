---
layout: default
title: "02 — Data Storage Solutions"
nav_order: 4
description: "Design data storage solutions: Azure SQL tiers, serverless and Hyperscale, SQL Managed Instance, data protection, Cosmos DB APIs and consistency levels, storage account types, Blob tiers and data protection, ADLS Gen2, Azure Files vs NetApp Files, Synapse, Microsoft Fabric, ADF. AZ-305 Domain 2 (20–25%)."
permalink: /02-data-storage-solutions/
mermaid: true
---

# 02 — Design Data Storage Solutions
> **Official Exam Weight: 20–25%**
> 📁 [← Back to Home](/az-305-study-notes/)

---

## 🗺️ Domain Overview

```mermaid
mindmap
  root((Data Storage Solutions))
    Relational Storage
      Azure SQL Database
      SQL Managed Instance
      SQL on Azure VM
      Azure DB for PostgreSQL
      Azure DB for MySQL
      Provisioned vs Serverless
      Scale and Protect
    Non-Relational
      Cosmos DB NoSQL
      Cosmos DB MongoDB API
      Cosmos DB Table API
      Cosmos DB Cassandra
      Cosmos DB Gremlin
    Object Storage
      Azure Blob Storage
      Azure Data Lake Gen2
      Azure Files
      Azure NetApp Files
      Azure Queues
      Data Protection and Immutability
    Integration & Analytics
      Azure Data Factory
      Azure Databricks
      Azure Synapse Analytics
      Microsoft Fabric
      Azure Stream Analytics
```

---

## 📋 Study Guide Skill Map

The study guide (skills measured as of **April 17, 2026**) groups this domain's skills as below. Use this table to find where each skill is covered. Backup and restore for databases and storage are Domain 3 skills, covered in [03 — Design Azure Backup Solutions](/az-305-study-notes/03-business-continuity/#-33-design-azure-backup-solutions).

| Study guide skill | Where it's covered |
|-------------------|--------------------|
| **Design data storage solutions for relational data** | |
| Recommend a solution for storing relational data | [Azure SQL Service Selection](#azure-sql-service-selection) · [Azure SQL Service Comparison](#azure-sql-service-comparison) · [Open-Source Managed Databases](#open-source-managed-databases) |
| Recommend a database service tier and compute tier | [Azure SQL Database Tiers](#azure-sql-database-tiers) · [Compute Tier — Provisioned vs Serverless](#-compute-tier--provisioned-vs-serverless) |
| Recommend a solution for database scalability | [Scaling Azure SQL](#-scaling-azure-sql--elastic-pools-read-scale-out--hyperscale) |
| Recommend a solution for data protection | [Protecting Relational Data](#-protecting-relational-data--encryption-masking--auditing) · [Active Geo-Replication vs Failover Groups](#active-geo-replication-vs-auto-failover-groups) |
| **Design data storage solutions for semi-structured and unstructured data** | |
| Recommend a solution for storing semi-structured data | [Cosmos DB — API Selection](#cosmos-db--api-selection) · [Consistency Levels](#cosmos-db-consistency-levels--visualised) · [Partition Key Design](#cosmos-db-partition-key-design) |
| Recommend a solution for storing unstructured data | [Blob Access Tiers](#blob-storage--access-tier-decision-flow) · [ADLS Gen2](#azure-data-lake-storage-gen2-adls-gen2) · [Azure Files vs Azure NetApp Files](#-azure-files-vs-azure-netapp-files) |
| Recommend a data storage solution to balance features, performance, and costs | [Storage Account Types & Performance Tiers](#-storage-account-types--performance-tiers) · [Blob Access Tiers](#blob-storage--access-tier-decision-flow) · [Cosmos DB Capacity Modes](#cosmos-db-capacity-modes) |
| Recommend a data solution for protection and durability | [Blob Data Protection & Durability](#-blob-data-protection--durability) · [Storage Security Model](#storage-security-model) |
| **Design data integration** | |
| Recommend a solution for data integration | [Integration Service Selection](#integration-service-selection) · [Azure Data Factory](#azure-data-factory-adf--key-components) |
| Recommend a solution for data analysis | [Synapse Pools](#azure-synapse-analytics--pools-comparison) · [Microsoft Fabric — OneLake & Mirroring](#-microsoft-fabric--onelake--mirroring) |

---

## 🗄️ 2.1 Design Relational Data Storage

### Azure SQL Service Selection

```mermaid
flowchart TD
    START([Which SQL service?]) --> Q1{Need 100% SQL Server\nfeature compatibility?\nSQL Agent, CLR, SSISDB,\nlinked servers, etc.}
    Q1 -->|Yes| Q2{Need full OS control\nor third-party tools\nor BYOL for max control?}
    Q1 -->|No| SQLDB["✅ Azure SQL Database\n(Best PaaS — standard SQL workloads)"]
    Q2 -->|Yes| SQLVM["🖥️ SQL Server on Azure VM\n(IaaS — full control, 100% compat)"]
    Q2 -->|No| SQLMI["✅ Azure SQL Managed Instance\n(Best lift-and-shift PaaS\nnear-100% compatibility)"]
```

### Azure SQL Service Comparison

| Feature | Azure SQL DB | SQL Managed Instance | SQL on Azure VM |
|---------|-------------|---------------------|-----------------|
| **Service Model** | PaaS | PaaS | IaaS |
| **SQL Server compat** | ~95% | ~99% | 100% |
| **SQL Agent** | ❌ (use Elastic Jobs) | ✅ | ✅ |
| **CLR** | ❌ | ✅ | ✅ |
| **Linked Servers** | ❌ | ✅ | ✅ |
| **SSISDB** | ❌ | ✅ | ✅ |
| **Cross-DB queries** | Same server only | ✅ | ✅ |
| **Backup management** | Automatic | Automatic | Manual |
| **Patching** | Automatic | Automatic | Manual |
| **SLA** | **99.99%** | **99.99%** | **99.9%** (Premium SSD) |
| **Max DB size** | 4 TB (GP / BC) / 128 TB (Hyperscale) | 16 TB per instance (32 TB with Next-gen General Purpose) | Limited by disk |

> **Exam Caveats ⚠️:**
> - **SQL MI** is the recommended PaaS target for on-premises SQL Server lift-and-shift migrations
> - SQL MI uses a **dedicated VNet subnet** — it's network-isolated by design
> - SQL MI supports **Windows Authentication for Microsoft Entra principals** (Kerberos), so legacy apps can keep Windows Authentication without deploying Entra Domain Services. Azure SQL Database doesn't support Windows Authentication
> - **Elastic Jobs** replaces SQL Agent for Azure SQL Database
> - Need more than SQL MI's instance storage? Look at **Azure SQL Database Hyperscale** (up to 128 TB)

### Azure SQL Database Tiers

```mermaid
graph LR
    subgraph "Purchasing Models"
        DTU["💳 DTU Model\n(bundled compute+storage)\nSimpler, less flexible"]
        VCORE["⚡ vCore Model\n(separate compute & storage)\nAzure Hybrid Benefit eligible\nRecommended for new workloads"]
    end

    subgraph "vCore Service Tiers"
        GP["🟢 General Purpose\nRemote storage (Azure Premium)\nGood price/performance\nSLA: 99.99%"]
        BC["🔵 Business Critical\nLocal SSD, built-in HA replica\nHighest IOPS\nReadable secondary\nSLA: 99.99%"]
        HS["🟣 Hyperscale\nUp to 128 TB\nRapid scale out\nUp to 4 HA + 30 named replicas\nSLA: 99.9%–99.99%"]
    end

    VCORE --> GP
    VCORE --> BC
    VCORE --> HS
```

**Business Critical tier — High Availability built in:**

| Tier | HA Mechanism | Readable Secondaries | SLA |
|------|--------------|---------------------|-----|
| General Purpose | Azure Storage replication | ❌ | **99.99%** |
| Business Critical | Always On AG (3 replicas) | ✅ 1 free readable replica | **99.99%** |
| Hyperscale | Page servers + log service, 0–4 HA replicas | ✅ HA replicas are readable, plus up to 30 named replicas | **99.9%–99.99%** |

> **Exam Caveats ⚠️:**
> - **Azure Hybrid Benefit** only works with the **vCore provisioned** compute tier (not DTU, not serverless). Microsoft quotes savings of **up to 30% or more**, and more when combined with reserved capacity
> - **Business Critical** includes a **free readable secondary** — useful for reporting workloads
> - **Hyperscale** supports up to **128 TB** (100 TB per database in a Hyperscale elastic pool) and rapid scaling but doesn't support all SQL DB features

### 💻 Compute Tier — Provisioned vs Serverless

> 📋 **Study guide skill:** *Recommend a database service tier and compute tier.* The **service tier** (General Purpose, Business Critical, Hyperscale) sets the storage architecture and HA design. The **compute tier** sets how you pay for vCores.

| <span class="sr-only">Feature</span> | **Provisioned** | **Serverless** |
|---|---|---|
| Purchasing model | DTU or vCore | **vCore only** |
| Service tiers | All | **General Purpose** and **Hyperscale** |
| Billing | A fixed number of vCores, billed per hour | Per second for the vCores and memory used, between a minimum and maximum you set |
| Scaling | Manual (or scripted) | Automatic within the min–max range |
| Auto-pause when idle | ❌ | ✅ General Purpose · preview in Hyperscale. While paused, you pay for storage only |
| Azure Hybrid Benefit / reservations | ✅ | ❌ Neither applies |
| Best for | Steady, predictable load; latency-sensitive apps | Intermittent or unpredictable use: dev/test, new apps, low-traffic line-of-business apps |

> **Exam Caveats ⚠️:**
> - Serverless with auto-pause is the cheapest answer for a single database that is **idle for long periods**. The first connection after a pause gets an error while the database **resumes**, so the app needs retry logic. Avoid auto-pause where every request needs an instant response
> - Some features stop a database from auto-pausing: geo-replication, failover groups, long-term backup retention and elastic jobs among them
> - Serverless isn't available for **Business Critical** or for **SQL Managed Instance**
> - Many small databases with **unpredictable peaks at different times** → an **elastic pool** is usually cheaper than making each one serverless (see [Scaling Azure SQL](#-scaling-azure-sql--elastic-pools-read-scale-out--hyperscale))

### 📈 Scaling Azure SQL — Elastic Pools, Read Scale-Out & Hyperscale

> 📋 **Study guide skill:** *Recommend a solution for database scalability.* Choose by **what** has to grow: compute, read traffic, data size or the number of databases.

| Need | Scaling Option | How It Works |
|------|---------------|--------------|
| More CPU or memory for one database | **Scale up** (more vCores or a higher service objective) | Online operation, with a brief connection drop when it switches over |
| Many databases whose peaks come at different times | **Elastic pool** | The databases share a pool of vCores or eDTUs, so you pay for the pool rather than every peak. Available in General Purpose, Business Critical and Hyperscale |
| Offload reporting and other read-only queries | **Read scale-out** | `ApplicationIntent=ReadOnly` in the connection string routes the session to a readable replica. **No extra cost** in Business Critical and Premium |
| Very large database or fast growth | **Hyperscale** | Up to **128 TB**. Storage grows on its own, and snapshot-based backups mean restore time doesn't depend on size |
| Scale reads further in Hyperscale | **HA replicas** (0–4) and **named replicas** (up to 30) | HA replicas are failover targets that also serve reads. Named replicas are read-only, sized independently and can sit on another logical server |
| Scale writes beyond one database | **Sharding** with the elastic database tools | The app routes each tenant or key to its shard. **Elastic jobs** run T-SQL across all shards |

> **Exam Caveats ⚠️:**
> - **Read scale-out** adds no write capacity. For write-heavy growth, scale up, move to Hyperscale or shard
> - **Named replicas** exist only in Hyperscale. They suit isolated read workloads, such as reporting or a second app, that must not compete with the HA replicas
> - An elastic pool pays off when the **sum of the peaks** is much larger than the **peak of the sum**. Databases that all peak at the same time save little in a pool
> - SQL Managed Instance has no elastic pools. **Instance pools** host several small managed instances on shared, pre-provisioned capacity

### Active Geo-Replication vs Auto-Failover Groups

| Feature | Active Geo-Replication | Failover Groups |
|---------|----------------------|---------------------|
| Supported on | SQL Database only | SQL Database + SQL MI |
| Scope | One database at a time | A group of databases (on SQL MI, all user databases) fail over together |
| Readable secondaries | Up to 4 per database | 1 secondary server or instance per group, read through the read-only listener |
| Secondary in the same region | ✅ Allowed | ❌ Must be in another region |
| Failover type | Customer-initiated only | Customer-initiated, or automatic under the Microsoft-managed policy |
| Same connection string after failover | ❌ App must switch to the new primary | ✅ Read-write and read-only listener endpoints stay the same |
| RPO | Asynchronous: a few seconds of data loss possible | Asynchronous: a few seconds of data loss possible |
| RTO | Typically < 60 seconds | Typically < 60 seconds (customer-managed policy) |
| Use case | Custom failover logic, extra readable replicas | Transparent app failover — the recommended default |

> **Exam Caveats ⚠️:**
> - Microsoft Learn now calls these **failover groups**; older material says *auto-failover groups*. They're the answer for **transparent failover** (same endpoint)
> - The recommended failover policy is **customer-managed**: you decide when to fail over. Under the Microsoft-managed policy, Azure fails over only after the grace period expires during a wide outage, so RTO is much longer
> - Active Geo-Replication gives more replicas and per-database control, but the application must handle the new endpoint
> - Both replicate **asynchronously**, so a forced failover can lose the last few seconds of committed transactions

### Open-Source Managed Databases

| Service | Engine | SLA | Flexible Server HA | Zone-Redundant |
|---------|--------|-----|-------------------|----------------|
| **Azure DB for PostgreSQL** (Flexible Server) | PostgreSQL 14–18 (older majors in paid extended support) | **99.9%** | ✅ | ✅ (99.99%) |
| **Azure DB for MySQL** (Flexible Server) | MySQL 8.0, 8.4 (5.7 in paid extended support) | **99.9%** | ✅ | ✅ (99.99%) |

> **Exam Caveats ⚠️:**
> - **Flexible Server** is the only deployment option for new PostgreSQL and MySQL servers. **Single Server is retired** (MySQL September 16, 2024; PostgreSQL March 28, 2025) — never recommend it
> - For distributed (sharded) PostgreSQL, use **elastic clusters** on Azure Database for PostgreSQL Flexible Server. **Azure Cosmos DB for PostgreSQL** is on a retirement path and isn't recommended for new projects

### 🔒 Protecting Relational Data — Encryption, Masking & Auditing

> 📋 **Study guide skill:** *Recommend a solution for data protection.* Protect the data itself (encryption, masking, tamper evidence) and record who touches it. Recovery from deletion or corruption (point-in-time restore, long-term retention, geo-restore) is covered in [03 — Backup and Recovery for Databases](/az-305-study-notes/03-business-continuity/#-backup-and-recovery-for-databases).

| Requirement | Feature | Notes |
|-------------|---------|-------|
| Encrypt data at rest | **Transparent Data Encryption (TDE)** | On by default for new databases, with a service-managed key |
| Control the encryption key yourself (rotate, revoke) | **TDE with a customer-managed key** in Key Vault or Managed HSM | The vault needs soft delete and purge protection. Revoking the key makes the database inaccessible |
| Hide sensitive columns even from DBAs and cloud operators | **Always Encrypted** (optionally with secure enclaves) | Data is encrypted in the client driver, and the keys never reach the database engine. Secure enclaves allow richer queries on encrypted columns |
| Show masked values to non-privileged users | **Dynamic Data Masking** | Masks query results only; the stored data doesn't change |
| Limit which rows each user sees | **Row-level security** | A predicate function filters rows per user or tenant |
| Prove the data hasn't been tampered with | **Ledger** tables | Cryptographic hashes, with digests kept in immutable Blob storage or Azure Confidential Ledger |
| Encrypt data in transit | **TLS** | TLS 1.2 or later. TLS 1.0 and 1.1 support ended on August 31, 2025 |
| Record who did what | **Auditing** to Log Analytics, Storage or Event Hubs | A server-level audit policy covers every database on the server |
| Detect threats and vulnerabilities | **Microsoft Defender for SQL** | Vulnerability assessment plus threat alerts (SQL injection, unusual access) |
| Stop password-based sign-ins | **Microsoft Entra-only authentication** | Managed identities and Entra users only; SQL logins are disabled |

> **Exam Caveats ⚠️:**
> - "DBAs must not see the plain-text values" → **Always Encrypted**, not TDE. TDE protects data files and backups; anyone who can query the database still sees plain text
> - "The company must hold the key and be able to revoke access" → **TDE with a customer-managed key**
> - **Dynamic Data Masking** encrypts nothing and isn't a security boundary. Users with enough permissions, or crafted queries, can still work out the values
> - "Show auditors cryptographic proof that no one altered the records" → **Ledger**

---

## 🌐 2.2 Design Non-Relational Data Storage (Cosmos DB)

### Cosmos DB — API Selection

```mermaid
graph TD
    Q{Migrating existing\napp or starting fresh?}
    Q -->|Existing MongoDB app| MON["🍃 MongoDB API\n(wire-protocol compatible)"]
    Q -->|Existing Cassandra app| CASS["📦 Cassandra API\n(CQL compatible)"]
    Q -->|Existing Table Storage app| TABLE["📋 Table API\n(key-value, Table Storage compat)"]
    Q -->|Graph data / relationships| GREM["🕸️ Gremlin API\n(Apache TinkerPop)"]
    Q -->|New app — document store| NOSQL["✅ NoSQL API (Core/SQL)\nNative, richest feature set\nSQL-like query syntax"]
    Q -->|PostgreSQL + distributed scale| PG["🐘 PostgreSQL Flexible Server\nelastic clusters (Citus)\nCosmos DB for PostgreSQL is\nnot for new projects"]
```

### Cosmos DB Consistency Levels — Visualised

```mermaid
graph LR
    S["🔒 Strong\n(Highest consistency\nHighest latency/cost)"]
    BS["📊 Bounded Staleness\n(Lag by K ops or T time)"]
    SE["👤 Session (Default)\n(Per-session consistency)"]
    CP["📋 Consistent Prefix\n(Ordered, no gaps)"]
    EV["⚡ Eventual\n(Lowest latency/cost\nNo order guarantee)"]

    S --> BS --> SE --> CP --> EV
```

| Level | Guarantee | Use Case | Cost and Multi-Region Notes |
|-------|-----------|---------|-----|
| **Strong** | Linearizable — always read latest | Financial transactions, inventory | ❌ Not with multi-region writes. Reads cost about **2× RU** |
| **Bounded Staleness** | Read within K versions or T interval | Multi-region apps needing near-consistency | Reads cost about **2× RU** |
| **Session** *(default)* | Consistent within a session | User profiles, shopping carts | Any configuration |
| **Consistent Prefix** | No out-of-order reads | Social media timelines | Any configuration |
| **Eventual** | No order guarantee | Like counts, view counters | Any configuration; lowest latency |

**Availability SLA by account configuration:**

| Configuration | Read Availability | Write Availability |
|---------------|------------------|-------------------|
| Single region | **99.99%** (higher with availability zones) | **99.99%** |
| Multiple regions, single write region | **99.999%** | **99.99%** |
| Multiple regions with **multi-region writes** | **99.999%** | **99.999%** |

> **Exam Caveats ⚠️:**
> - The availability SLA depends on the **account configuration**, not the consistency level. Any account with **two or more regions** gets **99.999% read** availability; **99.999% write** availability needs **multi-region writes**
> - Single-region Cosmos DB SLA is **99.99%**
> - **Session consistency** is the default — most apps don't need to change it
> - Strong consistency is **not available** with multi-region write configurations

### Cosmos DB Capacity Modes

| Mode | Billing | Scale | Best For |
|------|---------|-------|---------|
| **Provisioned Throughput** | Per RU/s provisioned | Manual or autoscale | Predictable production workloads |
| **Autoscale Provisioned** | Scales between min and max RU/s | Automatic | Variable workloads |
| **Serverless** | Per RU consumed | Automatic | Dev/test, spiky low-traffic apps |

**Request Unit (RU) rough reference:**

| Operation | Approximate RU Cost |
|-----------|-------------------|
| Read 1 KB item by point-read | 1 RU |
| Write 1 KB item | 5 RU |
| Query (depends on complexity) | Varies widely |
| Stored procedure execution | Varies |

> **Exam Caveat ⚠️:** A **cross-partition query** (no partition key filter) consumes significantly more RUs than a point-read. Partition key design directly impacts cost.

### Cosmos DB Partition Key Design

**Good partition keys:**

- ✅ High cardinality (many distinct values)
- ✅ Even distribution of reads and writes
- ✅ Used frequently in queries (enables point-reads)
- ✅ Examples: `/userId`, `/deviceId`, `/orderId`, `/sessionId`

**Bad partition keys:**

- ❌ Low cardinality: `/status` (Active/Inactive), `/country` (only 50 values)
- ❌ Monotonically increasing: `/timestamp` (all writes go to the same hot partition)
- ❌ Never queried: wastes the partition key benefit

---

## 🗃️ 2.3 Design Object / Blob Storage

### 💽 Storage Account Types & Performance Tiers

> 📋 **Study guide skill:** *Recommend a data storage solution to balance features, performance, and costs.* Pick the **account type** first, because it fixes the performance tier, the services available and the redundancy options. Then pick the access tier and redundancy.

| Account Type | Performance | Services | Redundancy | Choose It For |
|--------------|-------------|----------|------------|---------------|
| **Standard general-purpose v2** | Standard (HDD) | Blob (including ADLS Gen2), Files, Queues, Tables | LRS, ZRS, GRS, RA-GRS, GZRS, RA-GZRS | Almost everything. The default choice, and the only type with hot/cool/cold/archive tiers and geo-redundancy |
| **Premium block blobs** | SSD, low and consistent latency | Block and append blobs (including ADLS Gen2) | LRS, ZRS | High transaction rates, small objects, IoT, interactive analytics, AI/ML |
| **Premium file shares** | SSD | Azure Files (SMB **and** NFS) | LRS, ZRS | Databases, high-performance shares, NFS shares |
| **Premium page blobs** | SSD | Page blobs only | LRS | Unmanaged VM disks (legacy; use managed disks) |

> **Exam Caveats ⚠️:**
> - Premium account types have **no geo-redundancy** and **no access tiers**. To keep premium block blob data in another region, use **object replication**
> - You **can't convert** a Standard general-purpose v2 account to Premium. Create a new account and copy the data
> - The **archive tier** works only with **LRS, GRS and RA-GRS** — not with ZRS, GZRS or RA-GZRS
> - Reading from the secondary region without a failover needs **RA-GRS** or **RA-GZRS**

### Blob Storage — Access Tier Decision Flow

```mermaid
flowchart TD
    Q1{How frequently is\nthe data accessed?}
    Q1 -->|"Daily / very frequently"| HOT["🔥 Hot Tier\nLowest access cost\nHighest storage cost"]
    Q1 -->|"Occasionally (monthly)"| COOL["❄️ Cool Tier\nMin 30 days\nBalance of cost"]
    Q1 -->|"Rarely (quarterly)"| COLD["🧊 Cold Tier\nMin 90 days\nLower storage cost"]
    Q1 -->|"Almost never\n(compliance archive)"| ARCH["⬛ Archive Tier\nMin 180 days\nOffline — must rehydrate\nLowest storage cost"]
```

**Blob type selection:**

| Blob Type | Optimised For | Examples |
|-----------|--------------|---------|
| **Block Blob** | Large sequential files | Images, videos, documents, backups |
| **Append Blob** | Append-only writes | Log files, audit streams |
| **Page Blob** | Random read/write (512-byte pages) | Azure VM OS and data disks |

> **Exam Caveats ⚠️:**
> - **Archive blobs are OFFLINE** — you cannot read them without rehydrating first (hours to complete)
> - Early deletion fees apply if you delete a blob before minimum storage duration expires
> - **Lifecycle Management Policies** automate tier transitions and deletions — define rule conditions by `daysAfterModificationGreaterThan` or `daysAfterCreationGreaterThan`

### Azure Data Lake Storage Gen2 (ADLS Gen2)

| Feature | Blob Storage | ADLS Gen2 |
|---------|-------------|-----------|
| Hierarchical namespace | ❌ Flat | ✅ True directory structure |
| POSIX ACLs | ❌ | ✅ File and folder-level permissions |
| Hadoop-compatible | ❌ | ✅ (ABFS driver) |
| Analytics compatibility | Limited | ✅ Databricks, Synapse, HDInsight |
| Cost difference | Baseline | Same (just a feature toggle) |
| How to enable | — | Enable "Hierarchical namespace" when you create the account, or upgrade an existing account |

> **Exam Caveats ⚠️:**
> - ADLS Gen2 = Blob Storage with **Hierarchical Namespace** enabled — NOT a separate service
> - You can upgrade an existing account to Hierarchical Namespace, but the change is **one-way**: it **can't be disabled** afterwards
> - Some Blob features don't work with Hierarchical Namespace: **versioning**, **point-in-time restore**, **object replication** and **version-level immutability**. Check what the workload needs before enabling it
> - Use ADLS Gen2 for all **big data / analytics workloads** in Azure

### 📂 Azure Files vs Azure NetApp Files

> 📋 **Study guide skill:** *Recommend a solution for storing unstructured data.* Both are managed file shares. Azure Files covers general-purpose shares; Azure NetApp Files is for enterprise NAS workloads that need very high throughput and low latency.

| <span class="sr-only">Feature</span> | **Azure Files** | **Azure NetApp Files** |
|---|---|---|
| Protocols | SMB; NFS 4.1 on SSD (NFS on HDD is in preview) | NFS 3 and 4.1, SMB, dual-protocol |
| Performance options | **SSD** (premium) or **HDD** (standard) | Standard, Premium, Ultra, and **Flexible** (throughput set separately from capacity) |
| Billing | **Provisioned v2** (recommended: storage, IOPS and throughput set separately), provisioned v1, or pay-as-you-go (HDD only) | Provisioned **capacity pools** (minimum 1 TiB) |
| Max share / volume | 256 TiB | 100 TiB regular volume, up to 2 PiB large volume |
| Redundancy | LRS, ZRS; GRS and GZRS on HDD only | Cross-zone and cross-region **replication** that you configure |
| Hybrid caching | ✅ **Azure File Sync** caches shares on on-premises Windows Servers | ❌ |
| Typical workloads | Lift-and-shift file servers, home folders, app shares, Azure Virtual Desktop profiles | SAP HANA, Oracle, HPC, EDA, large Azure Virtual Desktop estates, latency-sensitive Linux NFS apps |

> **Exam Caveats ⚠️:**
> - "Replace a Windows file server and keep a local cache in branch offices" → **Azure Files + Azure File Sync**
> - "SAP HANA or Oracle on NFS with sub-millisecond latency" → **Azure NetApp Files**
> - Identity-based access to SMB shares on Azure Files uses on-premises **AD DS**, **Microsoft Entra Domain Services** or **Microsoft Entra Kerberos**. NFS shares have no identity-based access; secure them at the network level with private endpoints
> - Use the **provisioned v2** model for new Azure Files shares — pay-as-you-go is kept for existing HDD shares

### 🧱 Blob Data Protection & Durability

> 📋 **Study guide skill:** *Recommend a data solution for protection and durability.* **Redundancy** (LRS up to RA-GZRS) protects against hardware, zone and region failures. It doesn't protect against someone deleting or overwriting data, because every copy receives the change. Add data protection features for that.

| Threat | Feature | Notes |
|--------|---------|-------|
| Blob deleted or overwritten by mistake | **Blob soft delete** | Keeps deleted data for 1–365 days |
| Container deleted | **Container soft delete** | 1–365 days |
| Need earlier versions of a blob | **Blob versioning** | Each overwrite keeps the previous version. Not available with Hierarchical Namespace |
| Corruption or bulk deletion across many blobs | **Point-in-time restore** | Restores block blobs to an earlier time. Needs soft delete, versioning and change feed. Standard general-purpose v2 only, no Hierarchical Namespace |
| Storage account deleted | **Resource lock** (`CanNotDelete`) | Nobody, Owners included, can delete the account until the lock is removed |
| Regulatory retention (SEC 17a-4(f), FINRA, CFTC) | **Immutable storage**: time-based retention or legal hold | Data can be read but not changed or deleted. **Container-level** WORM works with Hierarchical Namespace; **version-level** WORM needs versioning and doesn't. **Lock** the policy for compliance |
| Copy block blobs to another account or region | **Object replication** | Asynchronous copy between containers. Needs versioning on both accounts and change feed on the source. Not available with Hierarchical Namespace |
| Separate, managed backup copy | **Azure Backup** for blobs (operational and vaulted) | See [03 — Backup and Recovery for Blobs and Azure Files](/az-305-study-notes/03-business-continuity/#-backup-and-recovery-for-blobs-and-azure-files) |
| Region outage | **GRS / GZRS** + customer-managed failover | The RA- variants also allow reads from the secondary |

> **Exam Caveats ⚠️:**
> - Microsoft's recommended baseline for blob data: **container soft delete + blob soft delete + versioning**, and a **CanNotDelete lock** on the account
> - Immutable storage is **incompatible with point-in-time restore**, so a design can't use both on the same account
> - A **locked** time-based retention policy can be extended but never shortened or deleted. A container with protected blobs can't be deleted until they expire
> - A **legal hold** has no end date; it stays until someone clears it. Use it when the retention period isn't known yet

### Storage Security Model

| Method | Scope | Granularity | Recommended? |
|--------|-------|------------|-------------|
| **Entra ID + RBAC** (Data roles) | Container, blob | Role-based | ✅ Best for Azure resources |
| **User Delegation SAS** | Container, blob | Fine-grained, time-limited | ✅ Best for external users |
| **Service SAS** | Service-level | Fine-grained, time-limited | ✅ Good for external |
| **Account SAS** | Entire account | Coarse | ⚠️ Use sparingly |
| **Storage Account Keys** | Entire account | Full access | ❌ Avoid — too much access |
| **Shared Access Policy** | Stored on server | Can revoke server-side | ✅ Use with Service SAS |

> **Exam Caveats ⚠️:**
> - **User Delegation SAS** is signed with Entra ID credentials (not account keys) — the most secure SAS type
> - Rotating a Storage Account Key **immediately invalidates** all SAS tokens signed with the old key
> - **Private Endpoint** for storage = traffic never leaves your VNet (preferred over Service Endpoints for on-prem access)
> - **Stored / Shared access policies** are NOT supported for the user delegation SAS or the account SAS.

---

## 🔄 2.4 Design Data Integration Solutions

### Integration Service Selection

```mermaid
graph TD
    Q{Primary need?}
    Q -->|"ETL / ELT pipelines\ndata movement / orchestration"| ADF["🔄 Azure Data Factory\nBest for: orchestration, copy data\nSupports SSIS lift-and-shift"]
    Q -->|"Large-scale Spark\ncomplex transformations + ML"| ADB["⚡ Azure Databricks\nApache Spark\nPython, Scala, SQL, R"]
    Q -->|"Unified warehouse + analytics\nsingle platform"| SYN["🏛️ Azure Synapse Analytics\nDedicated SQL Pool (DW)\nServerless SQL Pool\nSpark Pool + ADF built-in"]
    Q -->|"SaaS analytics on one lake\nwith Power BI built in"| FAB["🌊 Microsoft Fabric\nOneLake + mirroring\nWarehouse, Spark, Real-Time"]
    Q -->|"Real-time event\nstream processing"| ASA["📡 Azure Stream Analytics\nSQL-like query on streams\nLow-latency"]
    Q -->|"High-throughput\nevent ingestion"| EH["📥 Azure Event Hubs\nKafka-compatible\nRetention 1–90 days"]
```

### Azure Synapse Analytics — Pools Comparison

| Pool Type | Purpose | Billing | Max Scale |
|-----------|---------|---------|----------|
| **Dedicated SQL Pool** | Enterprise data warehouse, high-performance SQL | Per DWU provisioned | 30,000 DWUs |
| **Serverless SQL Pool** | Query ADLS Gen2 data without provisioning | Per TB scanned | Automatic |
| **Apache Spark Pool** | Big data processing, ML, ETL | Per vCore-hour while running | 200 nodes |

> **Exam Caveats ⚠️:**
> - **Serverless SQL Pool** is free to provision — you only pay for queries run (TB scanned)
> - **Dedicated SQL Pool** must be **paused when not in use** to stop billing (a common cost management question)
> - **Azure Synapse Link for Cosmos DB** isn't supported for new projects. For near real-time analytics on Cosmos DB or Azure SQL data without ETL, use **Microsoft Fabric mirroring** (next section)

### 🌊 Microsoft Fabric — OneLake & Mirroring

> 📋 **Study guide skill:** *Recommend a solution for data analysis.* **Microsoft Fabric** is Microsoft's SaaS analytics platform. Data engineering, data warehousing, real-time analytics, data science and Power BI all run on one capacity, over one logical data lake called **OneLake**.

| Feature | What It Does | Exam Use |
|---------|-------------|----------|
| **OneLake** | One data lake per tenant. Every Fabric item stores its tables in the open Delta Parquet format | "One copy of the data for every analytics engine" |
| **Shortcuts** | Point to data in ADLS Gen2, Amazon S3, Google Cloud Storage or another OneLake location without copying it | Analyse data where it already lives |
| **Mirroring** | Continuously replicates an operational database into OneLake as Delta tables, with no ETL pipeline | Near real-time analytics on Azure SQL Database, Cosmos DB (NoSQL API), Azure Database for PostgreSQL, SQL Server, Snowflake and more |
| **Fabric capacity (F SKU)** | One pool of compute shared by every Fabric workload | A single bill for ingestion, warehouse, Spark and BI |

**Which analytics service?**

| Requirement | Recommend |
|-------------|-----------|
| New end-to-end analytics platform with Power BI and minimal infrastructure to run | **Microsoft Fabric** |
| Near real-time analytics on Cosmos DB or Azure SQL operational data, without ETL | **Fabric mirroring** |
| Keep an existing Synapse dedicated SQL pool data warehouse running | **Azure Synapse Analytics** |
| Spark-heavy data engineering and ML on Delta Lake with Unity Catalog | **Azure Databricks** |
| Ad hoc queries over files in the lake, paid per TB scanned | **Synapse serverless SQL pool** |

> **Exam Caveats ⚠️:**
> - **Fabric mirroring** replaces **Synapse Link for Cosmos DB**. It needs **continuous backup** on the Cosmos DB account and doesn't consume the account's RUs
> - Mirroring's replication compute is free, and OneLake storage for mirrored data is free up to a limit set by the capacity size. Queries run on the Fabric capacity you pay for
> - Fabric is **SaaS**: Microsoft runs the infrastructure. Choose Synapse or Databricks when the scenario needs control over the underlying PaaS resources

### Azure Data Factory (ADF) — Key Components

| Component | Description |
|-----------|-------------|
| **Pipeline** | Workflow of one or more activities |
| **Activity** | A single step (Copy Data, Notebook, Stored Proc, etc.) |
| **Dataset** | Named reference to data in a linked service |
| **Linked Service** | Connection to data source (like a connection string) |
| **Integration Runtime** | Compute used to execute activities |
| **Trigger** | Schedules or events that start pipelines |

**Integration Runtime Types:**

| IR Type | Use For | Network |
|---------|--------|---------|
| **Azure IR** | Azure data stores and cloud services | Public or Managed VNet |
| **Self-hosted IR** | On-premises or other cloud (AWS, GCP) | Requires agent on your network |
| **Azure-SSIS IR** | Running SSIS packages in Azure | Azure or Managed VNet |

> **Exam Caveats ⚠️:**
> - To run **SSIS packages** in Azure, use ADF with **Azure-SSIS Integration Runtime**
> - Self-hosted IR requires installing an agent — design for **HA with multiple nodes**
> - ADF itself has **99.9% SLA**

---

## 🎯 Domain 2 — Exam Scenario Quick-Reference

| Scenario | Answer |
|----------|--------|
| Lift-and-shift on-prem SQL Server, use SQL Agent, CLR | **Azure SQL Managed Instance** |
| New cloud-native SQL app, standard T-SQL | **Azure SQL Database (vCore, General Purpose)** |
| Multiple DBs with variable workloads sharing resources | **Azure SQL Elastic Pool** |
| Need transparent failover after SQL DB regional outage | **Failover group** (same listener endpoint) |
| Database idle most of the day, compute cost must be minimal | **Azure SQL Database serverless** (General Purpose, auto-pause) |
| Database over 4 TB and growing fast | **Azure SQL Database Hyperscale** (up to 128 TB) |
| Reporting queries must not slow down the OLTP database | **Read scale-out** (Business Critical) or a **Hyperscale named replica** |
| DBAs must not see credit card numbers | **Always Encrypted** |
| Company must hold the TDE key and be able to revoke it | **TDE with a customer-managed key** in Key Vault |
| Prove to auditors that database records weren't altered | **Ledger** tables |
| Globally distributed app, sub-10ms latency, multi-region writes | **Cosmos DB** (multi-region write, Session or Eventual consistency) |
| Existing MongoDB app migrating to Azure | **Cosmos DB MongoDB API** |
| Store 200 TB of rarely accessed compliance archives | **Blob Storage Archive tier** |
| Blob data must stay unchanged for 7 years (SEC 17a-4) | **Immutable storage** with a locked time-based retention policy |
| Undo a bad batch job that overwrote thousands of blobs | **Blob point-in-time restore** |
| Very high transaction rates on small blobs, consistent low latency | **Premium block blob** storage account |
| SAP HANA or Oracle on NFS needing very low latency | **Azure NetApp Files** |
| Windows file server replacement with on-premises caching | **Azure Files + Azure File Sync** |
| Near real-time analytics on Cosmos DB data without ETL | **Microsoft Fabric mirroring** |
| Big data analytics on files stored in Azure Storage | **ADLS Gen2 + Azure Synapse Serverless SQL Pool** |
| Run existing SSIS packages in the cloud | **ADF with Azure-SSIS Integration Runtime** |
| Query data lake directly without provisioning a DW | **Synapse Serverless SQL Pool** |
| Real-time event stream analysis (IoT sensor data) | **Azure Stream Analytics** |
| High-throughput event ingestion (millions/sec) | **Azure Event Hubs** |
| Need 99.999% read **and write** availability for a database | **Cosmos DB with multi-region writes** |
| SQL workload cost reduction with existing Windows licence | **Azure Hybrid Benefit** (vCore model) |

---

[← 01 - Identity, Governance & Monitoring](/az-305-study-notes/01-identity-governance-monitoring/) | [03 - Business Continuity →](/az-305-study-notes/03-business-continuity/)

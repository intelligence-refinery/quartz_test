What dish is this service meant to be in the multi-course meal that is an AWS data infrastructure?

What qualities should this dish have?

## Dish Card

> A **fully managed, petabyte-scale cloud data warehouse.**

## Mise en Place

### High Performance

What design choices and actions enable this?

How should I change this

| **Element**                                                                                                                                                              | **What it is**                                                                                                                                                                                                                                                                                                                                                       | What it does                                                                                                                                                                                                                                                                                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| #### [Distribution](https://app.heptabase.com/2f96276f-651c-4809-a5de-133ce8146d91/card/e968e27f-086c-44b0-bce4-7e9d87cab50b#d291b443-6119-4aaa-9416-11fb438d14ee) style | Determine the physical mapping of data across these compute nodes.  <br>  <br>The core objective is **Data Co-location**: placing related rows on the same node so the cluster can perform joins and aggregations locally without moving data over the network                                                                                                       | Prevents data skew and unnecessary network movement to shuffle data across nodes  <br>  <br>Choosing the right distribution style of data across nodes ensures that related data is stored together, reducing data movement during query execution.                                                                         |
| #### [Sort Key](https://app.heptabase.com/2f96276f-651c-4809-a5de-133ce8146d91/card/e968e27f-086c-44b0-bce4-7e9d87cab50b#3ab7fec9-6ce2-4a55-9169-192cc639bafa)           | How data is organized on a single node<br><br>Proper use of `SORTKEY` enables **Zone Maps**, allowing the system to skip irrelevant data blocks,                                                                                                                                                                                                                     | Optimize query performance by organizing data on disk based on the order it is queried.<br><br>Reducing the amount of data that needs to be scanned                                                                                                                                                                         |
| RA3 nodes<br><br>+Redshift managed storage (RMS)                                                                                                                         | Unlike older node types where adding more storage required adding more compute nodes, RA3 uses **Redshift Managed Storage (RMS)**.<br><br>• **Caching Layer:** Data is cached on high-performance local SSDs within the node to provide fast access to "hot" data.<br><br>• **Backing Layer:** RMS automatically offloads less frequently accessed data to Amazon S3 | Separately scale storage and compute<br><br>Available for RA3 clusters. Redshift deploys compute nodes in multiple Availability Zones (active-active) to ensure high availability and support a **zero RPO** (Recovery Point Objective) and lower RTO.                                                                      |
| **DC2 Nodes**                                                                                                                                                            | Compute-optimized for smaller datasets that require low latency.                                                                                                                                                                                                                                                                                                     |                                                                                                                                                                                                                                                                                                                             |
| **Workload management (WLM)**                                                                                                                                            | Allows you to define queues with different priorities, accordingly allocates resources and concurrency across user workloads.                                                                                                                                                                                                                                        | By assigning higher priorities to critical queries or workloads, you ensure they receive faster processing and don't get delayed by less important tasks.                                                                                                                                                                   |
| #### **Advanced Query Accelerator**                                                                                                                                      | Uses hardware acceleration to speed up the "cooking" process for large-scale queries.                                                                                                                                                                                                                                                                                |                                                                                                                                                                                                                                                                                                                             |
| A**mazon Redshift Data API**                                                                                                                                             | Simplifies access to your Amazon Redshift data warehouse by removing the need to manage database drivers, connections, network configurations, data buffering, credentials, and more.                                                                                                                                                                                | The Data API also enables you to run analytical queries on Amazon Redshift’s native tables, external tables in your data lake via Amazon Redshift Spectrum, and also across Amazon Redshift clusters, which is known as data sharing. You can also perform federated queries with external data sources like Amazon Aurora. |

### Highly Scalable

==What design choices and actions enable this?==

| **Element**                   | **What it is**                            | **What it does** |
| ----------------------------- | ----------------------------------------- | ---------------- |
| Redshift Spectrum             | Queries data in S3  <br>NOT in S3 Glacier |                  |
| Integration with Glue Catalog |                                           |                  |
| Federated querying            |                                           |                  |
|                               |                                           |                  |

### Cost Effective

What design choices and actions enable this?

|   |   |   |
|---|---|---|
|**Element**|**What it is**|**What it does**|
|Pause and resume|||
|Reserved instance|||
|Redshift Serverless|Serverless mode, automatically provisions and scales compute per workload.|Ideal for workloads that are intermittent and short-lived|
|Data sharing|Read-only access to data across multiple Amazon Redshift clusters (including between provisioned and serverless clusters)<br><br>Read live data without manually moving or copying data.|This feature enables users to ensure consistent data availability across different teams and systems, without data loading/snapshot restoration processes.<br><br>Using data sharing with a serverless Redshift instance is cost-effective for testing environments|

### Resilient

What design choices and actions enable this?

| Element                        | Description                                                                            |     |
| ------------------------------ | -------------------------------------------------------------------------------------- | --- |
| **Automated Snapshots**        | Regularly backing up your progress to S3 so you can restore to any point in time.      |     |
| **Cross-Region Snapshot Copy** | Sending a copy of your recipe to another "kitchen" (AWS region) for disaster recovery. |     |

### Observable

What design choices and actions enable this?

|   |   |   |
|---|---|---|
|Element|What it is|What it does|
|System tables|||
|Redshift Metrics in [CloudWatch](https://app.heptabase.com/2f96276f-651c-4809-a5de-133ce8146d91/card/df7adfbd-5b44-4dfb-b43c-720dba868c76) Console|To track performance indicators such as query latency, CPU usage, and disk space.|Set CloudWatch Alarms for Key Metrics: Set up alarms (via SNS) to get notified when specific metrics reach critical levels. (`aws cloudwatch put-metric-alarm`)<br><br>- `ReadLatency`: Tracks how long queries take to read data from disk.<br>    <br><br>- `WriteLatency`: Monitors how long queries take to write data to disk|
|**Redshift Advisor**|Based on your cluster's usage patterns, provides recommendations for optimizing queries.|Ex. table design changes, query performance improvements, sort keys, distribution styles, and resource allocation adjustments.|
|`EXPLAIN`|To analyze execution plans|Showing<br><br>- SCAN: Determines if the table scan is sequential or optimized.<br>    <br><br>- JOIN TYPE: Helps identify inefficient join operations.<br>    <br><br>- SORT or HASH Operations: Indicates performance bottlenecks.|
|Amazon Redshift audit logging|Needs to be enabled to save logs in S3|Types:<br><br>- **Connection** logs: capture information about who accessed the Redshift database, including the user ID and IP address of the connection.<br>    <br><br>- **User activity** logs: record the SQL queries and modifications performed by users. This includes any SELECT, INSERT, UPDATE, and DELETE operations.<br>    <br><br>- **Table-level** audit logs: track changes to specific tables within the Redshift database, including any insertions, updates, or deletions that occurred on the datasets.|
|Redshift Console Query Monitoring|Visualization of running and queued queries.||

### Secure Data Governance

What design choices and actions enable this?

|   |   |   |
|---|---|---|
||What it is|What it does|
|IAM permissions|||
|Role-based access control|||
|Dynamic data masking|||
|VPC routing|||
|Lake Formation||Unified governance for Redshift + S3 datasets.|

## Appendices

### Redshift commands

> `VACUUM` and `ANALYZE` are mostly run automatically by Redshift in the background.

|   |   |
|---|---|
|Command|What it does|
|`COPY`|Load large volume of data in parallel directly from Amazon S3 into the compute nodes  <br>  <br>Never use individual `INSERT` statements for large volumes; `COPY` is significantly faster and more efficient|
|`INSERT`||
|`UNLOAD`|Transfers the results of a leader-node query to S3  <br>  <br>It allows you to export query results in parallel, often used to move processed data back into a data lake|
|`VACUUM`|A family of commands that reclaim disk space from deleted or updated rows, rebuilding indexes, and reorganizing tables.<br><br>**`VACUUM FULL`** – Reclaims disk space, rebuilds indexes, and re-sorts all rows in the table. This is the default `VACUUM` operation in Redshift.<br><br>**`VACUUM DELETE ONLY`** – Only reclaims disk space occupied by deleted rows without re-sorting data. This is faster than `VACUUM FULL` but does not optimize query performance. Amazon Redshift automatically performs **`VACUUM DELETE ONLY`** operations in the background to reclaim space from deleted rows.<br><br>**`VACUUM REINDEX`** – Analyzes the distribution of values in interleaved sort key columns and performs a full VACUUM operation, including re-sorting. Used when interleaved sort keys are skewed.<br><br>**`VACUUM SORT ONLY`** – This command performs a sort-only operation on the table without reclaiming disk space. It is useful when rows are unsorted, but space is not an issue.|
|`ANALYZE`|Updates the metadata (statistics) used by the query optimizer|
|`EXPLAIN`|Displays the execution plan for a query|
|`ALTER TABLE`|Supports adding, renaming, dropping, or changing the data type of columns|

### **Distribution style**

|   |   |   |
|---|---|---|
|Style|Description|Use Case|
|KEY|Distributes rows based on a column’s values to optimize joins|Used when joining large tables on a common key such as `customer_id`. This ensures that data is evenly distributed across nodes based on the specified key.|
|EVEN|Data is spread evenly across all nodes|This is the default distribution style for large tables to ensure an even spread of data and better query performance. It’s useful when there is no clear column for co-locating related data.|
|ALL|Copies entire table to all nodes|For small "dimension" or lookup tables, always choose **DISTSTYLE ALL**. This eliminates data movement when joining with large "fact" tables.|
|AUTO|Redshift chooses the style for a table based on table size||

### **Sort keys**

|   |   |   |
|---|---|---|
||Use case|Notes|
|Single|Ideal for queries that filter on one specific column, like `order_date`.||
|Compound|Useful when queries filter on multiple columns in a consistent order. Best for queries with range filters.||
|Interleaved|Best for queries that filter across multiple columns with different patterns.|`VACUUM REINDEX` Removes and rebuilds **interleaved** sort keys in Redshift tables to improve query performance and ensure consistent data distribution.|

### System tables and views

|   |   |   |   |
|---|---|---|---|
|Type||Description|Example|
|SVL|Views|Details about queries on main clusters.|Use `SVL_QLOG` and `SVL_QUERY_REPORT` to track query performance metrics and identify trends over time|
|SVV|views|Contain information about database objects with references to transient STV tables.|Use the `SVV_QUERY_QUEUE_STATE` view which shows the status of active queries and the queues they are in. This view can help you track metrics like how long queries are waiting in the queue and whether any queries are bottlenecked.|
|STL|Views|System views generated from logs that have been persisted to disk to provide a history of the system.|- `STL_ALERT_EVENT_LOG`: logs query optimizer alerts for potential performance issues.<br>    <br><br>- `STL_QUERY_METRICS`: tracks query and step-level performance metrics<br>    <br><br>- `STL_PLAN_INFO`: shows execution plan details like join types and scan methods.<br>    <br><br>- `STL_USAGE_CONTROL`: logs actions related to WLM and usage control enforcement|
|STV|Tables|virtual system tables that contain snapshots of the current system data. They are based on transient in-memory data and are not persisted to disk-based logs or regular tables||
|SYS|Views|query and workload usage for provisioned clusters and serverless workgroups.||
|SVCS|Views|provide details about queries on both the main and concurrency scaling clusters.||
||||`COPY`: Use system tables like STL_LOAD_ERRORS and SVL_QUERY_REPORT to troubleshoot load issues.|
||||`UNLOAD`: Use SVL_UNLOAD_LOG to track UNLOAD operations and optimize queries|

## Scratch Pad

---

✅ Searched through study guide for references

✅ Situated in design landscape: 🏭 4. Transformation & Processing District — “Refineries & Factories”

---

- References in TutorialsDojo Study Guide - DEA-C01
    
    - TutorialsDojo Study Guide - DE... → Loading Data from Amazon S3 to Amazon Redshift using the COPY Command
        
    
    - TutorialsDojo Study Guide - DE... → Unloading Data from Amazon Redshift to Amazon S3 using the UNLOAD Command
        
    
    - TutorialsDojo Study Guide - DE... → Amazon Redshift: Best Practices for Data Modeling
        
    
    - TutorialsDojo Study Guide - DE... → Partitioning Strategies in Amazon Redshift
        
    
    - TutorialsDojo Study Guide - DE... → H3 Geospatial Indexing in Amazon Redshift
        
    
    - TutorialsDojo Study Guide - DE... → Compression Techniques for Data Optimization and Cost Reduction
        
    
    - TutorialsDojo Study Guide - DE... → Analyzing Query Execution Plans and Performance Metrics
        
    
    - TutorialsDojo Study Guide - DE... → Optimizing Stored Procedures for Data Transformation
        
    
    - TutorialsDojo Study Guide - DE... → Using AWS CloudWatch and Redshift Advisor
        
    
    - TutorialsDojo Study Guide - DE... → Implementing Continuous Improvement Strategies
        
    
    - TutorialsDojo Study Guide - DE... → STL_ALERT_EVENT_LOG
        
    
    - TutorialsDojo Study Guide - DE... → STL_QUERY_METRICS
        
    
    - TutorialsDojo Study Guide - DE... → STL_PLAN_INFO
        
    
    - TutorialsDojo Study Guide - DE... → STL_USAGE_CONTROL
        
    
    - TutorialsDojo Study Guide - DE... → Using Amazon Redshift Audit Logs for Data Lineage
        

- [https://tutorialsdojo.com/amazon-redshift/](https://tutorialsdojo.com/amazon-redshift/)
    
    - Amazon Redshift Cheat Sheet → Cluster Snapshots
        
    
    - Amazon Redshift Cheat Sheet → Amazon Redshift Security
        

---

- ### Niche in the AWS Ecosystem
    
    |**Position**|**Role**|**Contrast**|
    |---|---|---|
    |**Cloud-native data warehouse**|Performs analytical queries across massive datasets using columnar storage.|Unlike **RDS**, which supports transactional (OLTP) workloads, Redshift is optimized for analytical (OLAP) queries.|
    |**Lakehouse analytics bridge**|Combines data in Redshift tables with external S3 data via Spectrum.|Unlike **Athena**, Redshift uses preloaded data for faster, cost-predictable queries.|
    |**Massively parallel query engine**|Distributes queries across compute nodes for high throughput.|Unlike **EMR Spark**, Redshift abstracts cluster management and query optimization.|
    |**Integration hub**|Works seamlessly with Glue Data Catalog, QuickSight, and Lake Formation.|Provides unified access across the analytical stack.|
    

- ### Use Cases
    
    |**Scenario**|**Description**|
    |---|---|
    |**Enterprise data warehouse**|Centralize data from multiple sources for analytics and BI.|
    |**Data lake data profiling and analytics with Spectrum**|Query S3 data directly using SQL without ingest.|
    |**Data mart aggregation**|Transform and aggregate data from Glue/S3 into curated marts.|
    |**Real-time dashboarding**|Combine with QuickSight or BI tools for live analytics.|
    |**Machine learning inference**|Use Redshift ML for in-database model scoring.|
    |**Disaster recovery setup**|Cross-region snapshots + automated restore scripts.|
    

- ### How It Works
    
    |**Component**|**Purpose**|
    |---|---|
    |**Cluster**|Collection of nodes managed by a **Leader Node** (query coordination) and **Compute Nodes** (data processing and storage).|
    |**Leader Node**|Parses and optimizes SQL queries, distributes tasks to compute nodes, aggregates results.|
    |**Compute Nodes**|Execute query fragments and store data in columnar format.|
    |**Slices**|Subdivisions of compute nodes that parallelize query processing.|
    |**Sort Keys**|Optimize query performance by storing data in sorted order. _Compound_ vs _interleaved_|
    |**Spectrum**|Queries data directly in S3 without loading into Redshift tables.  <br>Cannot access data in S3 Glacier tiers.|
    |||
    |||
    |Amazon Redshift Result Caching|leverages result caching to store the output of queries that have already been executed. If the underlying data hasn't changed, Redshift can reuse the cached results instead of re-running the query, drastically improving query performance for repeated requests and reducing the load on the database.|
    

## Design Analysis

### Functional Fit

|**Capability**|**This Enables**|
|---|---|
|Materialized views and result caching|Optimized repeated analytics queries.|
|Redshift ML integration|Directly train and deploy models using SQL syntax, which uses SageMaker behind the schenes|
|`SUPER` column data type|A data type in Amazon Redshift allows you to store **semi-structured** data like JSON, Parquet, or Avro in a single column.|
|Amazon Redshift [Streaming](https://app.heptabase.com/2f96276f-651c-4809-a5de-133ce8146d91/card/89aa8597-dc65-4ed3-a24b-6f2195046779) Ingestion|allows users to ingest streaming data into their data warehouse for real-time analytics from multiple Kinesis Data Streams or MSK topics. You can perform analytics using SQL and easily create and manage ELT pipelines. It also lets you process large volumes of streaming data with low latency and high throughput to derive insights in seconds.|
|PartiQL|An open-source query language by Amazon that allows SQL-like queries on structured, semi-structured, and nested data. It works across multiple AWS services like DynamoDB, QLDB, and Redshift, simplifying data querying without needing to transform data formats.|
|H3 Geospatial Indexing|A hierarchical geospatial indexing system that enables efficient location-based queries  <br>  <br>Grid System: H3 indexing converts latitude and longitude into a grid system, where each location is assigned a unique index. This allows for faster and more efficient spatial queries by organizing the data into manageable grid cells, which can significantly improve query performance compared to traditional methods.<br><br>Supports Geospatial Functions: H3 indexing integrates with geospatial functions like ST_DISTANCE, allowing users to perform advanced spatial queries, such as filtering nearby locations. This is useful for applications that need to analyze proximity, calculate distances, or find spatial relationships between geographical points.|
|Redshift Cross-Database Query|provide the ability to query across databases in a Redshift cluster, regardless of which database you are connected to.|

- ### Efficient Elasticity
    
    |**Capability**|**This Enables**|
    |---|---|
    |Concurrency Scaling and AQUA (Advanced Query Accelerator)|Handles query bursts elastically without manual scaling.  <br>  <br>Concurrency Scaling automatically adds additional cluster capacity to handle spikes in query load. When demand for queries increases beyond the capacity of the existing resources, Redshift can temporarily add concurrency scaling clusters to help distribute the load, ensuring high performance even during peak times.|
    |Pause and resume clusters|Cost optimization for non-continuous workloads.|
    |Spectrum querying|Reduces storage costs by offloading infrequently queried data.|
    |Federated queries in PostgreSQL databases|Query data stored in [Aurora PostgreSQL](https://app.capacities.io/15f72dc4-b549-4a0a-905c-0f5d187d8861/455378f4-6959-4479-bdac-b7aa25d34a44) and [RDS](https://app.capacities.io/15f72dc4-b549-4a0a-905c-0f5d187d8861/0f43a979-0c85-41dc-b25b-57807a38e524) PostgreSQL databases, S3|
    

### Fault Tolerance

Currently, Redshift only supports single-AZ deployment.

> 🔥 Disaster Recovery: Enable **automated snapshots** and configure **cross-region snapshot copy** for recovery from regional failures. For mission-critical clusters, maintain a **warm standby cluster** or automate **on-demand cluster restoration** via snapshots and CloudFormation.

|**Capability**|**This Enables**|
|---|---|
|**Automated backups and snapshots**|Restores clusters to any point in time. Snapshots stored in S3 (can be cross-region).|
|**Cluster replication (cross-region)**|Disaster recovery and business continuity; restore to new region during regional outage.|
|**Leader/Compute node separation**|Query planner isolation prevents full-cluster failure from single node loss.|
|**Data replication within cluster**|Blocks stored redundantly within nodes for high durability.|
|**RA3 managed storage on S3**|Protects against disk failure; automatic rehydration of lost data.|
|**Elastic resize / node replacement**|Allows resizing or recovery without data loss.|

### Built-in Observability

|**Capability**|**This Enables**|
|---|---|
|Audit logging|- Needs to be enabled to save logs in S3<br>    <br><br>- Types:<br>    <br>    - **Connection** logs: capture information about who accessed the Redshift database, including the user ID and IP address of the connection.<br>        <br>    <br>    - **User activity** logs: record the SQL queries and modifications performed by users. This includes any SELECT, INSERT, UPDATE, and DELETE operations.<br>        <br>    <br>    - **Table-level** audit logs: track changes to specific tables within the Redshift database, including any insertions, updates, or deletions that occurred on the datasets.|
|CloudWatch metrics|Real-time monitoring of workload health (CPU, query latency, disk usage)|
|Integration with CloudTrail|Logs user and API activity for governance.|
|System tables|Fine-grained query and performance diagnostics. (STL, SVL, SVV views)|
|Performance Insights|Historical query performance analysis and bottleneck detection.|
|Show table-level Data Lineage||

### Least-Permissions Governance

|**Capability**|**This Enables**|
|---|---|
|IAM-based access control for API actions|Restrict cluster, snapshot, and Spectrum operations.|
|Redshift security groups|Secure access to Redshift clusters using VPC security groups.|
|Redshift RBAC (role-based access control)|Fine-grained schema, table, and column-level permissions.|
|KMS encryption (at rest) and SSL (in transit)|Enforces compliance-grade data protection.|
|VPC isolation and private endpoints|Protects data plane from public internet exposure.  <br>  <br>VPC routing for Redshift cluster: Routes Redshift traffic through your VPC for enhanced control and security, instead of over the internet.|
|Amazon Redshift dynamic data masking (DDM)|An Amazon Redshift feature that allows masking of sensitive data in real-time during query execution without altering the original data.|

## When Not to Use

|**Limitation**|**Impact / Alternative**|
|---|---|
|Not designed for frequent, small transactions|Use **RDS** or **Aurora** for OLTP workloads.|
|Requires cluster warm-up for steady performance|Use **Athena** for on-demand ad-hoc querying.|
|Still limited semi-structured JSON performance|Use **Athena** or **OpenSearch** for heavy JSON search.|
|Not fully serverless in classic mode|Choose **Redshift Serverless** for sporadic workloads.|

## Pricing Model

You pay a per-second billing rate based on the type and number of nodes in your cluster.

You pay for the number of bytes scanned by RedShift Spectrum

You can reserve instances by committing to using Redshift for a 1 or 3-year term and save costs.

## Performance Optimization

### Stored procedure optimization

- Use temporary tables
    

- Minimize cursor usage
    
    - Use set-based operations instead to process data in bulk
        

- Use parameters (input arguments)
    

- Use `EXCEPT` blocks for error handling
    
    - `WHEN OTHERS`
        
    
    - `RAISE NOTICE`
        
    
    - `ROLLBACK`
        

### File compression

Compression helps reduce the amount of storage required for your data and can improve query performance by minimizing the amount of data that needs to be read from disk.

|   |   |   |
|---|---|---|
|Format|Suited for||
|AZ64|Numeric and date/time columns||
|ZSTD|Mixed data types|high compression efficiency with fast decompression, balancing both speed and storage savings.  <br>  <br>Also supported in Athena|
|LZO|strings with low cardinality, like status codes, categories or repetitive values|Suited for logs, where strings may repeat often or have low cardinality|
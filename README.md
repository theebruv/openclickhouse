# ClickHouse Local Development Setup

A complete local ClickHouse setup with Docker Compose, including production-ready configurations, monitoring (Prometheus & Grafana), and sample data. **Built with Bun + TypeScript for an intuitive developer experience.**

> 💡 **New to this setup?**
>
> - [QUICKSTART.md](QUICKSTART.md) - Quick reference guide
> - [CREDENTIALS.md](CREDENTIALS.md) - All access credentials in one place
> - **Web UI**: http://localhost:8123/play (login: admin/clickhouse123)

## 📋 What's Included

- **ClickHouse Server**: Latest version with optimized configurations
- **Prometheus**: Metrics collection and alerting
- **Grafana**: Visualization dashboards
- **Sample Database**: Pre-loaded with test data
- **Production Configs**: Async inserts, merge settings, and tuned parameters

## 🚀 Quick Start

### Prerequisites

- **Bun** installed ([https://bun.sh](https://bun.sh))
- **Docker Desktop** installed and running
- At least 4GB of available RAM
- Ports 8123, 9000, 9090, and 3000 available

### Initial Setup

```bash
# Install dependencies
bun install

# Run automated setup (recommended for first time)
bun run setup

# Or start services manually
bun start
```

### Verify Installation

```bash
# Run test queries
bun run test

# Open interactive shell
bun run shell

# Open Web UI in browser
open http://localhost:8123/play
# Login: admin / clickhouse123
```

> 🎯 **Pro Tip**: The Web UI (http://localhost:8123/play) is the easiest way to get started!

# Check health

bun run health

````

## 🔌 Access Points

### Web Interfaces

| Service                | URL                           | Credentials           | Description |
| ---------------------- | ----------------------------- | --------------------- | ----------- |
| **ClickHouse Web UI**  | http://localhost:8123/play    | admin / clickhouse123 | Interactive SQL query interface |
| **ClickHouse HTTP API**| http://localhost:8123         | admin / clickhouse123 | REST API for queries and inserts |
| **Grafana Dashboard**  | http://localhost:3000         | admin / admin         | Visualization and monitoring |
| **Prometheus**         | http://localhost:9090         | -                     | Metrics and alerting |
| **ClickHouse Metrics** | http://localhost:9363/metrics | -                     | Prometheus metrics endpoint |

### Direct Connections

| Protocol              | Host/Port     | Credentials           | Usage |
| --------------------- | ------------- | --------------------- | ----- |
| **Native Protocol**   | localhost:9000| admin / clickhouse123 | Use with `clickhouse-client` or drivers |
| **HTTP Protocol**     | localhost:8123| admin / clickhouse123 | REST API, curl, or HTTP clients |

> 💡 **Quick Access**: The ClickHouse Web UI at http://localhost:8123/play is the easiest way to start running queries!

## � Authentication & Security

### Default Credentials

All credentials are set for **local development only**. Change these for production!

**ClickHouse:**
- Username: `admin`
- Password: `clickhouse123`
- Used for: HTTP API, Web UI, Native protocol, CLI

**Grafana:**
- Username: `admin`
- Password: `admin`
- Note: You'll be prompted to change this on first login (optional)

**Prometheus:**
- No authentication required (metrics endpoint)

### Changing Passwords

**ClickHouse:**
Edit [docker-compose.yml](docker-compose.yml):
```yaml
environment:
  CLICKHOUSE_USER: your_username
  CLICKHOUSE_PASSWORD: your_secure_password
````

**Grafana:**
Edit [docker-compose.yml](docker-compose.yml):

```yaml
environment:
    - GF_SECURITY_ADMIN_USER=your_username
    - GF_SECURITY_ADMIN_PASSWORD=your_secure_password
```

Then restart: `docker-compose down && docker-compose up -d`

## �📊 Using ClickHouse

### Connect with the CLI

```bash
# Interactive shell
bun run shell

# Run a single query
bun run query "SELECT * FROM test_db.events LIMIT 5"

# Run test queries
bun run test
```

### Direct Docker Access (Alternative)

```bash
# Interactive client
docker exec -it clickhouse-server clickhouse-client --user admin --password clickhouse123
```

### Web UI (Recommended for Beginners)

The easiest way to interact with ClickHouse:

1. Open **http://localhost:8123/play** in your browser
2. Login with:
    - **Username**: `admin`
    - **Password**: `clickhouse123`
3. Start running SQL queries!

**Try these queries:**

```sql
-- See all your data
SELECT * FROM test_db.events;

-- Analyze events by type
SELECT event_type, count() as total, avg(value) as avg_value
FROM test_db.events
GROUP BY event_type;

-- Time-based analysis
SELECT
    toStartOfHour(event_time) as hour,
    count() as events
FROM test_db.events
GROUP BY hour;
```

### HTTP API (curl)

```bash
# Simple query
curl -u admin:clickhouse123 'http://localhost:8123/?query=SELECT+version()'

# Query with formatting
curl -u admin:clickhouse123 'http://localhost:8123/?query=SELECT+*+FROM+test_db.events+LIMIT+5+FORMAT+Pretty'

# Insert data
curl -u admin:clickhouse123 'http://localhost:8123/' --data-binary "INSERT INTO test_db.events VALUES ('evt_007', 'user_999', 'signup', '2025-01-15 11:00:00', 5.0, '{\"source\": \"api\"}')"
```

### TypeScript/Bun Example

```bash
# Install the ClickHouse client
bun add @clickhouse/client
```

```typescript
import { createClient } from "@clickhouse/client";

// Create client
const client = createClient({
	host: "http://localhost:8123",
	username: "admin",
	password: "clickhouse123",
});

// Query data
const resultSet = await client.query({
	query: "SELECT * FROM test_db.events LIMIT 5",
	format: "JSONEachRow",
});

const data = await resultSet.json();
console.log(data);

// Insert data
await client.insert({
	table: "test_db.events",
	values: [
		{
			event_id: "evt_008",
			user_id: "user_888",
			event_type: "click",
			event_time: "2025-01-15 12:00:00",
			value: 3.5,
			metadata: "{}",
		},
	],
	format: "JSONEachRow",
});

console.log("✓ Data inserted successfully");
```

### Python Example

```python
# Install: pip install clickhouse-connect
import clickhouse_connect

# Create client
client = clickhouse_connect.get_client(
    host='localhost',
    port=8123,
    username='admin',
    password='clickhouse123'
)

# Query data
result = client.query('SELECT * FROM test_db.events LIMIT 5')
print(result.result_rows)

# Insert data
client.insert('test_db.events',
    [['evt_009', 'user_777', 'purchase', '2025-01-15 13:00:00', 99.99, '{}']],
    column_names=['event_id', 'user_id', 'event_type', 'event_time', 'value', 'metadata']
)
```

## 📈 Monitoring

### Prometheus Metrics

- **URL**: http://localhost:9090
- **Targets**: Check ClickHouse scraping status at `/targets`
- **Alerts**: View configured alerts at `/alerts`

Key metrics to monitor:

- `ClickHouseMetrics_Query` - Active queries
- `ClickHouseMetrics_MemoryTracking` - Memory usage
- `ClickHouseProfileEvents_Query` - Query count
- `ClickHouseAsyncMetrics_Uptime` - Server uptime

### Grafana Dashboards

1. Open http://localhost:3000
2. Login with `admin` / `admin`
3. Import ClickHouse community dashboard:
    - Go to Dashboards → Import
    - Enter dashboard ID: **14192**
    - Select Prometheus as data source

Popular dashboard IDs:

- **14192** - ClickHouse Cluster Analysis
- **13500** - ClickHouse Monitoring
- **882** - ClickHouse System Metrics

## 🗄️ Sample Database

The setup includes a pre-configured database with sample data:

### Tables

1. **test_db.events** - Event tracking table
    - Columns: event_id, user_id, event_type, event_time, value, metadata
    - Engine: MergeTree with partitioning by month

2. **test_db.events_by_type_mv** - Materialized view
    - Aggregated event statistics by type and date

3. **test_db.metrics** - Time-series metrics table
    - TTL: 90 days retention

### Sample Queries

Located in `/queries/sample-queries.sql`:

- Basic aggregations
- Time-based analysis
- User activity reports
- Performance statistics
- System metrics

## ⚙️ Configuration Files

### ClickHouse Configs (`/config/clickhouse/`)

- **async_insert.xml** - Asynchronous insert settings for better write performance
- **merge_settings.xml** - MergeTree optimization parameters
- **prometheus.xml** - Metrics export configuration
- **users.xml** - User profiles and quotas

### Production Settings

Available Commands

All commands use Bun for a consistent TypeScript-based experience:

```bash
# Setup & Management
bun run setup         # Initial setup with health checks
bun start            # Start all services
bun run stop         # Stop all services
bun run restart      # Restart all services
bun run status       # Show service status

# Querying
bun run shell        # Open interactive ClickHouse shell
bun run query "SQL"  # Run a single query
bun run test         # Run test queries

# Monitoring
bun run health       # Health check all services
bun run metrics      # Show current ClickHouse metrics
bun run logs         # Show all logs
bun run logs -- -s clickhouse  # Show specific service logs

# Maintenance
bun run backup       # Create CSV backup
bun run clean        # Stop and remove all data (⚠️ destructive)

# Help
bun run help         # Show all commands
```

### Advanced Usage

````bash
# View resource usage
docker stats

# Direct query execution (alternative)
docker exec clickhouse-server clickhouse-client --user admin --password clickhouse123 --query "SELECT 1"

# Import CSV data
cat data.csv | docker exec -i clickhouse-server clickhouse-client --user admin --password clickhouse123 --query "INSERT INTO test_db.events FORMAT CSV

```bash
# Follow ClickHouse logs
docker-compose logs -f clickhouse

# Check for errors
docker-compose logs clickhouse | grep -i error

# View query log
docker exec -it clickhouse-server clickhouse-client --query "SELECT * FROM system.query_log ORDER BY event_time DESC LIMIT 10"
````

## 🔧 Troubleshooting

### Port Already in Use

````bash
# FiDocker Not Running

```bash
# The CLI will check automatically, but you can verify:
docker info

# If not running, start Docker Desktop
````

### Port Already in Use

```bash
# Find process using port
lsof -i :8123

# Or change ports in docker-compose.yml
ports:
  - "8124:8123"  # Map to different host port
```

### Container Won't Start

```bash
# Check logs
bun run logs

# Or specific service
bun run logs -- -s clickhouse

# Verify system requirements
docker info

# Clean and restart
bun run clean
bun run setup
```

### Services Not Healthy

````bash
# Check health status
bun run health
**TypeScript/JavaScript**:
```bash
bun add @clickhouse/client
````

```typescript
import { createClient } from "@clickhouse/client";

const client = createClient({
	host: "http://localhost:8123",
	username: "admin",
	password: "clickhouse123",
});

const resultSet = await client.query({
	query: "SELECT * FROM test_db.events LIMIT 5",
});

const data = await resultSet.json();
console.log(data);
```

**Other Languages**:

- **Python**: Install `clickhouse-connect` or `clickhouse-driver`
- **Go**: Use `github.com/ClickHouse/clickhouse-go`
- \*\*Java

# View detailed logs

bun run logs

````

### Performance Issues

```bash
# Check resource usage
docker stats

# Monitor queries
bun run mory
````

## 📚 Next Steps

### Connect Your Application

1. **Python**: Install `clickhouse-connect` or `clickhouse-driver`
2. **Node.js**: Use `@clickhouse/client` package
3. **Go**: Use `github.com/ClickHouse/clickhouse-go`
4. **JDBC**: Use ClickHouse JDBC driver

### Load Your Own Data

```sql
-- From CSV file
INSERT INTO your_table
FROM INFILE 'data.csv'
FORMAT CSV;

-- From S3
INSERT INTO your_table
SELECT * FROM s3(
    'https://your-bucket.s3.amazonaws.com/data.csv',
    'CSV'
);

-- From URL
INSERT INTO your_table
SELECT * FROM url(
    'https://example.com/data.json',
    'JSONEachRow'
);
```

### Scale to Production

For production deployments:

- Review the [Tinybird blog post](https://www.tinybird.co/blog/step-by-step-self-host-clickhouse)
- Set up replication with ClickHouse Keeper
- Configure proper authentication and SSL
- Implement regular backups to S3
- Set up alerting via Alertmanager
- Consider managed solutions for reduced operational overhead

## 📖 Resources

- [ClickHouse Official Docs](https://clickhouse.com/docs)
- [ClickHouse SQL Reference](https://clickhouse.com/docs/en/sql-reference)
- [Tinybird ClickHouse Course](https://www.tinybird.co/clickhouse-course)
- [Community Slack](https://clickhouse.com/slack)

## � Quick Links

### Your Local Setup

- 🎯 **Web UI**: http://localhost:8123/play (admin/clickhouse123)
- 🔌 **HTTP API**: http://localhost:8123 (admin/clickhouse123)
- 📊 **Grafana**: http://localhost:3000 (admin/admin)
- 📈 **Prometheus**: http://localhost:9090
- 📉 **Metrics**: http://localhost:9363/metrics

### Documentation

- 📘 [README.md](README.md) - Full documentation
- ⚡ [QUICKSTART.md](QUICKSTART.md) - Quick reference
- 🔑 [CREDENTIALS.md](CREDENTIALS.md) - All access credentials
- 📝 [Sample Queries](queries/sample-queries.sql) - Example SQL queries

### Commands

```bash
bun run help      # See all commands
bun run status    # Check service status
bun run shell     # Interactive SQL shell
bun run test      # Run test queries
```

## 📄 License

This setup is provided as-is for development and learning purposes.

---

**Note**: This is a development setup. For production use, review security settings, enable SSL/TLS, implement proper authentication, and consider managed solutions.

💡 **Getting Started**: Run `bun run setup` then visit http://localhost:8123/play

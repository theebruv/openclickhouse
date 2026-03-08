# Quick Reference Guide

## 🚀 Getting Started

```bash
# 1. Install dependencies
bun install

# 2. Run automated setup
bun run setup

# 3. Access ClickHouse!
# Option A: Web UI (easiest)
open http://localhost:8123/play
# Login: admin / clickhouse123

# Option B: Command line
bun run shell
```

## 📝 Most Common Commands

```bash
bun start              # Start all services
bun run shell          # Open ClickHouse shell
bun run test           # Run test queries
bun run status         # Check service status
bun run logs           # View logs
bun run stop           # Stop services
```

## 🔍 Query Examples

### Via Web UI (http://localhost:8123/play)

Login with `admin` / `clickhouse123`, then try:

```sql
-- See all tables
SHOW TABLES FROM test_db;

-- View sample data
SELECT * FROM test_db.events LIMIT 10;

-- Analyze events by type
SELECT
    event_type,
    count() as total,
    avg(value) as avg_value,
    min(event_time) as first_seen,
    max(event_time) as last_seen
FROM test_db.events
GROUP BY event_type
ORDER BY total DESC;

-- User activity summary
SELECT
    user_id,
    count() as total_events,
    sum(value) as total_value,
    countDistinct(event_type) as unique_events
FROM test_db.events
GROUP BY user_id
ORDER BY total_events DESC;

-- Insert new event
INSERT INTO test_db.events VALUES
('evt_new', 'user_123', 'purchase', now(), 149.99, '{"product": "premium"}');
```

### Via Command Line

```bash
# Run a query from command line
bun run query "SELECT * FROM test_db.events LIMIT 5"

# Or open interactive shell
bun run shell
```

## 🌐 All Access URLs & Credentials

### 🎯 Main Interfaces

**ClickHouse Web UI** (Start here!)

- URL: http://localhost:8123/play
- Username: `admin`
- Password: `clickhouse123`
- Use: Interactive SQL queries in your browser

**ClickHouse HTTP API**

- URL: http://localhost:8123
- Username: `admin`
- Password: `clickhouse123`
- Use: REST API for applications

**Grafana Dashboards**

- URL: http://localhost:3000
- Username: `admin`
- Password: `admin`
- Use: Data visualization and monitoring

**Prometheus Metrics**

- URL: http://localhost:9090
- No auth required
- Use: View metrics and create alerts

bun run status # Check what's running
bun run health # Health check all services

````

### Common Issues

**Services not starting?**
```bash
bun run clean          # Remove all data and restart fresh
bun run setup          # Run setup again
````

**Can't access Web UI?**

- Check ClickHouse is running: `bun run health`
- Try: http://localhost:8123/play
- Credentials: `admin` / `clickhouse123`

**Port already in use?**

- Check what's using port 8123: `lsof -i :8123`
- Stop other services or change ports in `docker-compose.yml`

---

📖 **Full Documentation**: See [README.md](README.md) for comprehensive guide

🚀 **Quick Start**: `bun run setup` → Open http://localhost:8123/playhouse123)
**Metrics Endpoint**: http://localhost:9363/metrics

## 💡 Pro Tips

### Monitoring & Health

```bash
# View real-time logs
bun run logs

# Check health status of all services
bun run health

# View current ClickHouse metrics
bun run metrics

# Check service status
bun run status
```

### Data Management

```bash
# Create backups (exports to ./backup/)
bun run backup

# View logs for specific service
bun run logs -- -s clickhouse
bun run logs -- -s grafana
bun run logs -- -s prometheus
```

### Grafana Setup

1. Visit http://localhost:3000
2. Login: `admin` / `admin`
3. Go to **Dashboards → Import**
4. Enter dashboard ID: **14192** (ClickHouse Cluster Analysis)
5. Select **Prometheus** as data source
6. Click **Import**

Popular dashboard IDs:

- **14192** - ClickHouse Cluster Analysis
- **13500** - ClickHouse Monitoring
- **882** - ClickHouse System Metrics

## 🆘 Need Help?

```bash
bun run help           # Show all commands
bun run setup          # Re-run setup if needed
```

See [README.md](README.md) for full documentation.

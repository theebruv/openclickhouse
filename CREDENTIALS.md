# 🔑 Access Credentials

Quick reference for all service credentials in your ClickHouse local setup.

## 🎯 ClickHouse Database

### Web UI

- **URL**: http://localhost:8123/play
- **Username**: `admin`
- **Password**: `clickhouse123`
- **Use**: Interactive SQL query interface

### HTTP API

- **URL**: http://localhost:8123
- **Username**: `admin`
- **Password**: `clickhouse123`
- **Example**:
    ```bash
    curl -u admin:clickhouse123 "http://localhost:8123/?query=SELECT+1"
    ```

### Native Protocol

- **Host**: `localhost`
- **Port**: `9000`
- **Username**: `admin`
- **Password**: `clickhouse123`
- **Use**: For ClickHouse client and native drivers

### CLI Access

```bash
# Via bun (easy - no credentials needed)
bun run shell

# Direct Docker access
docker exec -it clickhouse-server clickhouse-client --user admin --password clickhouse123
```

## 📊 Grafana

- **URL**: http://localhost:3000
- **Username**: `admin`
- **Password**: `admin`
- **Note**: You'll be prompted to change password on first login (optional for dev)

## 📈 Prometheus

- **URL**: http://localhost:9090
- **Authentication**: None required
- **Use**: Metrics collection and alerting

## 🔧 Metrics Endpoint

- **URL**: http://localhost:9363/metrics
- **Authentication**: None required
- **Use**: Prometheus scraping endpoint

## 🔐 Security Notes

⚠️ **These are development credentials** - NOT for production!

For production:

1. Use strong, unique passwords
2. Enable SSL/TLS
3. Restrict network access
4. Use environment variables for secrets
5. Consider using a secrets manager

## 🔄 Changing Credentials

### ClickHouse

Edit `docker-compose.yml`:

```yaml
environment:
    CLICKHOUSE_USER: your_username
    CLICKHOUSE_PASSWORD: your_secure_password
```

Restart services:

```bash
docker-compose down && docker-compose up -d
```

### Grafana

Edit `docker-compose.yml`:

```yaml
environment:
    - GF_SECURITY_ADMIN_USER=your_username
    - GF_SECURITY_ADMIN_PASSWORD=your_secure_password
```

Restart services:

```bash
docker-compose restart grafana
```

## 📝 Connection Strings

### TypeScript/Bun

```typescript
import { createClient } from "@clickhouse/client";

const client = createClient({
	host: "http://localhost:8123",
	username: "admin",
	password: "clickhouse123",
});
```

### Python

```python
import clickhouse_connect

client = clickhouse_connect.get_client(
    host='localhost',
    port=8123,
    username='admin',
    password='clickhouse123'
)
```

### JDBC

```
jdbc:clickhouse://localhost:8123/test_db?user=admin&password=clickhouse123
```

### Connection URL Format

```
clickhouse://admin:clickhouse123@localhost:9000/test_db
```

---

💡 **Quick Access**: Start with http://localhost:8123/play (admin/clickhouse123)

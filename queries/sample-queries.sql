-- Sample queries to test ClickHouse functionality

-- 1. Basic aggregation query
SELECT
    event_type,
    count() AS event_count,
    avg(value) AS avg_value,
    sum(value) AS total_value
FROM test_db.events
GROUP BY event_type
ORDER BY event_count DESC;

-- 2. Time-based analysis
SELECT
    toStartOfHour(event_time) AS hour,
    event_type,
    count() AS events
FROM test_db.events
GROUP BY hour, event_type
ORDER BY hour, events DESC;

-- 3. User activity analysis
SELECT
    user_id,
    count() AS total_events,
    countDistinct(event_type) AS unique_event_types,
    sum(value) AS total_value
FROM test_db.events
GROUP BY user_id
ORDER BY total_value DESC;

-- 4. Check table size and rows
SELECT
    database,
    table,
    formatReadableSize(sum(bytes)) AS size,
    sum(rows) AS rows,
    max(modification_time) AS latest_modification
FROM system.parts
WHERE database = 'test_db' AND active
GROUP BY database, table;

-- 5. Query performance statistics
SELECT
    type,
    event_time,
    query_duration_ms,
    read_rows,
    formatReadableSize(read_bytes) AS read_size,
    result_rows,
    memory_usage
FROM system.query_log
WHERE type = 'QueryFinish'
  AND event_time > now() - INTERVAL 1 HOUR
ORDER BY event_time DESC
LIMIT 10;

-- 6. System metrics
SELECT
    metric,
    value
FROM system.metrics
WHERE metric IN (
    'Query',
    'Merge',
    'PartMutation',
    'ReplicatedFetch',
    'ReplicatedSend',
    'BackgroundPoolTask',
    'MemoryTracking'
)
ORDER BY metric;

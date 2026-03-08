-- Create test database
CREATE DATABASE IF NOT EXISTS test_db;

-- Create events table with MergeTree engine
CREATE TABLE IF NOT EXISTS test_db.events (
    event_id String,
    user_id String,
    event_type String,
    event_time DateTime,
    value Float64,
    metadata String DEFAULT ''
) ENGINE = MergeTree()
ORDER BY (event_type, event_time)
PARTITION BY toYYYYMM(event_time)
SETTINGS index_granularity = 8192;

-- Insert sample data
INSERT INTO test_db.events VALUES
    ('evt_001', 'user_123', 'pageview', '2025-01-15 10:30:00', 1.0, '{"page": "home"}'),
    ('evt_002', 'user_456', 'click', '2025-01-15 10:31:00', 2.5, '{"button": "subscribe"}'),
    ('evt_003', 'user_123', 'purchase', '2025-01-15 10:32:00', 49.99, '{"product": "premium"}'),
    ('evt_004', 'user_789', 'pageview', '2025-01-15 10:33:00', 1.0, '{"page": "pricing"}'),
    ('evt_005', 'user_456', 'click', '2025-01-15 10:34:00', 1.5, '{"button": "signup"}'),
    ('evt_006', 'user_123', 'pageview', '2025-01-15 10:35:00', 1.0, '{"page": "dashboard"}');

-- Create a materialized view for aggregations
CREATE MATERIALIZED VIEW IF NOT EXISTS test_db.events_by_type_mv
ENGINE = SummingMergeTree()
ORDER BY (event_type, event_date)
AS SELECT
    event_type,
    toDate(event_time) as event_date,
    count() as event_count,
    sum(value) as total_value
FROM test_db.events
GROUP BY event_type, event_date;

-- Create table for time-series data
CREATE TABLE IF NOT EXISTS test_db.metrics (
    timestamp DateTime,
    metric_name String,
    metric_value Float64,
    tags Map(String, String)
) ENGINE = MergeTree()
ORDER BY (metric_name, timestamp)
PARTITION BY toYYYYMM(timestamp)
TTL timestamp + INTERVAL 90 DAY;

SELECT 'Database initialized successfully!' as status;

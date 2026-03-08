#!/usr/bin/env bun

import { $, type ShellOutput } from "bun";
import chalk from "chalk";
import { Command } from "commander";

const program = new Command();

// Helper to execute docker-compose commands
async function dockerCompose(command: string): Promise<ShellOutput> {
  return await $`docker-compose ${command.split(" ")}`.quiet();
}

// Helper to execute ClickHouse client commands
async function clickhouseClient(
  query: string,
  showOutput = true
): Promise<ShellOutput> {
  const result =
    await $`docker exec clickhouse-server clickhouse-client --user admin --password clickhouse123 --query ${query}`.quiet();

  if (showOutput && result.stdout) {
    console.log(result.stdout.toString());
  }

  return result;
}

// Check if Docker is running
async function checkDocker(): Promise<boolean> {
  try {
    await $`docker info`.quiet();
    return true;
  } catch {
    console.log(chalk.red("✗ Docker is not running. Please start Docker Desktop."));
    process.exit(1);
  }
}

// Check if services are running
async function isServiceRunning(service: string): Promise<boolean> {
  try {
    const result = await $`docker-compose ps -q ${service}`.quiet();
    return result.stdout.toString().trim().length > 0;
  } catch {
    return false;
  }
}

// Format command for display
function cmd(text: string): string {
  return chalk.cyan(text);
}

program
  .name("clickhouse-cli")
  .description("ClickHouse local development CLI")
  .version("1.0.0");

// Start command
program
  .command("start")
  .description("Start all services")
  .action(async () => {
    await checkDocker();
    console.log(chalk.blue("Starting ClickHouse stack..."));

    await dockerCompose("up -d");

    console.log(chalk.green("✓ Services started\n"));

    // Wait a bit for services to initialize
    await Bun.sleep(2000);

    // Show status
    await showStatus();
  });

// Stop command
program
  .command("stop")
  .description("Stop all services")
  .action(async () => {
    console.log(chalk.yellow("Stopping services..."));
    await dockerCompose("stop");
    console.log(chalk.green("✓ Services stopped"));
  });

// Restart command
program
  .command("restart")
  .description("Restart all services")
  .action(async () => {
    console.log(chalk.blue("Restarting services..."));
    await dockerCompose("restart");
    console.log(chalk.green("✓ Services restarted"));
  });

// Status command
program
  .command("status")
  .description("Show service status")
  .action(async () => {
    await showStatus();
  });

async function showStatus() {
  console.log(chalk.blue("Service Status:"));
  const ps = await dockerCompose("ps");
  console.log(ps.stdout.toString());

  console.log(chalk.blue("\nAccess Points:"));
  console.log(`  ClickHouse HTTP:   ${chalk.green("http://localhost:8123")}`);
  console.log(`  ClickHouse Native: ${chalk.green("localhost:9000")}`);
  console.log(`  Prometheus:        ${chalk.green("http://localhost:9090")}`);
  console.log(`  Grafana:           ${chalk.green("http://localhost:3000")} ${chalk.dim("(admin/admin)")}`);
  console.log(`  Metrics:           ${chalk.green("http://localhost:9363/metrics")}`);
}

// Shell command
program
  .command("shell")
  .description("Open ClickHouse client shell")
  .action(async () => {
    await checkDocker();

    if (!(await isServiceRunning("clickhouse"))) {
      console.log(chalk.red("✗ ClickHouse is not running. Start it with:"), cmd("bun start"));
      process.exit(1);
    }

    console.log(chalk.blue("Opening ClickHouse shell..."));
    console.log(chalk.dim("(Type \\q or Ctrl+D to exit)\n"));

    // Use interactive shell
    await $`docker exec -it clickhouse-server clickhouse-client --user admin --password clickhouse123`;
  });

// Query command
program
  .command("query")
  .description("Run a query")
  .argument("[query]", "SQL query to execute")
  .action(async (query?: string) => {
    await checkDocker();

    if (!(await isServiceRunning("clickhouse"))) {
      console.log(chalk.red("✗ ClickHouse is not running. Start it with:"), cmd("bun start"));
      process.exit(1);
    }

    if (!query) {
      console.log(chalk.yellow("Usage:"), cmd("bun run query \"SELECT * FROM test_db.events LIMIT 5\""));
      return;
    }

    try {
      await clickhouseClient(query);
    } catch (error: any) {
      console.log(chalk.red("✗ Query failed:"), error.stderr?.toString() || error.message);
      process.exit(1);
    }
  });

// Test command
program
  .command("test")
  .description("Run test queries")
  .action(async () => {
    await checkDocker();

    if (!(await isServiceRunning("clickhouse"))) {
      console.log(chalk.red("✗ ClickHouse is not running. Start it with:"), cmd("bun start"));
      process.exit(1);
    }

    console.log(chalk.blue("Running test queries...\n"));

    try {
      console.log(chalk.cyan("→ ClickHouse Version:"));
      await clickhouseClient("SELECT version()");

      console.log(chalk.cyan("\n→ Total Events:"));
      await clickhouseClient("SELECT count() FROM test_db.events");

      console.log(chalk.cyan("\n→ Events by Type:"));
      await clickhouseClient(
        "SELECT event_type, count() as count FROM test_db.events GROUP BY event_type ORDER BY count DESC"
      );

      console.log(chalk.green("\n✓ Tests completed"));
    } catch (error: any) {
      console.log(chalk.red("✗ Test failed:"), error.message);
      process.exit(1);
    }
  });

// Health command
program
  .command("health")
  .description("Check health of all services")
  .action(async () => {
    await checkDocker();

    console.log(chalk.blue("Health Check:\n"));

    // Check ClickHouse
    try {
      await clickhouseClient("SELECT 1", false);
      console.log(`ClickHouse: ${chalk.green("✓ Healthy")}`);
    } catch {
      console.log(`ClickHouse: ${chalk.red("✗ Unhealthy")}`);
    }

    // Check Prometheus
    try {
      const response = await fetch("http://localhost:9090/-/healthy");
      if (response.ok) {
        console.log(`Prometheus: ${chalk.green("✓ Healthy")}`);
      } else {
        console.log(`Prometheus: ${chalk.red("✗ Unhealthy")}`);
      }
    } catch {
      console.log(`Prometheus: ${chalk.red("✗ Unreachable")}`);
    }

    // Check Grafana
    try {
      const response = await fetch("http://localhost:3000/api/health");
      if (response.ok) {
        console.log(`Grafana:    ${chalk.green("✓ Healthy")}`);
      } else {
        console.log(`Grafana:    ${chalk.red("✗ Unhealthy")}`);
      }
    } catch {
      console.log(`Grafana:    ${chalk.red("✗ Unreachable")}`);
    }
  });

// Metrics command
program
  .command("metrics")
  .description("Show current ClickHouse metrics")
  .action(async () => {
    await checkDocker();

    if (!(await isServiceRunning("clickhouse"))) {
      console.log(chalk.red("✗ ClickHouse is not running. Start it with:"), cmd("bun start"));
      process.exit(1);
    }

    console.log(chalk.blue("Current Metrics:\n"));

    try {
      await clickhouseClient(
        "SELECT metric, value FROM system.metrics WHERE metric IN ('Query', 'Merge', 'MemoryTracking', 'BackgroundPoolTask') FORMAT Pretty"
      );
    } catch (error: any) {
      console.log(chalk.red("✗ Failed to fetch metrics:"), error.message);
      process.exit(1);
    }
  });

// Backup command
program
  .command("backup")
  .description("Create a backup")
  .action(async () => {
    await checkDocker();

    if (!(await isServiceRunning("clickhouse"))) {
      console.log(chalk.red("✗ ClickHouse is not running. Start it with:"), cmd("bun start"));
      process.exit(1);
    }

    console.log(chalk.blue("Creating backup..."));

    const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, -5);
    const filename = `backup/events_${timestamp}.csv`;

    try {
      // Create backup directory
      await $`mkdir -p backup`.quiet();

      // Export data
      const data = await clickhouseClient("SELECT * FROM test_db.events FORMAT CSV", false);

      // Write to file
      await Bun.write(filename, data.stdout);

      console.log(chalk.green(`✓ Backup created: ${filename}`));
    } catch (error: any) {
      console.log(chalk.red("✗ Backup failed:"), error.message);
      process.exit(1);
    }
  });

// Logs command
program
  .command("logs")
  .description("Show service logs")
  .option("-s, --service <service>", "Specific service to show logs for")
  .action(async (options) => {
    if (options.service) {
      await $`docker-compose logs -f ${options.service}`;
    } else {
      await $`docker-compose logs -f`;
    }
  });

// Clean command
program
  .command("clean")
  .description("Stop services and remove volumes (⚠️  deletes all data)")
  .action(async () => {
    console.log(chalk.yellow("⚠️  This will delete all data!"));
    const confirmation = prompt("Continue? (y/N): ");

    if (confirmation?.toLowerCase() !== "y") {
      console.log(chalk.blue("Cancelled"));
      return;
    }

    console.log(chalk.yellow("Cleaning up..."));
    await dockerCompose("down -v");
    console.log(chalk.green("✓ Cleaned up"));
  });

// Setup command
program
  .command("setup")
  .description("Initial setup and start")
  .action(async () => {
    console.log(chalk.blue.bold("ClickHouse Local Setup\n"));

    // Check Docker
    console.log("Checking prerequisites...");
    await checkDocker();
    console.log(chalk.green("✓ Docker is running"));

    // Check Docker Compose
    try {
      await $`docker-compose version`.quiet();
      console.log(chalk.green("✓ docker-compose found\n"));
    } catch {
      console.log(chalk.red("✗ docker-compose not found"));
      process.exit(1);
    }

    // Check ports
    console.log("Checking ports...");
    const ports = [8123, 9000, 9090, 3000];
    for (const port of ports) {
      try {
        const server = Bun.serve({
          port,
          fetch() {
            return new Response("");
          },
        });
        server.stop();
        console.log(chalk.green(`✓ Port ${port} is available`));
      } catch {
        console.log(chalk.yellow(`⚠ Port ${port} is already in use`));
      }
    }

    // Pull images
    console.log(chalk.blue("\nPulling Docker images..."));
    await dockerCompose("pull");

    // Start services
    console.log(chalk.blue("\nStarting services..."));
    await dockerCompose("up -d");

    // Wait for ClickHouse
    console.log(chalk.blue("\nWaiting for ClickHouse to be ready..."));
    let attempts = 0;
    const maxAttempts = 30;

    while (attempts < maxAttempts) {
      try {
        await clickhouseClient("SELECT 1", false);
        console.log(chalk.green("✓ ClickHouse is ready"));
        break;
      } catch {
        process.stdout.write(".");
        await Bun.sleep(2000);
        attempts++;
      }
    }

    if (attempts === maxAttempts) {
      console.log(chalk.red("\n✗ Timeout waiting for ClickHouse"));
      process.exit(1);
    }

    // Test query
    console.log(chalk.blue("\nRunning test query..."));
    const result = await clickhouseClient("SELECT count() FROM test_db.events", false);
    const count = result.stdout.toString().trim();
    console.log(chalk.green(`✓ Found ${count} events in test database`));

    // Show success message
    console.log(chalk.green("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"));
    console.log(chalk.green.bold("Setup completed successfully!"));
    console.log(chalk.green("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n"));

    console.log(chalk.blue("Access Points:"));
    console.log(`  • ClickHouse HTTP:  ${chalk.green("http://localhost:8123")}`);
    console.log(`  • ClickHouse Client: ${cmd("bun run shell")}`);
    console.log(`  • Prometheus:       ${chalk.green("http://localhost:9090")}`);
    console.log(`  • Grafana:          ${chalk.green("http://localhost:3000")} ${chalk.dim("(admin/admin)")}`);

    console.log(chalk.blue("\nQuick Commands:"));
    console.log(`  • Show status:      ${cmd("bun run status")}`);
    console.log(`  • Run queries:      ${cmd("bun run shell")}`);
    console.log(`  • View logs:        ${cmd("bun run logs")}`);
    console.log(`  • Stop services:    ${cmd("bun run stop")}`);
    console.log(`  • Show help:        ${cmd("bun run help")}`);

    console.log(chalk.blue("\nTest Connection:"));
    console.log(`  ${cmd(`curl -u admin:clickhouse123 'http://localhost:8123/?query=SELECT+version()'`)}\n`);
  });

// Help override
program.on("--help", () => {
  console.log("");
  console.log(chalk.blue("Examples:"));
  console.log(`  ${cmd("bun run setup")}                    # First time setup`);
  console.log(`  ${cmd("bun start")}                        # Start services`);
  console.log(`  ${cmd("bun run shell")}                    # Open ClickHouse shell`);
  console.log(`  ${cmd('bun run query "SELECT 1"')}         # Run a query`);
  console.log(`  ${cmd("bun run test")}                     # Run test queries`);
  console.log(`  ${cmd("bun run logs -- --service clickhouse")} # View specific logs`);
  console.log("");
});

program.parse();

import app from "./app.js";
import { logger } from "./lib/logger.js";

const rawPort = process.env["PORT"];
if (!rawPort) throw new Error("PORT environment variable is required.");
const port = Number(rawPort);
if (Number.isNaN(port) || port <= 0) throw new Error(`Invalid PORT value: "${rawPort}"`);

function startServer(retries = 3): void {
  const server = app.listen(port, () => {
    logger.info({ port }, "Server listening");
  });

  server.on("error", (err: NodeJS.ErrnoException) => {
    if (err.code === "EADDRINUSE" && retries > 0) {
      logger.warn({ port, retries }, "Port in use, retrying after delay...");
      server.close();
      setTimeout(() => startServer(retries - 1), 1500);
    } else {
      logger.error({ err }, "Error listening on port");
      process.exit(1);
    }
  });
}

startServer();

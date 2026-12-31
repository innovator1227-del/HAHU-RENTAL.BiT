import app from "./app.js";
import env from "./config/environment.js";
import { connectDatabase, disconnectDatabase } from "./config/database.js";

async function startServer() {
  await connectDatabase();

  const server = app.listen(env.port, () => {
    console.log(
      `HAHU Rentals API server listening on http://localhost:${env.port}`,
    );
    console.log(`Environment: ${env.nodeEnv}`);
  });

  const gracefulShutdown = async (signal) => {
    console.log(`\nReceived ${signal}. Closing server gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on("SIGINT", () => gracefulShutdown("SIGINT"));
  process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
}

startServer().catch((err) => {
  console.error("Failed to start server:", err.message);
  process.exit(1);
});

import app from "./app.js";
import { env } from "./config/env.js";
import connectDB from "./config/db.js";
import { startBackgroundJobs, stopBackgroundJobs } from "./jobs/index.js";

const startServer = async () => {
  try {
    await connectDB();
    startBackgroundJobs();

    const server = app.listen(env.PORT, "0.0.0.0", () =>  {
      console.log("--------------------------------");
      console.log("RESITA STUDIO SERVER STARTED");
      console.log("--------------------------------");

      console.log(`Environment: ${env.NODE_ENV}`);
      console.log(`Port: ${env.PORT}`);
      console.log(`API: http://localhost:${env.PORT}${env.API_PREFIX}`);
      console.log(`Swagger: http://localhost:${env.PORT}/api-docs`);
    });

    const shutdown = async (signal) => {
      console.log(`\n${signal} received. Closing server...`);

      stopBackgroundJobs();
      server.close(async () => {
        const mongoose = await import("mongoose");
        await mongoose.default.disconnect();

        console.log("Database disconnected.");
        console.log("Server closed.");

        process.exit(0);
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));

  } catch (error) {
    console.error("SERVER STARTUP FAILED:", error.message);
    process.exit(1);
  }
};

startServer();
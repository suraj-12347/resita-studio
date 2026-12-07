
import express from "express";
import helmet from "helmet";
import compression from "compression";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";
import path from "path";

import { env } from "./config/env.js";
import corsMiddleware from "./config/cors.js";
import swaggerSpec from "./config/swagger.js";

import apiRoutes from "./routes/index.js";
import notFound from "./middlewares/notFound.js";
import errorHandler from "./middlewares/errorHandler.js";
import rateLimiter from "./middlewares/rateLimiter.js";

const app = express();

// Security middleware
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

// CORS configuration
app.use(corsMiddleware);

// Request compression
app.use(compression());

// Request logging
if (env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

// Body parsing
// Preserve raw JSON body for Razorpay webhook signature verification.
app.use(
  express.json({
    limit: "1mb",
    verify: (req, res, buffer) => {
      req.rawBody = Buffer.from(buffer);
    },
  })
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "1mb",
  })
);

// Static uploads
app.use(
  "/uploads",
  express.static(path.resolve(process.cwd(), "uploads"))
);

// Swagger documentation
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec)
);

// Swagger JSON
app.get("/api-docs.json", (req, res) => {
  res.json(swaggerSpec);
});

// General API rate limiting
app.use(env.API_PREFIX, rateLimiter);

// API routes
app.use(env.API_PREFIX, apiRoutes);

// Unknown routes
app.use(notFound);

// Global error handler
app.use(errorHandler);

export default app;

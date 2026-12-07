import swaggerJsdoc from "swagger-jsdoc";
import { env } from "./env.js";

const swaggerOptions = {
  definition: {
    openapi: "3.0.0",

    info: {
      title: "Resita Studio API",
      version: "1.0.0",
      description: "API documentation for Resita Studio E-commerce Backend",
    },

    servers: [
      {
        url: `http://localhost:${env.PORT}`,
        description: "Development Server",
      },
    ],

    components: {
      securitySchemes: {
        BearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Enter your JWT access token",
        },
      },
    },
  },

  apis: ["./src/modules/**/*.js", "./src/routes/**/*.js"],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

export default swaggerSpec;
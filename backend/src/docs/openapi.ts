import { APPLICATION_NAME } from "../shared/constants/app.constants";

export const openApiDocument = {
  openapi: "3.1.0",
  info: {
    title: APPLICATION_NAME,
    version: "0.0.0",
    description: "Sprint 0 foundation APIs for the Medical CRM / Hospital Management System."
  },
  servers: [
    {
      url: "/hms/api",
      description: "Compatibility API prefix"
    },
    {
      url: "/hms/api/v1",
      description: "Versioned API prefix"
    }
  ],
  paths: {
    "/health": {
      get: {
        summary: "Health check",
        tags: ["Foundation"],
        responses: {
          "200": {
            description: "Service is healthy"
          }
        }
      }
    },
    "/ready": {
      get: {
        summary: "Readiness check",
        tags: ["Foundation"],
        responses: {
          "200": {
            description: "Service dependencies are available"
          },
          "503": {
            description: "One or more dependencies are unavailable"
          }
        }
      }
    }
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT"
      }
    }
  }
} as const;

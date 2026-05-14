/**
 * Swagger / OpenAPI configuration for b2b-tenant-dashboard API
 * Uses swagger-jsdoc to generate spec from JSDoc annotations in route files
 */
const path = require("path");
const swaggerJsdoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");

const routesPath = path.join(__dirname, "../routes/*.js");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "B2B Tenant Dashboard API",
      version: "1.0.0",
      description:
        "API documentation for b2b-tenant-dashboard backend - Role management",
      contact: {
        name: "B2B Tenant Dashboard Team",
      },
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 3001}`,
        description: "Development server",
      },
    ],
    tags: [
      {
        name: "Role",
        description: "Role management endpoints",
      },
    ],
    components: {
      schemas: {
        Role: {
          type: "object",
          properties: {
            id: {
              type: "string",
              format: "uuid",
              description: "Role ID (UUID)",
            },
            role_name: {
              type: "string",
              description: "Role name",
            },
            created_at: {
              type: "string",
              format: "date-time",
              description: "Creation timestamp",
            },
            updated_at: {
              type: "string",
              format: "date-time",
              description: "Last update timestamp",
            },
          },
        },
        SuccessResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            message: { type: "string", description: "Success message" },
            data: {
              type: "object",
              description: "Response payload",
              additionalProperties: true,
            },
            errors: { type: "null" },
          },
        },
        ErrorResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            message: { type: "string", description: "Error message" },
            data: { type: "null" },
            errors: {
              type: "object",
              properties: {
                code: { type: "string", description: "Error code" },
                details: { type: "string", description: "Error details" },
              },
            },
          },
        },
      },
    },
  },
  apis: [routesPath],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = {
  swaggerUi,
  swaggerSpec,
};

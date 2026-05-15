// Load .env (copy env_local to .env for local dev)
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const sequelize = require("./config/db");
const routes = require("./routes");
const { swaggerUi, swaggerSpec } = require("./config/swagger");

// Register models so associations + sync pick them up
require("./models/Role");
require("./models/User");
require("./models/Campaign");
require("./models/Template");
require("./models/Contact");

const app = express();

// Test the database connection
sequelize
  .authenticate()
  .then(() => {
    console.log("Database connection has been established successfully.");
  })
  .catch((err) => {
    console.error("Unable to connect to the database:", err);
  });

// Sync models with the database (alter=true updates existing tables in dev)
sequelize
  .sync({ alter: process.env.NODE_ENV === "development" })
  .then(() => console.log("Sequelize sync complete."))
  .catch((err) => console.error("Sequelize sync error:", err));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(
  express.json({
    limit: "50mb",
  })
);
app.use(
  cors({
    origin: "*",
  })
);

// API Routes
app.use("/api", routes);

// Swagger API Documentation
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}.`);
});

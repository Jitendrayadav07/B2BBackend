const path = require("path");
const fs = require("fs");
const dotenv = require("dotenv");

const root = path.join(__dirname, "..");
const envPath = path.join(root, ".env");
const envLocalPath = path.join(root, "env_local");
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
} else if (fs.existsSync(envLocalPath)) {
  dotenv.config({ path: envLocalPath });
} else {
  dotenv.config();
}

module.exports = {
  development: {
    username: process.env.DB_DEV_USERNAME || "postgres",
    password: process.env.DB_DEV_PASSWORD || "",
    database: process.env.DB_DEV_DATABASE || "postgres",
    host: process.env.DB_DEV_HOST || "localhost",
    dialect: process.env.DB_DIALECT || "postgres",
    port: process.env.DB_PORT || 5432,
    logging: false,
  },
  production: {
    username: process.env.DB_PROD_USERNAME,
    password: process.env.DB_PROD_PASSWORD,
    database: process.env.DB_PROD_DATABASE,
    host: process.env.DB_PROD_HOST,
    dialect: process.env.DB_DIALECT || "postgres",
    port: process.env.DB_PORT || 5432,
    logging: false,
  },
};

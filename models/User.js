const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const User = sequelize.define(
  "User",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },
    first_name: { type: DataTypes.STRING, allowNull: false },
    last_name: { type: DataTypes.STRING, allowNull: true },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false },
    organization_name: { type: DataTypes.STRING, allowNull: true },
    job_title: { type: DataTypes.STRING, allowNull: true },
    avatar_url: { type: DataTypes.STRING, allowNull: true },
    role: {
      type: DataTypes.ENUM("owner", "admin", "editor", "viewer"),
      defaultValue: "owner",
    },
    reset_token: { type: DataTypes.STRING, allowNull: true },
    reset_token_expires: { type: DataTypes.DATE, allowNull: true },
  },
  {
    underscored: true,
    timestamps: true,
    tableName: "users",
    defaultScope: {
      attributes: { exclude: ["password", "reset_token", "reset_token_expires"] },
    },
    scopes: {
      withPassword: { attributes: {} },
    },
  }
);

module.exports = User;

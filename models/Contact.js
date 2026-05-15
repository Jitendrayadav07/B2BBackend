const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const User = require("./User");

const Contact = sequelize.define(
  "Contact",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },
    name: { type: DataTypes.STRING, allowNull: false },
    first_name: { type: DataTypes.STRING, allowNull: true },
    last_name: { type: DataTypes.STRING, allowNull: true },
    email: { type: DataTypes.STRING, allowNull: false },
    company: { type: DataTypes.STRING, allowNull: true },
    domain: { type: DataTypes.STRING, allowNull: true },
    job_title: { type: DataTypes.STRING, allowNull: true },
    job_level: { type: DataTypes.STRING, allowNull: true },
    job_department: { type: DataTypes.STRING, allowNull: true },
    linkedin_url: { type: DataTypes.STRING, allowNull: true },
    company_linkedin_url: { type: DataTypes.STRING, allowNull: true },
    city: { type: DataTypes.STRING, allowNull: true },
    state: { type: DataTypes.STRING, allowNull: true },
    country: { type: DataTypes.STRING, allowNull: true },
    industry: { type: DataTypes.STRING, allowNull: true },
    employees_count: { type: DataTypes.INTEGER, allowNull: true },
    tags: { type: DataTypes.JSONB, defaultValue: [] },
    status: {
      type: DataTypes.ENUM("subscribed", "unsubscribed", "bounced"),
      defaultValue: "subscribed",
    },
    owner_id: { type: DataTypes.UUID, allowNull: false },
  },
  {
    underscored: true,
    timestamps: true,
    tableName: "contacts",
    indexes: [
      { fields: ["owner_id"] },
      { fields: ["status"] },
      { fields: ["country"] },
      { fields: ["industry"] },
      { unique: true, fields: ["owner_id", "email"] },
    ],
  }
);

Contact.belongsTo(User, { foreignKey: "owner_id", as: "owner" });
User.hasMany(Contact, { foreignKey: "owner_id", as: "contacts" });

module.exports = Contact;

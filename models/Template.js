const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const User = require("./User");

const Template = sequelize.define(
  "Template",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },
    name: { type: DataTypes.STRING, allowNull: false },
    category: { type: DataTypes.STRING, defaultValue: "Newsletter" },
    description: { type: DataTypes.TEXT, allowNull: true },
    thumbnail: { type: DataTypes.STRING, allowNull: true },
    blocks: { type: DataTypes.JSONB, defaultValue: [] },
    favorite: { type: DataTypes.BOOLEAN, defaultValue: false },
    owner_id: { type: DataTypes.UUID, allowNull: false },
  },
  {
    underscored: true,
    timestamps: true,
    tableName: "templates",
    indexes: [{ fields: ["owner_id"] }, { fields: ["category"] }],
  }
);

Template.belongsTo(User, { foreignKey: "owner_id", as: "owner" });
User.hasMany(Template, { foreignKey: "owner_id", as: "templates" });

module.exports = Template;

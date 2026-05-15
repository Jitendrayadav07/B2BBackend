const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const User = require("./User");

const Campaign = sequelize.define(
  "Campaign",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },
    name: { type: DataTypes.STRING, allowNull: false },
    subject: { type: DataTypes.STRING, allowNull: false },
    sender_name: { type: DataTypes.STRING, allowNull: false },
    sender_email: { type: DataTypes.STRING, allowNull: false },
    content_html: { type: DataTypes.TEXT, allowNull: true },
    content_text: { type: DataTypes.TEXT, allowNull: true },
    template_id: { type: DataTypes.UUID, allowNull: true },
    status: {
      type: DataTypes.ENUM("draft", "scheduled", "sent", "active", "failed"),
      defaultValue: "draft",
    },
    recipients_count: { type: DataTypes.INTEGER, defaultValue: 0 },
    open_rate: { type: DataTypes.FLOAT, defaultValue: 0 },
    click_rate: { type: DataTypes.FLOAT, defaultValue: 0 },
    bounce_rate: { type: DataTypes.FLOAT, defaultValue: 0 },
    scheduled_at: { type: DataTypes.DATE, allowNull: true },
    sent_at: { type: DataTypes.DATE, allowNull: true },
    owner_id: { type: DataTypes.UUID, allowNull: false },
  },
  {
    underscored: true,
    timestamps: true,
    tableName: "campaigns",
    indexes: [{ fields: ["owner_id"] }, { fields: ["status"] }],
  }
);

Campaign.belongsTo(User, { foreignKey: "owner_id", as: "owner" });
User.hasMany(Campaign, { foreignKey: "owner_id", as: "campaigns" });

module.exports = Campaign;

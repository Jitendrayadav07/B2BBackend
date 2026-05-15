const { Op } = require("sequelize");
const Campaign = require("../models/Campaign");

async function listForUser(userId, { status, search, page = 1, pageSize = 20 }) {
  const where = { owner_id: userId };
  if (status && status !== "all") where.status = status;
  if (search) {
    where[Op.or] = [
      { name: { [Op.iLike]: `%${search}%` } },
      { subject: { [Op.iLike]: `%${search}%` } },
    ];
  }
  const { rows, count } = await Campaign.findAndCountAll({
    where,
    order: [["created_at", "DESC"]],
    limit: pageSize,
    offset: (page - 1) * pageSize,
  });
  return { items: rows, total: count, page, pageSize };
}

async function getById(userId, id) {
  return Campaign.findOne({ where: { id, owner_id: userId } });
}

async function create(userId, data) {
  const status = data.status || "draft";
  const payload = { ...data, owner_id: userId, status };
  if (status === "sent" && !payload.sent_at) payload.sent_at = new Date();
  return Campaign.create(payload);
}

async function update(userId, id, patch) {
  const campaign = await getById(userId, id);
  if (!campaign) return null;
  if (patch.status === "sent" && campaign.status !== "sent") {
    patch.sent_at = patch.sent_at || new Date();
  }
  await campaign.update(patch);
  return campaign;
}

async function remove(userId, id) {
  const campaign = await getById(userId, id);
  if (!campaign) return null;
  await campaign.destroy();
  return campaign;
}

async function duplicate(userId, id) {
  const source = await getById(userId, id);
  if (!source) return null;
  const data = source.toJSON();
  delete data.id;
  delete data.created_at;
  delete data.updated_at;
  delete data.sent_at;
  data.name = `${data.name} (Copy)`;
  data.status = "draft";
  data.open_rate = 0;
  data.click_rate = 0;
  data.bounce_rate = 0;
  return Campaign.create(data);
}

module.exports = { listForUser, getById, create, update, remove, duplicate };

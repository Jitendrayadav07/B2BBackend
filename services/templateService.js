const { Op } = require("sequelize");
const Template = require("../models/Template");

async function listForUser(userId, { category, search }) {
  const where = { owner_id: userId };
  if (category && category !== "All") where.category = category;
  if (search) where.name = { [Op.iLike]: `%${search}%` };
  return Template.findAll({ where, order: [["updated_at", "DESC"]] });
}

async function getById(userId, id) {
  return Template.findOne({ where: { id, owner_id: userId } });
}

async function create(userId, data) {
  return Template.create({ ...data, owner_id: userId });
}

async function update(userId, id, patch) {
  const tpl = await getById(userId, id);
  if (!tpl) return null;
  await tpl.update(patch);
  return tpl;
}

async function remove(userId, id) {
  const tpl = await getById(userId, id);
  if (!tpl) return null;
  await tpl.destroy();
  return tpl;
}

async function duplicate(userId, id) {
  const src = await getById(userId, id);
  if (!src) return null;
  const data = src.toJSON();
  delete data.id;
  delete data.created_at;
  delete data.updated_at;
  data.name = `${data.name} (Copy)`;
  data.favorite = false;
  return Template.create(data);
}

async function toggleFavorite(userId, id) {
  const tpl = await getById(userId, id);
  if (!tpl) return null;
  await tpl.update({ favorite: !tpl.favorite });
  return tpl;
}

module.exports = { listForUser, getById, create, update, remove, duplicate, toggleFavorite };

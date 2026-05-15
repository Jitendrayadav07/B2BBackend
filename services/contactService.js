const { Op, literal } = require("sequelize");
const Contact = require("../models/Contact");

async function listForUser(userId, { status, search, tag, page = 1, pageSize = 50 }) {
  const where = { owner_id: userId };
  if (status && status !== "all") where.status = status;
  if (search) {
    where[Op.or] = [
      { name: { [Op.iLike]: `%${search}%` } },
      { email: { [Op.iLike]: `%${search}%` } },
      { company: { [Op.iLike]: `%${search}%` } },
    ];
  }
  if (tag) {
    where.tags = literal(`tags @> '${JSON.stringify([tag])}'::jsonb`);
  }
  const { rows, count } = await Contact.findAndCountAll({
    where,
    order: [["created_at", "DESC"]],
    limit: pageSize,
    offset: (page - 1) * pageSize,
  });
  return { items: rows, total: count, page, pageSize };
}

async function getById(userId, id) {
  return Contact.findOne({ where: { id, owner_id: userId } });
}

async function create(userId, data) {
  return Contact.create({ ...data, owner_id: userId });
}

async function update(userId, id, patch) {
  const contact = await getById(userId, id);
  if (!contact) return null;
  await contact.update(patch);
  return contact;
}

async function remove(userId, id) {
  const contact = await getById(userId, id);
  if (!contact) return null;
  await contact.destroy();
  return contact;
}

async function bulkImport(userId, contacts) {
  const payload = contacts.map((c) => ({ ...c, owner_id: userId }));
  // ignoreDuplicates to silently skip rows that collide on (owner_id, email)
  const created = await Contact.bulkCreate(payload, {
    ignoreDuplicates: true,
    returning: true,
  });
  return { inserted: created.length, requested: contacts.length };
}

async function bulkAction(userId, { ids, action, tag }) {
  const where = { id: { [Op.in]: ids }, owner_id: userId };
  if (action === "delete") {
    const count = await Contact.destroy({ where });
    return { affected: count };
  }
  if (action === "subscribe" || action === "unsubscribe") {
    const [count] = await Contact.update(
      { status: action === "subscribe" ? "subscribed" : "unsubscribed" },
      { where }
    );
    return { affected: count };
  }
  if (action === "tag") {
    const contacts = await Contact.findAll({ where });
    let affected = 0;
    for (const c of contacts) {
      const tags = Array.isArray(c.tags) ? c.tags : [];
      if (!tags.includes(tag)) {
        await c.update({ tags: [...tags, tag] });
        affected += 1;
      }
    }
    return { affected };
  }
  return { affected: 0 };
}

async function statsForUser(userId) {
  const [total, subscribed, unsubscribed, bounced] = await Promise.all([
    Contact.count({ where: { owner_id: userId } }),
    Contact.count({ where: { owner_id: userId, status: "subscribed" } }),
    Contact.count({ where: { owner_id: userId, status: "unsubscribed" } }),
    Contact.count({ where: { owner_id: userId, status: "bounced" } }),
  ]);
  return { total, subscribed, unsubscribed, bounced };
}

async function subscribedForUser(userId) {
  return Contact.findAll({ where: { owner_id: userId, status: "subscribed" } });
}

module.exports = {
  listForUser,
  getById,
  create,
  update,
  remove,
  bulkImport,
  bulkAction,
  statsForUser,
  subscribedForUser,
};

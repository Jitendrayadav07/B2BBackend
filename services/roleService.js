const Role = require("../models/Role");

/**
 * Find role by ID (UUID)
 */
async function findById(id) {
  return Role.findByPk(id);
}

/**
 * Find role by name
 */
async function findByName(role_name) {
  return Role.findOne({ where: { role_name } });
}

/**
 * Get all roles
 */
async function getAllRoles() {
  return Role.findAll({
    order: [["role_name", "ASC"]],
  });
}

/**
 * Create a new role
 */
async function createRole(data) {
  return Role.create(data);
}

/**
 * Update a role by id
 */
async function updateRole(id, data) {
  const role = await Role.findByPk(id);
  if (!role) return null;
  await role.update(data);
  return role;
}

/**
 * Delete a role by id
 */
async function deleteRole(id) {
  const role = await Role.findByPk(id);
  if (!role) return null;
  await role.destroy();
  return role;
}

module.exports = {
  findById,
  findByName,
  getAllRoles,
  createRole,
  updateRole,
  deleteRole,
};

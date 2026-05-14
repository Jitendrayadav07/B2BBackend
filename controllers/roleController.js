const roleService = require("../services/roleService");
const { successResponse, errorResponse } = require("../utils/responseFormatter");

/**
 * Get roles - all roles or single role by id (via query)
 */
const getRoles = async (req, res) => {
  try {
    const { id } = req.query;
    console.log("id", id);
    if (id) {
      const role = await roleService.findById(id);
      if (!role) {
        return res
          .status(404)
          .json(errorResponse("Role not found", "ROLE_NOT_FOUND"));
      }
      return res
        .status(200)
        .json(successResponse("Role retrieved successfully", role));
    }

    const roles = await roleService.getAllRoles();
    return res
      .status(200)
      .json(successResponse("Roles retrieved successfully", { roles }));
  } catch (error) {
    return res.status(500).json(
      errorResponse(
        "Error fetching roles",
        "FETCH_ROLES_FAILED",
        error.message
      )
    );
  }
};

/**
 * Get role by id (path param)
 */
const getRoleById = async (req, res) => {
  try {
    const { id } = req.params;
    const role = await roleService.findById(id);
    if (!role) {
      return res
        .status(404)
        .json(errorResponse("Role not found", "ROLE_NOT_FOUND"));
    }
    return res
      .status(200)
      .json(successResponse("Role retrieved successfully", role));
  } catch (error) {
    return res.status(500).json(
      errorResponse(
        "Error fetching role",
        "FETCH_ROLE_FAILED",
        error.message
      )
    );
  }
};

/**
 * Create a new role
 */
const createRole = async (req, res) => {
  try {
    const { role_name } = req.body;

    const existing = await roleService.findByName(role_name);
    if (existing) {
      return res
        .status(409)
        .json(errorResponse("Role already exists", "ROLE_ALREADY_EXISTS"));
    }

    const role = await roleService.createRole({ role_name });
    return res
      .status(201)
      .json(successResponse("Role created successfully", role));
  } catch (error) {
    return res.status(500).json(
      errorResponse(
        "Error creating role",
        "CREATE_ROLE_FAILED",
        error.message
      )
    );
  }
};

/**
 * Update a role
 */
const updateRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role_name } = req.body;

    const existing = await roleService.findByName(role_name);
    if (existing && existing.id !== id) {
      return res
        .status(409)
        .json(errorResponse("Role name already in use", "ROLE_NAME_TAKEN"));
    }

    const role = await roleService.updateRole(id, { role_name });
    if (!role) {
      return res
        .status(404)
        .json(errorResponse("Role not found", "ROLE_NOT_FOUND"));
    }
    return res
      .status(200)
      .json(successResponse("Role updated successfully", role));
  } catch (error) {
    return res.status(500).json(
      errorResponse(
        "Error updating role",
        "UPDATE_ROLE_FAILED",
        error.message
      )
    );
  }
};

/**
 * Delete a role
 */
const deleteRole = async (req, res) => {
  try {
    const { id } = req.params;
    const role = await roleService.deleteRole(id);
    if (!role) {
      return res
        .status(404)
        .json(errorResponse("Role not found", "ROLE_NOT_FOUND"));
    }
    return res
      .status(200)
      .json(successResponse("Role deleted successfully", { id }));
  } catch (error) {
    return res.status(500).json(
      errorResponse(
        "Error deleting role",
        "DELETE_ROLE_FAILED",
        error.message
      )
    );
  }
};

module.exports = {
  getRoles,
  getRoleById,
  createRole,
  updateRole,
  deleteRole,
};

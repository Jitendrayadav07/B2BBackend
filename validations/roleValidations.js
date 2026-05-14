const Joi = require("joi");

const getRolesSchema = Joi.object({
  id: Joi.string().uuid().optional().messages({
    "string.guid": "ID must be a valid UUID",
  }),
});

const idParamSchema = Joi.object({
  id: Joi.string().uuid().required().messages({
    "string.guid": "ID must be a valid UUID",
    "any.required": "ID is required",
  }),
});

const createRoleSchema = Joi.object({
  role_name: Joi.string().trim().min(2).max(100).required().messages({
    "string.empty": "Role name is required",
    "string.min": "Role name must be at least 2 characters",
    "string.max": "Role name must be at most 100 characters",
    "any.required": "Role name is required",
  }),
});

const updateRoleSchema = Joi.object({
  role_name: Joi.string().trim().min(2).max(100).required().messages({
    "string.empty": "Role name is required",
    "string.min": "Role name must be at least 2 characters",
    "string.max": "Role name must be at most 100 characters",
    "any.required": "Role name is required",
  }),
});

module.exports = {
  getRolesSchema,
  idParamSchema,
  createRoleSchema,
  updateRoleSchema,
};

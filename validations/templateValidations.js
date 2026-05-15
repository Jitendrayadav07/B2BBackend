const Joi = require("joi");

const BLOCK_TYPES = ["text", "heading", "image", "button", "divider", "social", "footer", "hero", "spacer"];

const blockSchema = Joi.object({
  id: Joi.string().required(),
  type: Joi.string().valid(...BLOCK_TYPES).required(),
  data: Joi.object().unknown(true).default({}),
});

const listQuerySchema = Joi.object({
  category: Joi.string().allow("", null),
  search: Joi.string().allow("", null),
});

const idParamSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

const createSchema = Joi.object({
  name: Joi.string().trim().min(1).max(200).required(),
  category: Joi.string().trim().max(80).default("Newsletter"),
  description: Joi.string().allow("", null),
  thumbnail: Joi.string().allow("", null),
  blocks: Joi.array().items(blockSchema).default([]),
  favorite: Joi.boolean().default(false),
});

const updateSchema = Joi.object({
  name: Joi.string().trim().min(1).max(200),
  category: Joi.string().trim().max(80),
  description: Joi.string().allow("", null),
  thumbnail: Joi.string().allow("", null),
  blocks: Joi.array().items(blockSchema),
  favorite: Joi.boolean(),
}).min(1);

module.exports = { listQuerySchema, idParamSchema, createSchema, updateSchema };

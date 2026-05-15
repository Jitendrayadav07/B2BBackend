const Joi = require("joi");

const STATUSES = ["draft", "scheduled", "sent", "active", "failed"];

const listQuerySchema = Joi.object({
  status: Joi.string().valid("all", ...STATUSES),
  search: Joi.string().allow("", null),
  page: Joi.number().integer().min(1).default(1),
  pageSize: Joi.number().integer().min(1).max(100).default(20),
});

const idParamSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

const createSchema = Joi.object({
  name: Joi.string().trim().min(1).max(200).required(),
  subject: Joi.string().trim().min(1).max(300).required(),
  sender_name: Joi.string().trim().min(1).max(120).required(),
  sender_email: Joi.string().email().required(),
  content_html: Joi.string().allow("", null),
  content_text: Joi.string().allow("", null),
  template_id: Joi.string().uuid().allow(null),
  status: Joi.string().valid(...STATUSES).default("draft"),
  recipients_count: Joi.number().integer().min(0).default(0),
  scheduled_at: Joi.date().allow(null),
});

const updateSchema = createSchema.fork(
  ["name", "subject", "sender_name", "sender_email"],
  (s) => s.optional()
).min(1);

module.exports = { listQuerySchema, idParamSchema, createSchema, updateSchema };

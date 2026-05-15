const Joi = require("joi");

const STATUSES = ["subscribed", "unsubscribed", "bounced"];

const listQuerySchema = Joi.object({
  status: Joi.string().valid("all", ...STATUSES),
  search: Joi.string().allow("", null),
  tag: Joi.string().allow("", null),
  page: Joi.number().integer().min(1).default(1),
  pageSize: Joi.number().integer().min(1).max(200).default(50),
});

const idParamSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

// Optional B2B enrichment fields — accepted on create + bulk-import.
const enrichmentFields = {
  first_name: Joi.string().trim().max(80).allow("", null),
  last_name: Joi.string().trim().max(80).allow("", null),
  domain: Joi.string().trim().max(255).allow("", null),
  job_title: Joi.string().trim().max(255).allow("", null),
  job_level: Joi.string().trim().max(80).allow("", null),
  job_department: Joi.string().trim().max(120).allow("", null),
  linkedin_url: Joi.string().trim().uri({ allowRelative: false }).max(500).allow("", null),
  company_linkedin_url: Joi.string().trim().uri({ allowRelative: false }).max(500).allow("", null),
  city: Joi.string().trim().max(120).allow("", null),
  state: Joi.string().trim().max(120).allow("", null),
  country: Joi.string().trim().max(120).allow("", null),
  industry: Joi.string().trim().max(160).allow("", null),
  employees_count: Joi.number().integer().min(0).max(10_000_000).allow(null),
};

const createSchema = Joi.object({
  name: Joi.string().trim().min(1).max(160).required(),
  email: Joi.string().email().required(),
  company: Joi.string().trim().max(160).allow("", null),
  tags: Joi.array().items(Joi.string().trim().max(60)).default([]),
  status: Joi.string().valid(...STATUSES).default("subscribed"),
  ...enrichmentFields,
});

const updateSchema = Joi.object({
  name: Joi.string().trim().min(1).max(160),
  email: Joi.string().email(),
  company: Joi.string().trim().max(160).allow("", null),
  tags: Joi.array().items(Joi.string().trim().max(60)),
  status: Joi.string().valid(...STATUSES),
  ...enrichmentFields,
}).min(1);

const bulkSchema = Joi.object({
  contacts: Joi.array().items(createSchema).min(1).max(5000).required(),
});

const bulkActionSchema = Joi.object({
  ids: Joi.array().items(Joi.string().uuid()).min(1).required(),
  action: Joi.string().valid("delete", "subscribe", "unsubscribe", "tag").required(),
  tag: Joi.string().trim().max(60).when("action", { is: "tag", then: Joi.required() }),
});

module.exports = {
  listQuerySchema,
  idParamSchema,
  createSchema,
  updateSchema,
  bulkSchema,
  bulkActionSchema,
};

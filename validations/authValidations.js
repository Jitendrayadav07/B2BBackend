const Joi = require("joi");

const signupSchema = Joi.object({
  first_name: Joi.string().trim().min(1).max(80).required(),
  last_name: Joi.string().trim().max(80).allow("", null),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).max(128).required(),
  organization_name: Joi.string().trim().max(120).allow("", null),
  job_title: Joi.string().trim().max(120).allow("", null),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(1).required(),
});

const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required(),
});

const resetPasswordSchema = Joi.object({
  token: Joi.string().required(),
  password: Joi.string().min(8).max(128).required(),
});

const updateProfileSchema = Joi.object({
  first_name: Joi.string().trim().min(1).max(80),
  last_name: Joi.string().trim().max(80).allow("", null),
  organization_name: Joi.string().trim().max(120).allow("", null),
  job_title: Joi.string().trim().max(120).allow("", null),
  avatar_url: Joi.string().uri().allow("", null),
}).min(1);

module.exports = {
  signupSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  updateProfileSchema,
};

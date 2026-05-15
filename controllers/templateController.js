const templateService = require("../services/templateService");
const { successResponse, errorResponse } = require("../utils/responseFormatter");

const list = async (req, res) => {
  try {
    const items = await templateService.listForUser(req.user.id, req.query);
    return res.status(200).json(successResponse("Templates fetched", { items }));
  } catch (err) {
    return res.status(500).json(errorResponse("Failed to fetch templates", "LIST_TEMPLATES_FAILED", err.message));
  }
};

const getOne = async (req, res) => {
  try {
    const tpl = await templateService.getById(req.user.id, req.params.id);
    if (!tpl) return res.status(404).json(errorResponse("Template not found", "TEMPLATE_NOT_FOUND"));
    return res.status(200).json(successResponse("Template fetched", tpl));
  } catch (err) {
    return res.status(500).json(errorResponse("Failed to fetch template", "GET_TEMPLATE_FAILED", err.message));
  }
};

const create = async (req, res) => {
  try {
    const tpl = await templateService.create(req.user.id, req.body);
    return res.status(201).json(successResponse("Template created", tpl));
  } catch (err) {
    return res.status(500).json(errorResponse("Failed to create template", "CREATE_TEMPLATE_FAILED", err.message));
  }
};

const update = async (req, res) => {
  try {
    const tpl = await templateService.update(req.user.id, req.params.id, req.body);
    if (!tpl) return res.status(404).json(errorResponse("Template not found", "TEMPLATE_NOT_FOUND"));
    return res.status(200).json(successResponse("Template updated", tpl));
  } catch (err) {
    return res.status(500).json(errorResponse("Failed to update template", "UPDATE_TEMPLATE_FAILED", err.message));
  }
};

const remove = async (req, res) => {
  try {
    const tpl = await templateService.remove(req.user.id, req.params.id);
    if (!tpl) return res.status(404).json(errorResponse("Template not found", "TEMPLATE_NOT_FOUND"));
    return res.status(200).json(successResponse("Template deleted", { id: req.params.id }));
  } catch (err) {
    return res.status(500).json(errorResponse("Failed to delete template", "DELETE_TEMPLATE_FAILED", err.message));
  }
};

const duplicate = async (req, res) => {
  try {
    const tpl = await templateService.duplicate(req.user.id, req.params.id);
    if (!tpl) return res.status(404).json(errorResponse("Template not found", "TEMPLATE_NOT_FOUND"));
    return res.status(201).json(successResponse("Template duplicated", tpl));
  } catch (err) {
    return res.status(500).json(errorResponse("Failed to duplicate template", "DUPLICATE_TEMPLATE_FAILED", err.message));
  }
};

const toggleFavorite = async (req, res) => {
  try {
    const tpl = await templateService.toggleFavorite(req.user.id, req.params.id);
    if (!tpl) return res.status(404).json(errorResponse("Template not found", "TEMPLATE_NOT_FOUND"));
    return res.status(200).json(successResponse("Favorite toggled", tpl));
  } catch (err) {
    return res.status(500).json(errorResponse("Failed to toggle favorite", "TOGGLE_FAVORITE_FAILED", err.message));
  }
};

module.exports = { list, getOne, create, update, remove, duplicate, toggleFavorite };

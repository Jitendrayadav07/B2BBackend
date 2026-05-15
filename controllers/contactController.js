const contactService = require("../services/contactService");
const { successResponse, errorResponse } = require("../utils/responseFormatter");

const list = async (req, res) => {
  try {
    const result = await contactService.listForUser(req.user.id, req.query);
    const stats = await contactService.statsForUser(req.user.id);
    return res.status(200).json(successResponse("Contacts fetched", { ...result, stats }));
  } catch (err) {
    return res.status(500).json(errorResponse("Failed to fetch contacts", "LIST_CONTACTS_FAILED", err.message));
  }
};

const getOne = async (req, res) => {
  try {
    const c = await contactService.getById(req.user.id, req.params.id);
    if (!c) return res.status(404).json(errorResponse("Contact not found", "CONTACT_NOT_FOUND"));
    return res.status(200).json(successResponse("Contact fetched", c));
  } catch (err) {
    return res.status(500).json(errorResponse("Failed to fetch contact", "GET_CONTACT_FAILED", err.message));
  }
};

const create = async (req, res) => {
  try {
    const c = await contactService.create(req.user.id, req.body);
    return res.status(201).json(successResponse("Contact created", c));
  } catch (err) {
    if (err?.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json(errorResponse("Email already in your contacts", "CONTACT_DUPLICATE"));
    }
    return res.status(500).json(errorResponse("Failed to create contact", "CREATE_CONTACT_FAILED", err.message));
  }
};

const update = async (req, res) => {
  try {
    const c = await contactService.update(req.user.id, req.params.id, req.body);
    if (!c) return res.status(404).json(errorResponse("Contact not found", "CONTACT_NOT_FOUND"));
    return res.status(200).json(successResponse("Contact updated", c));
  } catch (err) {
    return res.status(500).json(errorResponse("Failed to update contact", "UPDATE_CONTACT_FAILED", err.message));
  }
};

const remove = async (req, res) => {
  try {
    const c = await contactService.remove(req.user.id, req.params.id);
    if (!c) return res.status(404).json(errorResponse("Contact not found", "CONTACT_NOT_FOUND"));
    return res.status(200).json(successResponse("Contact deleted", { id: req.params.id }));
  } catch (err) {
    return res.status(500).json(errorResponse("Failed to delete contact", "DELETE_CONTACT_FAILED", err.message));
  }
};

const bulkImport = async (req, res) => {
  try {
    const result = await contactService.bulkImport(req.user.id, req.body.contacts);
    return res.status(201).json(successResponse("Contacts imported", result));
  } catch (err) {
    return res.status(500).json(errorResponse("Failed to import contacts", "BULK_IMPORT_FAILED", err.message));
  }
};

const bulkAction = async (req, res) => {
  try {
    const result = await contactService.bulkAction(req.user.id, req.body);
    return res.status(200).json(successResponse("Bulk action complete", result));
  } catch (err) {
    return res.status(500).json(errorResponse("Failed to run bulk action", "BULK_ACTION_FAILED", err.message));
  }
};

module.exports = { list, getOne, create, update, remove, bulkImport, bulkAction };

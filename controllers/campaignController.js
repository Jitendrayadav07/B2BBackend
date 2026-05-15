const campaignService = require("../services/campaignService");
const contactService = require("../services/contactService");
const mailerService = require("../services/mailerService");
const { successResponse, errorResponse } = require("../utils/responseFormatter");

const list = async (req, res) => {
  try {
    const result = await campaignService.listForUser(req.user.id, req.query);
    return res.status(200).json(successResponse("Campaigns fetched", result));
  } catch (err) {
    return res
      .status(500)
      .json(errorResponse("Failed to fetch campaigns", "LIST_CAMPAIGNS_FAILED", err.message));
  }
};

const getOne = async (req, res) => {
  try {
    const campaign = await campaignService.getById(req.user.id, req.params.id);
    if (!campaign) {
      return res.status(404).json(errorResponse("Campaign not found", "CAMPAIGN_NOT_FOUND"));
    }
    return res.status(200).json(successResponse("Campaign fetched", campaign));
  } catch (err) {
    return res
      .status(500)
      .json(errorResponse("Failed to fetch campaign", "GET_CAMPAIGN_FAILED", err.message));
  }
};

const create = async (req, res) => {
  try {
    const campaign = await campaignService.create(req.user.id, req.body);

    if (campaign.status === "sent") {
      const contacts = await contactService.subscribedForUser(req.user.id);
      const result = await mailerService.sendCampaign({ campaign, contacts });

      const totalAttempts = result.sent + result.failed;
      const bounceRate = totalAttempts > 0
        ? Math.round((result.failed / totalAttempts) * 1000) / 10
        : 0;

      await campaign.update({
        recipients_count: result.sent,
        bounce_rate: bounceRate,
        sent_at: campaign.sent_at || new Date(),
      });

      return res.status(201).json(
        successResponse(
          result.sent > 0
            ? `Campaign sent to ${result.sent} ${result.sent === 1 ? "contact" : "contacts"}`
            : "Campaign created but no emails were delivered",
          {
            ...campaign.toJSON(),
            delivery: {
              sent: result.sent,
              failed: result.failed,
              previews: result.previews || [],
              errors: result.errors || [],
              ethereal: !!result.ethereal,
            },
          }
        )
      );
    }

    return res.status(201).json(successResponse("Campaign created", campaign));
  } catch (err) {
    return res
      .status(500)
      .json(errorResponse("Failed to create campaign", "CREATE_CAMPAIGN_FAILED", err.message));
  }
};

const update = async (req, res) => {
  try {
    const campaign = await campaignService.update(req.user.id, req.params.id, req.body);
    if (!campaign) {
      return res.status(404).json(errorResponse("Campaign not found", "CAMPAIGN_NOT_FOUND"));
    }
    return res.status(200).json(successResponse("Campaign updated", campaign));
  } catch (err) {
    return res
      .status(500)
      .json(errorResponse("Failed to update campaign", "UPDATE_CAMPAIGN_FAILED", err.message));
  }
};

const remove = async (req, res) => {
  try {
    const campaign = await campaignService.remove(req.user.id, req.params.id);
    if (!campaign) {
      return res.status(404).json(errorResponse("Campaign not found", "CAMPAIGN_NOT_FOUND"));
    }
    return res.status(200).json(successResponse("Campaign deleted", { id: req.params.id }));
  } catch (err) {
    return res
      .status(500)
      .json(errorResponse("Failed to delete campaign", "DELETE_CAMPAIGN_FAILED", err.message));
  }
};

const duplicate = async (req, res) => {
  try {
    const campaign = await campaignService.duplicate(req.user.id, req.params.id);
    if (!campaign) {
      return res.status(404).json(errorResponse("Campaign not found", "CAMPAIGN_NOT_FOUND"));
    }
    return res.status(201).json(successResponse("Campaign duplicated", campaign));
  } catch (err) {
    return res
      .status(500)
      .json(errorResponse("Failed to duplicate campaign", "DUPLICATE_CAMPAIGN_FAILED", err.message));
  }
};

module.exports = { list, getOne, create, update, remove, duplicate };

const analyticsService = require("../services/analyticsService");
const { successResponse, errorResponse } = require("../utils/responseFormatter");

const dashboard = async (req, res) => {
  try {
    const userId = req.user.id;
    const [overview, recent] = await Promise.all([
      analyticsService.overview(userId),
      analyticsService.recentCampaignPerformance(userId),
    ]);
    return res.status(200).json(
      successResponse("Analytics dashboard fetched", {
        overview,
        performanceSeries: analyticsService.performanceSeries(userId, 7),
        deviceBreakdown: analyticsService.deviceBreakdown(userId),
        geoBreakdown: analyticsService.geoBreakdown(userId),
        heatmap: analyticsService.engagementHeatmap(userId),
        recentCampaigns: recent,
      })
    );
  } catch (err) {
    return res
      .status(500)
      .json(errorResponse("Failed to fetch analytics", "ANALYTICS_FAILED", err.message));
  }
};

const heatmap = async (req, res) => {
  try {
    return res
      .status(200)
      .json(successResponse("Heatmap fetched", analyticsService.engagementHeatmap(req.user.id)));
  } catch (err) {
    return res
      .status(500)
      .json(errorResponse("Failed to fetch heatmap", "HEATMAP_FAILED", err.message));
  }
};

module.exports = { dashboard, heatmap };

const express = require("express");
const router = express.Router();
const controller = require("../controllers/analyticsController");
const { requireAuth } = require("../middlewares/authMiddleware");

router.use(requireAuth);

router.get("/", controller.dashboard);
router.get("/heatmap", controller.heatmap);

module.exports = router;

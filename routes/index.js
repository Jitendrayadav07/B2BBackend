const express = require("express");
const router = express.Router();

const roleRoutes = require("./role");
const authRoutes = require("./auth");
const campaignRoutes = require("./campaign");
const templateRoutes = require("./template");
const contactRoutes = require("./contact");
const analyticsRoutes = require("./analytics");

router.use("/role", roleRoutes);
router.use("/auth", authRoutes);
router.use("/campaigns", campaignRoutes);
router.use("/templates", templateRoutes);
router.use("/contacts", contactRoutes);
router.use("/analytics", analyticsRoutes);

module.exports = router;

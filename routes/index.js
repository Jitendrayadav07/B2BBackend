const express = require("express");
const router = express.Router();

const roleRoutes = require("./role");

router.use("/role", roleRoutes);

module.exports = router;

const express = require("express");
const router = express.Router();
const controller = require("../controllers/campaignController");
const validate = require("../middlewares/validateRequest");
const { requireAuth } = require("../middlewares/authMiddleware");
const {
  listQuerySchema,
  idParamSchema,
  createSchema,
  updateSchema,
} = require("../validations/campaignValidations");

router.use(requireAuth);

router.get("/", validate(listQuerySchema, "query"), controller.list);
router.get("/:id", validate(idParamSchema, "params"), controller.getOne);
router.post("/", validate(createSchema, "body"), controller.create);
router.put(
  "/:id",
  validate(idParamSchema, "params"),
  validate(updateSchema, "body"),
  controller.update
);
router.delete("/:id", validate(idParamSchema, "params"), controller.remove);
router.post("/:id/duplicate", validate(idParamSchema, "params"), controller.duplicate);

module.exports = router;

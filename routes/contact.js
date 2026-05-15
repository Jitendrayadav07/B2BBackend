const express = require("express");
const router = express.Router();
const controller = require("../controllers/contactController");
const validate = require("../middlewares/validateRequest");
const { requireAuth } = require("../middlewares/authMiddleware");
const {
  listQuerySchema,
  idParamSchema,
  createSchema,
  updateSchema,
  bulkSchema,
  bulkActionSchema,
} = require("../validations/contactValidations");

router.use(requireAuth);

router.get("/", validate(listQuerySchema, "query"), controller.list);
router.get("/:id", validate(idParamSchema, "params"), controller.getOne);
router.post("/", validate(createSchema, "body"), controller.create);
router.post("/bulk-import", validate(bulkSchema, "body"), controller.bulkImport);
router.post("/bulk-action", validate(bulkActionSchema, "body"), controller.bulkAction);
router.put(
  "/:id",
  validate(idParamSchema, "params"),
  validate(updateSchema, "body"),
  controller.update
);
router.delete("/:id", validate(idParamSchema, "params"), controller.remove);

module.exports = router;

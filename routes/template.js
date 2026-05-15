const express = require("express");
const router = express.Router();
const controller = require("../controllers/templateController");
const validate = require("../middlewares/validateRequest");
const { requireAuth } = require("../middlewares/authMiddleware");
const {
  listQuerySchema,
  idParamSchema,
  createSchema,
  updateSchema,
} = require("../validations/templateValidations");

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
router.post("/:id/favorite", validate(idParamSchema, "params"), controller.toggleFavorite);

module.exports = router;

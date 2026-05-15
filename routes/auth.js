const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const validateRequest = require("../middlewares/validateRequest");
const { requireAuth } = require("../middlewares/authMiddleware");
const {
  signupSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  updateProfileSchema,
} = require("../validations/authValidations");

/**
 * @swagger
 * /api/auth/signup:
 *   post:
 *     tags: [Auth]
 *     summary: Create a new account
 */
router.post("/signup", validateRequest(signupSchema, "body"), authController.signup);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Log in with email + password
 */
router.post("/login", validateRequest(loginSchema, "body"), authController.login);

/**
 * @swagger
 * /api/auth/forgot-password:
 *   post:
 *     tags: [Auth]
 *     summary: Request a password reset token
 */
router.post(
  "/forgot-password",
  validateRequest(forgotPasswordSchema, "body"),
  authController.forgotPassword
);

/**
 * @swagger
 * /api/auth/reset-password:
 *   post:
 *     tags: [Auth]
 *     summary: Reset password using a reset token
 */
router.post(
  "/reset-password",
  validateRequest(resetPasswordSchema, "body"),
  authController.resetPassword
);

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     tags: [Auth]
 *     summary: Get the current user profile
 *     security:
 *       - bearerAuth: []
 */
router.get("/me", requireAuth, authController.me);

/**
 * @swagger
 * /api/auth/me:
 *   put:
 *     tags: [Auth]
 *     summary: Update the current user profile
 *     security:
 *       - bearerAuth: []
 */
router.put(
  "/me",
  requireAuth,
  validateRequest(updateProfileSchema, "body"),
  authController.updateMe
);

module.exports = router;

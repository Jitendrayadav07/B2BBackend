const authService = require("../services/authService");
const { successResponse, errorResponse } = require("../utils/responseFormatter");

const signup = async (req, res) => {
  try {
    const { user, token } = await authService.signup(req.body);
    return res
      .status(201)
      .json(successResponse("Signed up successfully", { user, token }));
  } catch (err) {
    return res
      .status(err.status || 500)
      .json(errorResponse(err.message, err.code || "SIGNUP_FAILED"));
  }
};

const login = async (req, res) => {
  try {
    const { user, token } = await authService.login(req.body);
    return res
      .status(200)
      .json(successResponse("Logged in successfully", { user, token }));
  } catch (err) {
    return res
      .status(err.status || 500)
      .json(errorResponse(err.message, err.code || "LOGIN_FAILED"));
  }
};

const me = async (req, res) => {
  try {
    const user = await authService.getUserById(req.user.id);
    if (!user) {
      return res.status(404).json(errorResponse("User not found", "USER_NOT_FOUND"));
    }
    return res.status(200).json(successResponse("Profile fetched", { user }));
  } catch (err) {
    return res.status(500).json(errorResponse("Failed to fetch profile", "ME_FAILED", err.message));
  }
};

const updateMe = async (req, res) => {
  try {
    const user = await authService.updateProfile(req.user.id, req.body);
    if (!user) {
      return res.status(404).json(errorResponse("User not found", "USER_NOT_FOUND"));
    }
    return res.status(200).json(successResponse("Profile updated", { user }));
  } catch (err) {
    return res.status(500).json(errorResponse("Failed to update profile", "UPDATE_PROFILE_FAILED", err.message));
  }
};

const forgotPassword = async (req, res) => {
  try {
    const result = await authService.requestPasswordReset(req.body.email);
    // In dev we return the token so the user can test the flow without an SMTP setup.
    return res
      .status(200)
      .json(successResponse("If the email exists, a reset link has been sent", result));
  } catch (err) {
    return res
      .status(500)
      .json(errorResponse("Failed to request reset", "FORGOT_PASSWORD_FAILED", err.message));
  }
};

const resetPassword = async (req, res) => {
  try {
    await authService.resetPassword(req.body);
    return res.status(200).json(successResponse("Password reset successful"));
  } catch (err) {
    return res
      .status(err.status || 500)
      .json(errorResponse(err.message, err.code || "RESET_PASSWORD_FAILED"));
  }
};

module.exports = {
  signup,
  login,
  me,
  updateMe,
  forgotPassword,
  resetPassword,
};

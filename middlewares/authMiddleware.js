const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../config/jwtTokenKey");
const { errorResponse } = require("../utils/responseFormatter");

function extractToken(req) {
  const header = req.headers.authorization || "";
  if (header.startsWith("Bearer ")) return header.slice(7);
  return null;
}

function requireAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res
      .status(401)
      .json(errorResponse("Authentication required", "AUTH_REQUIRED"));
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res
      .status(401)
      .json(errorResponse("Invalid or expired token", "AUTH_INVALID"));
  }
}

module.exports = { requireAuth };

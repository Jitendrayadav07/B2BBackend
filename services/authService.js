const bcrypt = require("bcrypt");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { JWT_SECRET } = require("../config/jwtTokenKey");

const SALT_ROUNDS = 10;
const TOKEN_EXPIRES_IN = "7d";
const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, {
    expiresIn: TOKEN_EXPIRES_IN,
  });
}

function publicUser(user) {
  const u = user.toJSON ? user.toJSON() : user;
  delete u.password;
  delete u.reset_token;
  delete u.reset_token_expires;
  return u;
}

async function signup(payload) {
  const existing = await User.findOne({ where: { email: payload.email } });
  if (existing) {
    const err = new Error("Email already in use");
    err.code = "EMAIL_TAKEN";
    err.status = 409;
    throw err;
  }
  const hashed = await bcrypt.hash(payload.password, SALT_ROUNDS);
  const user = await User.create({ ...payload, password: hashed });
  const token = signToken(user);
  return { user: publicUser(user), token };
}

async function login({ email, password }) {
  const user = await User.scope("withPassword").findOne({ where: { email } });
  if (!user) {
    const err = new Error("Invalid credentials");
    err.code = "INVALID_CREDENTIALS";
    err.status = 401;
    throw err;
  }
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) {
    const err = new Error("Invalid credentials");
    err.code = "INVALID_CREDENTIALS";
    err.status = 401;
    throw err;
  }
  const token = signToken(user);
  return { user: publicUser(user), token };
}

async function getUserById(id) {
  return User.findByPk(id);
}

async function updateProfile(id, patch) {
  const user = await User.findByPk(id);
  if (!user) return null;
  await user.update(patch);
  return user;
}

async function requestPasswordReset(email) {
  const user = await User.scope("withPassword").findOne({ where: { email } });
  // Always succeed — don't leak existence
  if (!user) return { token: null };
  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + RESET_TOKEN_TTL_MS);
  await user.update({ reset_token: token, reset_token_expires: expires });
  // In a real app we'd email this. We return it here for dev/testing.
  return { token };
}

async function resetPassword({ token, password }) {
  const user = await User.scope("withPassword").findOne({
    where: { reset_token: token },
  });
  if (!user || !user.reset_token_expires || user.reset_token_expires < new Date()) {
    const err = new Error("Reset token invalid or expired");
    err.code = "RESET_TOKEN_INVALID";
    err.status = 400;
    throw err;
  }
  const hashed = await bcrypt.hash(password, SALT_ROUNDS);
  await user.update({ password: hashed, reset_token: null, reset_token_expires: null });
  return publicUser(user);
}

module.exports = {
  signup,
  login,
  getUserById,
  updateProfile,
  requestPasswordReset,
  resetPassword,
  publicUser,
  signToken,
};

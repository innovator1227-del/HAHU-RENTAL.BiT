import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import { generateAccessToken } from "../utils/generateToken.js";

export const authService = {
  async register({ fullName, email, password, phone }) {
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      throw ApiError.conflict("An account with this email address already exists.");
    }

    // Security rule: public registration ALWAYS creates a normal "user" account
    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password,
      phone: phone?.trim() || "",
      role: "user",
    });

    const token = generateAccessToken(user);
    return { user, token };
  },

  async login({ email, password, expectedRole }) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select("+password");

    if (!user) {
      throw ApiError.unauthorized("Invalid email or password.");
    }

    if (!user.isActive) {
      throw ApiError.forbidden("Your account has been deactivated. Contact support.");
    }

    const passwordMatches = await user.comparePassword(password);
    if (!passwordMatches) {
      throw ApiError.unauthorized("Invalid email or password.");
    }

    if (expectedRole && user.role !== expectedRole) {
      throw ApiError.forbidden(
        expectedRole === "admin"
          ? "This account does not have administrator privileges."
          : "Administrator accounts must sign in through the Admin Login portal."
      );
    }

    user.lastLoginAt = new Date();
    await user.save({ validateBeforeSave: false });

    const token = generateAccessToken(user);
    return { user, token };
  },

  async changePassword(userId, { currentPassword, newPassword }) {
    const user = await User.findById(userId).select("+password");
    if (!user) {
      throw ApiError.notFound("User not found.");
    }

    const matches = await user.comparePassword(currentPassword);
    if (!matches) {
      throw ApiError.badRequest("Current password is incorrect.");
    }

    if (currentPassword === newPassword) {
      throw ApiError.badRequest("New password must be different from your current password.");
    }

    user.password = newPassword;
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    const token = generateAccessToken(user);
    return { user, token };
  },

  async invalidateSessions(userId) {
    await User.findByIdAndUpdate(userId, { $inc: { tokenVersion: 1 } });
  },
};

export default authService;

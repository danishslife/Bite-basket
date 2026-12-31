// server/controllers/authController.js
import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";
import {
  joinDisplayName,
  namePartsFromUser,
  splitDisplayName,
} from "../utils/userName.js";
import { normalizeImage } from "../utils/recipePayload.js";

const publicAuthUser = (user) => {
  const parts = namePartsFromUser(user);
  return {
    _id: user._id,
    name: user.name,
    firstName: parts.firstName,
    lastName: parts.lastName,
    email: user.email,
    avatar: user.avatar || "",
    bookmarks: user.bookmarks,
  };
};

/**
 * Register a new user
 * @route   POST /api/auth/register
 * @method  POST
 * @access  Public
 */
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: "User already exists" });
    }

    const parts = splitDisplayName(name);
    const displayName = joinDisplayName(parts.firstName, parts.lastName) || name.trim();
    const user = await User.create({
      name: displayName,
      firstName: parts.firstName,
      lastName: parts.lastName,
      email,
      password,
    });

    generateToken(res, user._id);

    return res.status(201).json(publicAuthUser(user));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * Authenticate a user and set a token cookie
 * @route   POST /api/auth/login
 * @method  POST
 * @access  Public
 */
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      generateToken(res, user._id);

      return res.status(200).json(publicAuthUser(user));
    }

    return res.status(401).json({ message: "Invalid email or password" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * Log out a user by clearing the token cookie
 * @route   POST /api/auth/logout
 * @method  POST
 * @access  Public
 */
const logoutUser = async (req, res) => {
  try {
    res.cookie("jwt", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
      expires: new Date(0),
    });
    return res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * Get the authenticated user's profile
 * @route   GET /api/auth/profile
 * @method  GET
 * @access  Private
 */
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate("bookmarks");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json(publicAuthUser(user));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * Update name and/or password
 * @route   PUT /api/auth/profile
 * @method  PUT
 * @access  Private
 */
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const hasFirst = Object.prototype.hasOwnProperty.call(req.body, "firstName");
    const hasLast = Object.prototype.hasOwnProperty.call(req.body, "lastName");
    const hasAvatar = Object.prototype.hasOwnProperty.call(req.body, "avatar");
    const newPassword =
      typeof req.body.newPassword === "string" ? req.body.newPassword : "";
    const currentPassword =
      typeof req.body.currentPassword === "string" ? req.body.currentPassword : "";

    if (!hasFirst && !hasLast && !hasAvatar && !newPassword) {
      return res.status(400).json({ message: "Nothing to update" });
    }

    if (hasAvatar) {
      try {
        user.avatar = normalizeImage(req.body.avatar) || "";
      } catch (error) {
        return res.status(400).json({ message: error.message });
      }
    }

    if (hasFirst || hasLast) {
      const currentParts = namePartsFromUser(user);
      const firstName = hasFirst
        ? String(req.body.firstName || "").trim()
        : currentParts.firstName;
      const lastName = hasLast
        ? String(req.body.lastName || "").trim()
        : currentParts.lastName;
      const displayName = joinDisplayName(firstName, lastName);

      if (!displayName) {
        return res.status(400).json({ message: "First name is required" });
      }

      user.firstName = firstName;
      user.lastName = lastName;
      user.name = displayName;
    }

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ message: "Current password is required" });
      }
      const matches = await user.matchPassword(currentPassword);
      if (!matches) {
        return res.status(401).json({ message: "Current password is incorrect" });
      }
      user.password = newPassword;
    }

    await user.save();
    const populated = await User.findById(user._id).populate("bookmarks");
    return res.status(200).json(publicAuthUser(populated));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export { registerUser, loginUser, logoutUser, getUserProfile, updateUserProfile };

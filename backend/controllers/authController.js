const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const { createUser, authenticateUser, getUserByEmail, getUserById, updateUsername, updatePassword, resetUserPassword, createResetToken, verifyResetTokenExists, deleteResetToken, sendResetEmail } = require("../services/authService");
const { jwtSecret, jwtExpiresIn, isProduction } = require("../config");
const { validate, signupSchema, signinSchema, updateProfileSchema, changePasswordSchema } = require("../utils/validation");

function getCookieOptions() {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    maxAge: 2 * 60 * 60 * 1000, // 2 hours
  };
}

function createToken(user) {
  const payload = { id: user.id, email: user.email, username: user.username };
  return jwt.sign(payload, jwtSecret, { expiresIn: jwtExpiresIn });
}

async function signup(req, res) {
  const { data, error } = validate(signupSchema, req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  try {
    const existingUser = await getUserByEmail(data.email);
    if (existingUser) {
      return res.status(409).json({ error: "An account with that email already exists." });
    }

    const user = await createUser(data);
    const token = createToken(user);

    res.cookie("token", token, getCookieOptions());

    return res.status(201).json({ user: { id: user.id, username: user.username, email: user.email } });
  } catch (err) {
    console.error("Signup error:", err);
    return res.status(500).json({ error: "Failed to create account." });
  }
}

async function signin(req, res) {
  const { data, error } = validate(signinSchema, req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  try {
    const user = await authenticateUser(data.email, data.password);
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const token = createToken(user);
    res.cookie("token", token, getCookieOptions());

    return res.status(200).json({ user: { id: user.id, username: user.username, email: user.email } });
  } catch (err) {
    console.error("Signin error:", err);
    return res.status(500).json({ error: "Failed to sign in." });
  }
}

function toPublicUser(user) {
  return { id: user.id, username: user.username, email: user.email, createdAt: user.createdAt };
}

async function profile(req, res) {
  try {
    const user = await getUserById(req.user.id);
    if (!user) {
      return res.status(401).json({ error: "Account no longer exists." });
    }
    return res.status(200).json({ user: toPublicUser(user) });
  } catch (err) {
    console.error("Profile error:", err);
    return res.status(500).json({ error: "Failed to load profile." });
  }
}

async function updateProfile(req, res) {
  const { data, error } = validate(updateProfileSchema, req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  try {
    await updateUsername(req.user.id, data.username);
    const user = await getUserById(req.user.id);
    if (!user) {
      return res.status(401).json({ error: "Account no longer exists." });
    }

    // The JWT carries the username, so reissue it to keep the session in sync.
    res.cookie("token", createToken(user), getCookieOptions());
    return res.status(200).json({ user: toPublicUser(user) });
  } catch (err) {
    console.error("Update profile error:", err);
    return res.status(500).json({ error: "Failed to update profile." });
  }
}

async function changePassword(req, res) {
  const { data, error } = validate(changePasswordSchema, req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  try {
    const user = await getUserById(req.user.id);
    if (!user) {
      return res.status(401).json({ error: "Account no longer exists." });
    }

    const isMatch = await bcrypt.compare(data.currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: "Current password is incorrect." });
    }

    await updatePassword(user.id, data.newPassword);
    return res.status(200).json({ message: "Password changed successfully." });
  } catch (err) {
    console.error("Change password error:", err);
    return res.status(500).json({ error: "Failed to change password." });
  }
}

function logout(req, res) {
  const { maxAge, ...clearOptions } = getCookieOptions();
  res.clearCookie("token", clearOptions);
  return res.status(200).json({ message: "Logged out successfully." });
}

async function forgotPassword(req, res) {
  const { email } = req.body;

  if (!email || typeof email !== "string") {
    return res.status(400).json({ error: "Email is required." });
  }

  try {
    const user = await getUserByEmail(email);
    if (!user) {
      // Don't reveal if email exists
      return res.status(200).json({ message: "If that email exists, we sent a reset link." });
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await createResetToken(token, user.id, expiresAt);

    // Send email (non-blocking - don't wait)
    sendResetEmail(email, token).then((sent) => {
      if (!sent) {
        console.warn(`Failed to send reset email to ${email}, but token created`);
      }
    });

    return res.status(200).json({ message: "If that email exists, we sent a reset link." });
  } catch (err) {
    console.error("Forgot password error:", err);
    return res.status(500).json({ error: "Failed to process password reset." });
  }
}

async function verifyResetToken(req, res) {
  const { token } = req.body;

  if (!token || typeof token !== "string") {
    return res.status(400).json({ error: "Token is required." });
  }

  try {
    const isValid = await verifyResetTokenExists(token);
    if (!isValid) {
      return res.status(401).json({ error: "Invalid or expired token." });
    }

    return res.status(200).json({ message: "Token is valid." });
  } catch (err) {
    console.error("Verify reset token error:", err);
    return res.status(500).json({ error: "Failed to verify token." });
  }
}

async function resetPassword(req, res) {
  const { token, password } = req.body;

  if (!token || !password) {
    return res.status(400).json({ error: "Token and password are required." });
  }

  if (password.length < 8) {
    return res.status(400).json({ error: "Password must be at least 8 characters." });
  }

  try {
    const isValid = await verifyResetTokenExists(token);
    if (!isValid) {
      return res.status(401).json({ error: "Invalid or expired token." });
    }

    // Reset password and delete token
    await resetUserPassword(token, password);
    await deleteResetToken(token);

    return res.status(200).json({ message: "Password reset successfully." });
  } catch (err) {
    console.error("Reset password error:", err);
    return res.status(500).json({ error: "Failed to reset password." });
  }
}

module.exports = { signup, signin, logout, profile, updateProfile, changePassword, forgotPassword, verifyResetToken, resetPassword };

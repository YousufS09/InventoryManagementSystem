const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");
const { getPool } = require("../db");
const emailConfig = require("../config/emailConfig");

const SALT_ROUNDS = 10;

async function getUserByEmail(email) {
  const pool = getPool();
  const [rows] = await pool.query(
    "SELECT id, username, email, password, createdAt FROM `user` WHERE email = ? LIMIT 1",
    [email.toLowerCase()]
  );

  return rows.length > 0 ? rows[0] : null;
}

async function createUser({ username, email, password }) {
  const pool = getPool();
  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
  const createdAt = new Date();

  const [result] = await pool.query(
    "INSERT INTO `user` (username, email, password, createdAt) VALUES (?, ?, ?, ?)",
    [username, email.toLowerCase(), hashedPassword, createdAt]
  );

  return {
    id: result.insertId,
    username,
    email: email.toLowerCase(),
    createdAt,
  };
}

async function authenticateUser(email, password) {
  const user = await getUserByEmail(email);
  if (!user) {
    return null;
  }

  const isMatch = await bcrypt.compare(password, user.password);
  return isMatch ? user : null;
}

async function getUserById(id) {
  const pool = getPool();
  const [rows] = await pool.query(
    "SELECT id, username, email, password, createdAt FROM `user` WHERE id = ? LIMIT 1",
    [id]
  );

  return rows.length > 0 ? rows[0] : null;
}

async function updateUsername(id, username) {
  const pool = getPool();
  await pool.query("UPDATE `user` SET username = ? WHERE id = ?", [username, id]);
}

async function updatePassword(id, newPassword) {
  const pool = getPool();
  const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await pool.query("UPDATE `user` SET password = ? WHERE id = ?", [hashedPassword, id]);
}

async function createResetToken(token, userId, expiresAt) {
  const pool = getPool();
  await pool.query(
    "INSERT INTO password_reset_tokens (token, user_id, expires_at) VALUES (?, ?, ?)",
    [token, userId, expiresAt]
  );
}

async function verifyResetTokenExists(token) {
  const pool = getPool();
  const [rows] = await pool.query(
    "SELECT user_id FROM password_reset_tokens WHERE token = ? AND expires_at > NOW() LIMIT 1",
    [token]
  );

  return rows.length > 0;
}

async function deleteResetToken(token) {
  const pool = getPool();
  await pool.query("DELETE FROM password_reset_tokens WHERE token = ?", [token]);
}

async function resetUserPassword(token, newPassword) {
  const pool = getPool();

  // Get user_id from reset token
  const [tokenRows] = await pool.query(
    "SELECT user_id FROM password_reset_tokens WHERE token = ? AND expires_at > NOW() LIMIT 1",
    [token]
  );

  if (tokenRows.length === 0) {
    throw new Error("Invalid or expired token");
  }

  const userId = tokenRows[0].user_id;
  const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);

  await pool.query(
    "UPDATE `user` SET password = ? WHERE id = ?",
    [hashedPassword, userId]
  );
}

async function sendResetEmail(email, token) {
  try {
    const transporter = nodemailer.createTransport(emailConfig);
    const resetLink = `${process.env.FRONTEND_URL}/reset-password/${token}`;

    await transporter.sendMail({
      to: email,
      subject: "Reset your password",
      html: `
        <h2>Password Reset Request</h2>
        <p>Click the link below to reset your password. This link expires in 1 hour.</p>
        <a href="${resetLink}" style="background: #2563eb; color: white; padding: 10px 20px; border-radius: 8px; text-decoration: none; display: inline-block;">
          Reset Password
        </a>
        <p>Or copy this link: ${resetLink}</p>
        <p>If you didn't request this, ignore this email.</p>
      `,
    });

    return true;
  } catch (err) {
    console.error("Email send failed:", err.message);
    return false;
  }
}

module.exports = {
  getUserByEmail,
  createUser,
  authenticateUser,
  getUserById,
  updateUsername,
  updatePassword,
  createResetToken,
  verifyResetTokenExists,
  deleteResetToken,
  resetUserPassword,
  sendResetEmail,
};

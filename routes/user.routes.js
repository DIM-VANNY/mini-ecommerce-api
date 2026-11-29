const express = require("express");
const router = express.Router();

const pool = require("../config/database");
const authenticate = require("../middleware/auth.middleware");

// get all users
router.get("/users", authenticate, async (req, res) => {
  try {
    // Only admin can get all users
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Access denied. Admin only.",
      });
    }

    const [rows] = await pool.query(
      "SELECT id, name, email, role, created_at FROM users",
    );

    res.status(200).json({
      message: "Users retrieved successfully",
      data: rows,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Database error",
    });
  }
});

// get user by id
router.get("/users/:id", authenticate, async (req, res) => {
  try {
    // Check admin permission
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Access denied. Admin only.",
      });
    }

    const { id } = req.params;

    const [rows] = await pool.query(
      "SELECT id, name, email, role, created_at FROM users WHERE id = ?",
      [id],
    );

    // Check if user exists
    if (rows.length === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      message: "User retrieved successfully",
      data: rows[0],
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Database error",
    });
  }
});

// update user
router.put("/users/:id", authenticate, async (req, res) => {
  try {
    // Only admin can update users
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Access denied. Admin only.",
      });
    }

    const { id } = req.params;
    const { name, email, role } = req.body;

    // Check required fields
    if (!name || !email || !role) {
      return res.status(400).json({
        message: "Name, email, and role are required",
      });
    }

    // Validate role
    if (!["admin", "user"].includes(role)) {
      return res.status(400).json({
        message: "Invalid role. Use admin or user.",
      });
    }

    // Check whether user exists
    const [existingUser] = await pool.query(
      "SELECT id FROM users WHERE id = ?",
      [id],
    );

    if (existingUser.length === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Update user
    await pool.query(
      "UPDATE users SET name = ?, email = ?, role = ? WHERE id = ?",
      [name, email, role, id],
    );

    res.status(200).json({
      message: "User updated successfully",
    });
  } catch (error) {
    console.error(error);

    // Duplicate email
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "Email already exists",
      });
    }

    res.status(500).json({
      message: "Database error",
    });
  }
});

// delete user
router.delete("/users/:id", authenticate, async (req, res) => {
  try {
    // Only admin can delete users
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Access denied. Admin only.",
      });
    }

    const { id } = req.params;

    // Check whether user exists
    const [existingUser] = await pool.query(
      "SELECT id FROM users WHERE id = ?",
      [id],
    );

    if (existingUser.length === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Delete user
    await pool.query("DELETE FROM users WHERE id = ?", [id]);

    res.status(200).json({
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Database error",
    });
  }
});

// get profile
router.get("/profile", authenticate, async (req, res) => {
  try {
    const userId = req.user.id;

    const [rows] = await pool.query(
      "SELECT id, name, email, role, created_at FROM users WHERE id = ?",
      [userId],
    );

    if (rows.length === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      message: "Profile retrieved successfully",
      data: rows[0],
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Database error",
    });
  }
});

module.exports = router;

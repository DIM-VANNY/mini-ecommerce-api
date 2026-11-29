const express = require("express");
const router = express.Router();
const pool = require("../config/database");
const authenticate = require("../middleware/auth.middleware");

// Create
router.post("/categories", authenticate, async (req, res) => {
  try {
    // Only admin can create categories
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Access denied. Admin only.",
      });
    }

    const { name, description } = req.body;

    // Validate required field
    if (!name) {
      return res.status(400).json({
        message: "Category name is required",
      });
    }

    // Insert category
    const [result] = await pool.query(
      "INSERT INTO categories (name, description) VALUES (?, ?)",
      [name, description || null],
    );

    res.status(201).json({
      message: "Category created successfully",
      data: {
        id: result.insertId,
        name,
        description: description || null,
      },
    });
  } catch (error) {
    console.error(error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "Category already exists",
      });
    }

    res.status(500).json({
      message: "Database error",
    });
  }
});

// Get
router.get("/categories", authenticate, async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM categories ORDER BY id DESC",
    );

    res.status(200).json({
      message: "Categories retrieved successfully",
      data: rows,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Database error",
    });
  }
});

// Get by Id
router.get("/categories/:id", authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await pool.query("SELECT * FROM categories WHERE id = ?", [
      id,
    ]);

    if (rows.length === 0) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    res.status(200).json({
      message: "Category retrieved successfully",
      data: rows[0],
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Database error",
    });
  }
});

// Update
router.put("/categories/:id", authenticate, async (req, res) => {
  try {
    // Only admin can update categories
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Access denied. Admin only.",
      });
    }

    const { id } = req.params;
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({
        message: "Category name is required",
      });
    }

    // Check whether category exists
    const [existingCategory] = await pool.query(
      "SELECT id FROM categories WHERE id = ?",
      [id],
    );

    if (existingCategory.length === 0) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    // Update category
    await pool.query(
      "UPDATE categories SET name = ?, description = ? WHERE id = ?",
      [name, description || null, id],
    );

    res.status(200).json({
      message: "Category updated successfully",
    });
  } catch (error) {
    console.error(error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "Category name already exists",
      });
    }

    res.status(500).json({
      message: "Database error",
    });
  }
});

// Delete
router.delete("/categories/:id", authenticate, async (req, res) => {
  try {
    // Only admin can delete categories
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Access denied. Admin only.",
      });
    }

    const { id } = req.params;

    // Check whether category exists
    const [existingCategory] = await pool.query(
      "SELECT id FROM categories WHERE id = ?",
      [id],
    );

    if (existingCategory.length === 0) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    // Check whether products belong to this category
    const [products] = await pool.query(
      "SELECT id FROM product WHERE category_id = ?",
      [id],
    );

    if (products.length > 0) {
      return res.status(400).json({
        message: "Cannot delete category because it has products",
      });
    }

    // Delete category
    await pool.query("DELETE FROM categories WHERE id = ?", [id]);

    res.status(200).json({
      message: "Category deleted successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Database error",
    });
  }
});

module.exports = router;

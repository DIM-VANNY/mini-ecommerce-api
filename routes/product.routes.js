const express = require("express");
const router = express.Router();
const pool = require("../config/database");
const authenticate = require("../middleware/auth.middleware");

// Create Product
router.post("/products", authenticate, async (req, res) => {
  try {
    // Only admin can create products
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Access denied. Admin only.",
      });
    }

    const { name, cost, price, category_id, description, stock, image } =
      req.body;

    // Validate required fields
    if (!name || cost == null || price == null || !category_id) {
      return res.status(400).json({
        message: "Name, cost, price, and category_id are required",
      });
    }

    // Check whether category exists
    const [categories] = await pool.query(
      "SELECT id FROM categories WHERE id = ?",
      [category_id],
    );

    if (categories.length === 0) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    // Insert product
    const [result] = await pool.query(
      `INSERT INTO product
      (name, cost, price, category_id, description, stock, image)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        cost,
        price,
        category_id,
        description || null,
        stock ?? 0,
        image || null,
      ],
    );

    res.status(201).json({
      message: "Product created successfully",
      data: {
        id: result.insertId,
        name,
        cost,
        price,
        category_id,
        description: description || null,
        stock: stock ?? 0,
        image: image || null,
      },
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Database error",
    });
  }
});

//  Get all products
router.get("/products", authenticate, async (req, res) => {
  try {
    const { search, category_id } = req.query;

    let sql = `
      SELECT
        p.id,
        p.name,
        p.cost,
        p.price,
        p.category_id,
        p.description,
        p.stock,
        p.image,
        c.name AS category_name
      FROM product p
      LEFT JOIN categories c
      ON p.category_id = c.id
      WHERE 1 = 1
    `;

    let params = [];

    // Search products by name
    if (search) {
      sql += ` AND p.name LIKE ?`;
      params.push(`%${search}%`);
    }

    // Filter products by category
    if (category_id) {
      sql += ` AND p.category_id = ?`;
      params.push(category_id);
    }

    sql += ` ORDER BY p.id DESC`;

    const [rows] = await pool.query(sql, params);

    res.status(200).json({
      message: "Products retrieved successfully",
      data: rows,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Database error",
    });
  }
});

// Get product by id
router.get("/products/:id", authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await pool.query(
      `SELECT
        p.id,
        p.name,
        p.cost,
        p.price,
        p.category_id,
        p.description,
        p.stock,
        p.image,
        c.name AS category_name
      FROM product p
      LEFT JOIN categories c
      ON p.category_id = c.id
      WHERE p.id = ?`,
      [id],
    );

    if (rows.length === 0) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.status(200).json({
      message: "Product retrieved successfully",
      data: rows[0],
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Database error",
    });
  }
});

// Update Product
router.put("/products/:id", authenticate, async (req, res) => {
  try {
    // Only admin can update products
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Access denied. Admin only.",
      });
    }

    const { id } = req.params;

    const { name, cost, price, category_id, description, stock, image } =
      req.body;

    // Validate required fields
    if (!name || cost == null || price == null || !category_id) {
      return res.status(400).json({
        message: "Name, cost, price, and category_id are required",
      });
    }

    // Check whether product exists
    const [existingProduct] = await pool.query(
      "SELECT id FROM product WHERE id = ?",
      [id],
    );

    if (existingProduct.length === 0) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    // Check whether category exists
    const [categories] = await pool.query(
      "SELECT id FROM categories WHERE id = ?",
      [category_id],
    );

    if (categories.length === 0) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    // Update product
    await pool.query(
      `UPDATE product
       SET name = ?, cost = ?, price = ?, category_id = ?,
           description = ?, stock = ?, image = ?
       WHERE id = ?`,
      [
        name,
        cost,
        price,
        category_id,
        description || null,
        stock ?? 0,
        image || null,
        id,
      ],
    );

    res.status(200).json({
      message: "Product updated successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Database error",
    });
  }
});

// Delete Product
router.delete("/products/:id", authenticate, async (req, res) => {
  try {
    // Only admin can delete products
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Access denied. Admin only.",
      });
    }

    const { id } = req.params;

    // Check whether product exists
    const [existingProduct] = await pool.query(
      "SELECT id FROM product WHERE id = ?",
      [id],
    );

    if (existingProduct.length === 0) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    // Delete product
    await pool.query("DELETE FROM product WHERE id = ?", [id]);

    res.status(200).json({
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Database error",
    });
  }
});

module.exports = router;

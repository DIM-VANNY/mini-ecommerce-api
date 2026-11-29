const express = require("express");
// const product = require("./product");
const path = require("path");
const mysql = require("mysql2/promise");
const authRoutes = require("./routes/auth.routes");
const productRoutes = require("./routes/product.routes");
const userRoutes = require("./routes/user.routes");
const categoryRoutes = require("./routes/category.routes");

const app = express();
app.use(express.json());

app.use("/api/v1", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/v1", userRoutes);
app.use("/api/v1", categoryRoutes);

app.use((req, res) => {
  const filePath = path.join(__dirname, "public", "404.html");
  res.sendFile(filePath);
});

app.use((err, req, res, next) => {
  const filePath = path.join(__dirname, "public", "500.html");
  res.sendFile(filePath);
});

app.listen(3000, () => {
  console.log("Server is running on http://localhost:3000");
});

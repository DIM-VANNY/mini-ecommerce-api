
-- =========================================
-- MINI E-COMMERCE API DATABASE
-- Database: sw1_db
-- =========================================

CREATE DATABASE IF NOT EXISTS sw1_db_test
DEFAULT CHARACTER SET utf8mb3
COLLATE utf8mb3_unicode_520_ci;

USE sw1_db;

-- =========================================
-- 1. USERS TABLE
-- =========================================

CREATE TABLE IF NOT EXISTS users (
    id INT NOT NULL AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'user',
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE KEY email (email)
) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb3
COLLATE=utf8mb3_unicode_520_ci;

-- =========================================
-- 2. CATEGORIES TABLE
-- =========================================

CREATE TABLE IF NOT EXISTS categories (
    id INT NOT NULL AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE KEY name (name)
) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb3
COLLATE=utf8mb3_unicode_520_ci;

-- =========================================
-- 3. PRODUCT TABLE
-- =========================================

CREATE TABLE IF NOT EXISTS product (
    id INT NOT NULL AUTO_INCREMENT,
    name VARCHAR(255) DEFAULT NULL,
    cost DECIMAL(10,2) DEFAULT NULL,
    price DECIMAL(10,2) DEFAULT NULL,
    category_id INT DEFAULT NULL,
    description TEXT,
    stock INT DEFAULT 0,
    image VARCHAR(255) DEFAULT NULL,

    PRIMARY KEY (id),
    KEY fk_product_category (category_id),

    CONSTRAINT fk_product_category
    FOREIGN KEY (category_id)
    REFERENCES categories(id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE

) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb3
COLLATE=utf8mb3_unicode_520_ci;


-- =========================================
-- 4. SAMPLE CATEGORIES
-- =========================================

INSERT INTO categories (name, description)
VALUES
('Electronics', 'Electronic devices and accessories'),
('Beverages', 'Drinks and refreshments');

-- =========================================
-- 5. SAMPLE PRODUCTS
-- =========================================

INSERT INTO product
(name, cost, price, category_id, description, stock, image)
VALUES
(
    'Gaming Laptop',
    700.00,
    950.00,
    (SELECT id FROM categories WHERE name = 'Electronics'),
    'High performance gaming laptop',
    10,
    'gaming-laptop.jpg'
),
(
    'Wireless Mouse',
    8.00,
    15.00,
    (SELECT id FROM categories WHERE name = 'Electronics'),
    'Wireless computer mouse',
    25,
    'wireless-mouse.jpg'
),
(
    'Coca-Cola',
    1.00,
    2.00,
    (SELECT id FROM categories WHERE name = 'Beverages'),
    'Refreshing soft drink',
    50,
    'coca-cola.jpg'
),
(
    'Sting',
    0.50,
    1.00,
    (SELECT id FROM categories WHERE name = 'Beverages'),
    'Energy drink',
    40,
    'sting.jpg'
),
(
    'Pepsi',
    0.50,
    1.00,
    (SELECT id FROM categories WHERE name = 'Beverages'),
    'Refreshing cola drink',
    35,
    'pepsi.jpg'
);

INSERT INTO users (name, email, password, role)
VALUES
(
    'Demo Admin',
    'admin.demo@example.com',
    '$2b$10$2Bgq5O7ecqrMhmjFTDcdpeIZsLiw0c9EGmFqNbNhWZ9qZ4A0xB932',
    'admin'
),
(
    'Demo User',
    'user.demo@example.com',
    '$2b$10$2Bgq5O7ecqrMhmjFTDcdpeIZsLiw0c9EGmFqNbNhWZ9qZ4A0xB932',
    'user'
);
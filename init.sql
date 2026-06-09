CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'customer'
);

CREATE TABLE reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_name VARCHAR(100),
    author VARCHAR(50),
    comment TEXT
);

-- Tạo sẵn một tài khoản Admin để mục tiêu SQL Injection là chiếm quyền tài khoản này
INSERT INTO users (username, password, role) VALUES ('admin', 'super_secret_admin_pass', 'admin');
INSERT INTO users (username, password, role) VALUES ('khachhang1', 'khachhang123', 'customer');

-- Tạo sẵn một đánh giá mẫu cho món ăn
INSERT INTO reviews (product_name, author, comment) VALUES ('Burger Phô Mai', 'khachhang1', 'Bánh ngon, giao hàng nhanh!');
-- ============================================================
--  ShopVN - Database Schema & Seed Data
--  Dùng cho đồ án: SQL Injection & XSS Lab
--  CHỈ SỬ DỤNG TRONG MÔI TRƯỜNG LAB/LOCAL
-- ============================================================

DROP DATABASE IF EXISTS shopvn;
CREATE DATABASE shopvn CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE shopvn;

-- ==================== BẢNG USERS ====================
CREATE TABLE users (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    username    VARCHAR(50)  NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,           -- ⚠️ LAB: Lưu plain-text để demo; thực tế PHẢI hash bcrypt
    email       VARCHAR(100),
    full_name   VARCHAR(100),
    role        ENUM('customer', 'admin') DEFAULT 'customer',
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==================== BẢNG CATEGORIES ====================
CREATE TABLE categories (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    description TEXT,
    icon        VARCHAR(50)  DEFAULT '📦'
);

-- ==================== BẢNG PRODUCTS ====================
CREATE TABLE products (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    category_id  INT,
    name         VARCHAR(200) NOT NULL,
    description  TEXT,
    price        DECIMAL(12,0) NOT NULL,
    image_url    VARCHAR(500),
    stock        INT DEFAULT 0,
    rating_avg   DECIMAL(3,1) DEFAULT 5.0,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id)
);

-- ==================== BẢNG COMMENTS ====================
CREATE TABLE comments (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    product_id   INT NOT NULL,
    user_id      INT,
    author_name  VARCHAR(100) DEFAULT 'Khách vãng lai',
    content      TEXT NOT NULL,                 -- ⚠️ LAB: XSS nằm ở đây khi render unescaped
    rating       INT DEFAULT 5,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- ==================== BẢNG ORDERS ====================
CREATE TABLE orders (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    user_id         INT,
    customer_name   VARCHAR(100),
    phone           VARCHAR(20),
    address         TEXT,
    total_price     DECIMAL(12,0),
    status          ENUM('pending','processing','shipped','delivered','cancelled') DEFAULT 'pending',
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==================== BẢNG ORDER_ITEMS ====================
CREATE TABLE order_items (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    order_id    INT NOT NULL,
    product_id  INT NOT NULL,
    product_name VARCHAR(200),
    quantity    INT NOT NULL,
    price       DECIMAL(12,0) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id)
);

-- ============================================================
--  SEED DATA
-- ============================================================

-- Tài khoản người dùng
-- ⚠️ LAB ONLY: Mật khẩu lưu plain-text để demo SQL Injection bypass
INSERT INTO users (username, password, email, full_name, role) VALUES
('admin',       'Admin@2024!',      'admin@shopvn.local',       'Quản Trị Viên',    'admin'),
('nguyenvana',  'khachhang123',     'nguyenvana@gmail.com',     'Nguyễn Văn A',     'customer'),
('tranthib',    'password456',      'tranthib@gmail.com',       'Trần Thị B',       'customer'),
('levanc',      'levanc789',        'levanc@gmail.com',         'Lê Văn C',         'customer');

-- Danh mục sản phẩm
INSERT INTO categories (name, description, icon) VALUES
('Điện thoại',  'Điện thoại thông minh các hãng nổi tiếng',    '📱'),
('Laptop',      'Máy tính xách tay văn phòng và gaming',        '💻'),
('Phụ kiện',    'Tai nghe, sạc, ốp lưng và phụ kiện',          '🎧'),
('Đồng hồ',     'Đồng hồ thời trang và thể thao thông minh',   '⌚');

-- Sản phẩm
INSERT INTO products (category_id, name, description, price, image_url, stock) VALUES
(1, 'iPhone 15 Pro Max 256GB',
 'Điện thoại Apple cao cấp với chip A17 Pro, camera 48MP hệ thống 3 ống kính, thiết kế titan sang trọng. Màn hình Super Retina XDR 6.7 inch, pin 29h video playback.',
 28990000, '/img/iphone15.jpg', 50),

(1, 'Samsung Galaxy S24 Ultra',
 'Flagship Samsung 2024 với S-Pen tích hợp, camera 200MP, màn hình Dynamic AMOLED 2X 6.8 inch 120Hz, RAM 12GB, bộ nhớ 256GB.',
 26990000, '/img/s24ultra.jpg', 30),

(1, 'Xiaomi 14 Pro',
 'Điện thoại Xiaomi cao cấp với Snapdragon 8 Gen 3, sạc nhanh HyperCharge 120W, camera Leica 50MP, màn hình LTPO AMOLED 120Hz.',
 18990000, '/img/xiaomi14.jpg', 40),

(1, 'OPPO Find X7 Ultra',
 'Siêu phẩm OPPO với Hasselblad camera 50MP x4 ống kính, chip Snapdragon 8 Gen 3, sạc SUPERVOOC 100W, thiết kế ceramic cao cấp.',
 22990000, '/img/oppofindx7.jpg', 25),

(2, 'MacBook Air M2 13"',
 'Laptop Apple siêu mỏng nhẹ chỉ 1.24kg, chip M2 mạnh mẽ với CPU 8 nhân, GPU 10 nhân, pin lên đến 18 giờ, màn hình Liquid Retina.',
 27990000, '/img/macbookair.jpg', 20),

(2, 'Dell XPS 15 2024',
 'Laptop Dell cao cấp màn hình OLED 3.5K 60Hz, Intel Core i7-13700H, RAM 16GB DDR5, SSD 512GB NVMe, card rời RTX 4060.',
 35990000, '/img/dellxps15.jpg', 15),

(2, 'Asus ROG Zephyrus G14 2024',
 'Laptop gaming mạnh mẽ với AMD Ryzen 9 8945HS, RTX 4090 16GB, màn hình QHD 165Hz, pin 73Wh, bàn phím RGB per-key.',
 42990000, '/img/rogzephyrus.jpg', 10),

(3, 'AirPods Pro 2nd Gen (USB-C)',
 'Tai nghe không dây Apple với ANC chủ động, chế độ xuyên âm Transparency Mode, âm thanh Spatial Audio 3D, chống nước IP54.',
 5990000, '/img/airpodspro.jpg', 100),

(3, 'Sony WH-1000XM5',
 'Tai nghe chống ồn hàng đầu thế giới từ Sony, 8 mic ANC, pin 30h, kết nối Multipoint, gập lại gọn nhẹ, âm thanh LDAC Hi-Res.',
 8490000, '/img/sonywh1000.jpg', 60),

(4, 'Apple Watch Series 9 41mm',
 'Đồng hồ thông minh Apple với chip S9, màn hình Always-On Retina, Double Tap gesture, theo dõi sức khỏe ECG, SpO2, GPS.',
 9990000, '/img/applewatch9.jpg', 60),

(4, 'Garmin Fenix 7 Pro Sapphire',
 'Đồng hồ GPS thể thao cao cấp với kính sapphire chống xước, pin 22 ngày, Maps offline, đo nhịp tim không dây, chịu nước 10ATM.',
 14990000, '/img/garminfenix7.jpg', 25);

-- Bình luận mẫu (bình thường - chưa có XSS)
INSERT INTO comments (product_id, author_name, user_id, content, rating) VALUES
(1, 'Nguyễn Văn A', 2, 'Máy rất đẹp, pin trâu, camera chụp đêm tốt! Đặc biệt chip A17 Pro chạy mướt mà khi chơi game.', 5),
(1, 'Trần Thị B',   3, 'Giá hơi cao nhưng xứng đáng với chất lượng Apple mang lại. Thiết kế titan rất sang.', 4),
(2, 'Lê Văn C',     4, 'Samsung S24 Ultra quá ngon, S-Pen viết rất mượt. Camera 200MP chụp ảnh macro tuyệt vời!', 5),
(5, 'Trần Thị B',   3, 'MacBook Air M2 chạy mát lạnh, pin 18 tiếng là thật, dùng đi học cả ngày không cần sạc.', 5),
(8, 'Nguyễn Văn A', 2, 'AirPods Pro 2 chống ồn đỉnh cao, âm bass sâu, đeo vừa tai, đáng mua lắm! Chất lượng xứng đáng.', 5),
(9, 'Lê Văn C',     4, 'Sony WH-1000XM5 chống ồn tốt hơn AirPods Pro trong không gian văn phòng ồn ào. Nghe nhạc cực sướng.', 5);

-- Đơn hàng mẫu để demo trang Admin
INSERT INTO orders (user_id, customer_name, phone, address, total_price, status) VALUES
(2, 'Nguyễn Văn A',  '0901234567', '123 Nguyễn Huệ, Quận 1, TP.HCM',          28990000, 'delivered'),
(3, 'Trần Thị B',    '0912345678', '456 Lê Lợi, Quận 3, TP.HCM',               5990000,  'shipped'),
(4, 'Lê Văn C',      '0923456789', '789 Hai Bà Trưng, Quận Bình Thạnh, TP.HCM', 27990000, 'processing'),
(2, 'Nguyễn Văn A',  '0901234567', '123 Nguyễn Huệ, Quận 1, TP.HCM',          9990000,  'pending'),
(NULL,'Khách vãng lai','0999999999','Không có địa chỉ',                          18990000, 'pending');

INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES
(1, 1, 'iPhone 15 Pro Max 256GB',   1, 28990000),
(2, 8, 'AirPods Pro 2nd Gen',       1, 5990000),
(3, 5, 'MacBook Air M2 13"',        1, 27990000),
(4, 10,'Apple Watch Series 9 41mm', 1, 9990000),
(5, 3, 'Xiaomi 14 Pro',             1, 18990000);

const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const path = require('path');

const app = express();

// Cấu hình Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Cấu hình kết nối MySQL
const db = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || 'rootpassword',
    database: process.env.DB_NAME || 'fastfood_shop',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Trang chủ: Hiển thị form đăng nhập và danh sách đánh giá
app.get('/', (req, res) => {
    db.query("SELECT * FROM reviews ORDER BY id DESC", (err, results) => {
        if (err) throw err;
        res.render('index', { 
            reviews: results, 
            user: req.cookies.user || null,
            error: null
        });
    });
});

// LỖ HỔNG 1: SQL Injection ở chức năng Đăng nhập
app.post('/login', (req, res) => {
    const { username, password } = req.body;
    
    // BAD PRACTICE: Cộng chuỗi trực tiếp tạo điều kiện cho SQLi
    const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;
    
    console.log("Thực thi Query:", query); // In ra console để làm minh chứng trong báo cáo

    db.query(query, (err, results) => {
        if (err) {
            return res.send("Lỗi cơ sở dữ liệu: " + err.message);
        }
        
        if (results.length > 0) {
            // Đăng nhập thành công, set cookie
            res.cookie('user', results[0].username);
            res.redirect('/');
        } else {
            res.render('index', { reviews: [], user: null, error: "Sai tài khoản hoặc mật khẩu!" });
        }
    });
});

// LỖ HỔNG 2: XSS Stored ở chức năng Viết đánh giá
app.post('/review', (req, res) => {
    const { product_name, comment } = req.body;
    const author = req.cookies.user || 'Khách vãng lai';

    // Lưu trực tiếp comment vào DB mà không filter (Sanitize)
    const query = `INSERT INTO reviews (product_name, author, comment) VALUES (?, ?, ?)`;
    
    db.query(query, [product_name, author, comment], (err) => {
        if (err) throw err;
        res.redirect('/');
    });
});

// Đăng xuất
app.get('/logout', (req, res) => {
    res.clearCookie('user');
    res.redirect('/');
});

// Khởi chạy server
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Web App đang chạy tại http://localhost:${PORT}`);
});
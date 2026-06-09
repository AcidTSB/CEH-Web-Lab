/**
 * ============================================================
 *  ShopVN - PHIÊN BẢN CÓ LỖ HỔNG (VULNERABLE VERSION)
 *  Dùng cho Đồ Án An Toàn Thông Tin - Demo SQLi & XSS
 * 
 *  ⚠️  CẢNH BÁO: File này cố ý chứa 5 lỗ hổng bảo mật:
 *      [1] SQL Injection - Form đăng nhập (POST /login)
 *      [2] SQL Injection - Tìm kiếm sản phẩm (GET /search)
 *      [3] SQL Injection - Chi tiết sản phẩm (GET /product/:id)
 *      [4] Stored XSS    - Bình luận sản phẩm (POST /comment)
 *      [5] Reflected XSS - Kết quả tìm kiếm (GET /search?q=)
 *      [6] DOM-based XSS - Trang welcome (GET /welcome#<payload>)
 * 
 *  CHỈ CHẠY TRONG MÔI TRƯỜNG LAB/LOCAL - KHÔNG DEPLOY LÊN PRODUCTION
 * ============================================================
 */

const express    = require('express');
const mysql      = require('mysql2');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const path       = require('path');

const app = express();

// ==================== MIDDLEWARE ====================
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ==================== KẾT NỐI DATABASE ====================
const db = mysql.createPool({
    host:             process.env.DB_HOST || 'localhost',
    user:             process.env.DB_USER || 'root',
    password:         process.env.DB_PASS || 'rootpassword',
    database:         process.env.DB_NAME || 'shopvn',
    waitForConnections: true,
    connectionLimit:  10,
    queueLimit:       0
});

// ==================== HELPER FUNCTIONS ====================
/**
 * Lấy thông tin user từ cookie (không an toàn - demo mục đích)
 * ❌ BAD: Không dùng session thật, không verify token
 */
function getCurrentUser(req) {
    try {
        if (!req.cookies.user) return null;
        return JSON.parse(Buffer.from(req.cookies.user, 'base64').toString('utf8'));
    } catch (e) {
        return null;
    }
}

function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN').format(price) + ' đ';
}

// ==================== TRANG CHỦ ====================
app.get('/', (req, res) => {
    const user = getCurrentUser(req);

    db.query(
        'SELECT p.*, c.name AS category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id ORDER BY p.id DESC LIMIT 8',
        (err, products) => {
            if (err) return res.status(500).send('Lỗi DB: ' + err.message);

            db.query('SELECT * FROM categories', (err2, categories) => {
                if (err2) return res.status(500).send('Lỗi DB');

                // Lấy bình luận mới nhất
                db.query(
                    'SELECT c.*, p.name AS product_name FROM comments c LEFT JOIN products p ON c.product_id = p.id ORDER BY c.created_at DESC LIMIT 3',
                    (err3, latestComments) => {
                        if (err3) latestComments = [];
                        res.render('index', { user, products, categories, latestComments, formatPrice });
                    }
                );
            });
        }
    );
});

// ==================== [LỖ HỔNG 1] ĐĂNG NHẬP - SQL INJECTION ====================
app.get('/login', (req, res) => {
    const user = getCurrentUser(req);
    if (user) return res.redirect('/');
    res.render('login', { user: null, error: null });
});

app.post('/login', (req, res) => {
    const { username, password } = req.body;

    // =====================================================
    // ❌ [LỖ HỔNG 1] SQL INJECTION - String Concatenation
    // 
    // Vấn đề: Input của người dùng được nối thẳng vào query SQL
    //         mà không qua bất kỳ bước xử lý nào.
    //
    // Payload bypass: username = admin'--
    //                 password = bất kỳ
    // Query kết quả:  SELECT * FROM users WHERE username = 'admin'--' AND password = '...'
    //                 Phần "--" comment hóa điều kiện password!
    //
    // Payload lấy tất cả user: username = ' OR '1'='1'--
    // =====================================================
    const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;

    // In ra console để làm bằng chứng trong báo cáo
    console.log('\n╔══════════════════════════════════════════════════╗');
    console.log('║  [⚠️ LỖ HỔNG 1] SQL INJECTION - LOGIN           ║');
    console.log('╠══════════════════════════════════════════════════╣');
    console.log('║  Input username:', username);
    console.log('║  Input password:', password);
    console.log('║  Query thực thi:', query);
    console.log('╚══════════════════════════════════════════════════╝\n');

    db.query(query, (err, results) => {
        if (err) {
            // ❌ BAD: In ra lỗi DB cho người dùng - lộ cấu trúc DB
            return res.render('login', {
                user: null,
                error: '⚠️ Lỗi cơ sở dữ liệu: ' + err.message
            });
        }

        if (results.length > 0) {
            const loggedUser = results[0];
            const userCookie = Buffer.from(JSON.stringify({
                id:       loggedUser.id,
                username: loggedUser.username,
                role:     loggedUser.role,
                fullName: loggedUser.full_name
            })).toString('base64');

            // ❌ BAD: Cookie không có httpOnly, secure, sameSite
            res.cookie('user', userCookie, { maxAge: 3600000 });
            res.redirect('/');
        } else {
            res.render('login', { user: null, error: 'Sai tài khoản hoặc mật khẩu!' });
        }
    });
});

// ==================== ĐĂNG KÝ ====================
app.get('/register', (req, res) => {
    const user = getCurrentUser(req);
    if (user) return res.redirect('/');
    res.render('register', { user: null, error: null, success: null });
});

app.post('/register', (req, res) => {
    const { username, password, email, full_name } = req.body;

    // ❌ BAD: Không validate input, không hash password
    const query = `INSERT INTO users (username, password, email, full_name, role) 
                   VALUES ('${username}', '${password}', '${email}', '${full_name}', 'customer')`;

    db.query(query, (err) => {
        if (err) {
            return res.render('register', {
                user: null,
                error: 'Đăng ký thất bại: ' + err.message,
                success: null
            });
        }
        res.render('register', { user: null, error: null, success: 'Đăng ký thành công! Hãy đăng nhập.' });
    });
});

// ==================== DANH SÁCH SẢN PHẨM ====================
app.get('/products', (req, res) => {
    const user = getCurrentUser(req);
    const category = req.query.category || '';

    // ❌ BAD: SQLi trong filter category
    let query = 'SELECT p.*, c.name AS category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id';
    if (category) {
        query += ` WHERE c.name = '${category}'`;
    }
    query += ' ORDER BY p.id DESC';

    db.query(query, (err, products) => {
        if (err) return res.status(500).send('Lỗi DB: ' + err.message);

        db.query('SELECT * FROM categories', (err2, categories) => {
            if (err2) return res.status(500).send('Lỗi DB');
            res.render('products', { user, products, categories, selectedCategory: category, formatPrice });
        });
    });
});

// ==================== [LỖ HỔNG 2 + 5] TÌM KIẾM - SQLi + Reflected XSS ====================
app.get('/search', (req, res) => {
    const user = getCurrentUser(req);
    const q = req.query.q || '';

    if (!q.trim()) {
        return res.render('search', { user, results: [], q, error: null, formatPrice });
    }

    // =====================================================
    // ❌ [LỖ HỔNG 2] SQL INJECTION - Search Query
    //
    // Vấn đề: Từ khóa tìm kiếm nối thẳng vào LIKE clause
    //
    // Payload SQLi: %' UNION SELECT id,username,password,email,full_name,role,null,null,null,null FROM users-- -
    // =====================================================
    const query = `SELECT p.*, c.name AS category_name 
                   FROM products p 
                   LEFT JOIN categories c ON p.category_id = c.id 
                   WHERE p.name LIKE '%${q}%' OR p.description LIKE '%${q}%'`;

    console.log('\n╔══════════════════════════════════════════════════╗');
    console.log('║  [⚠️ LỖ HỔNG 2] SQL INJECTION - SEARCH          ║');
    console.log('╠══════════════════════════════════════════════════╣');
    console.log('║  Input q:', q);
    console.log('║  Query:', query);
    console.log('╚══════════════════════════════════════════════════╝\n');

    db.query(query, (err, results) => {
        if (err) {
            return res.render('search', { user, results: [], q, error: 'Lỗi DB: ' + err.message, formatPrice });
        }

        // ❌ [LỖ HỔNG 5] Reflected XSS: biến q được render unescaped trong template
        // Template dùng <%- q %> thay vì <%= q %>
        res.render('search', { user, results, q, error: null, formatPrice });
    });
});

// ==================== [LỖ HỔNG 3] CHI TIẾT SẢN PHẨM - SQLi via ID ====================
app.get('/product/:id', (req, res) => {
    const user = getCurrentUser(req);
    const id = req.params.id; // ❌ Không parseInt, không validate

    // =====================================================
    // ❌ [LỖ HỔNG 3] SQL INJECTION - Product ID (Union-based)
    //
    // Vấn đề: id từ URL nối thẳng vào WHERE clause
    //
    // Payload: /product/1 UNION SELECT 1,2,username,password,5,6,7,8,9,10 FROM users-- -
    //          → Lộ username và password của tất cả users
    //
    // Payload error-based: /product/1 AND EXTRACTVALUE(1,CONCAT(0x7e,@@version))
    // =====================================================
    const query = `SELECT p.*, c.name AS category_name 
                   FROM products p 
                   LEFT JOIN categories c ON p.category_id = c.id 
                   WHERE p.id = ${id}`;

    console.log('\n╔══════════════════════════════════════════════════╗');
    console.log('║  [⚠️ LỖ HỔNG 3] SQL INJECTION - PRODUCT ID      ║');
    console.log('╠══════════════════════════════════════════════════╣');
    console.log('║  Input id:', id);
    console.log('║  Query:', query);
    console.log('╚══════════════════════════════════════════════════╝\n');

    db.query(query, (err, products) => {
        if (err) {
            // ❌ BAD: Lộ lỗi DB
            return res.status(500).send(`
                <h2>Lỗi cơ sở dữ liệu</h2>
                <pre style="background:#fee;padding:10px;border-radius:4px">${err.message}</pre>
                <a href="/products">← Quay lại</a>
            `);
        }

        if (products.length === 0) {
            return res.status(404).render('404', { user });
        }

        const product = products[0];

        // Lấy bình luận - cũng có SQLi
        const commentQuery = `SELECT * FROM comments WHERE product_id = ${id} ORDER BY created_at DESC`;
        db.query(commentQuery, (err2, comments) => {
            if (err2) comments = [];

            // Lấy sản phẩm liên quan
            db.query(
                `SELECT * FROM products WHERE category_id = ${product.category_id} AND id != ${product.id} LIMIT 4`,
                (err3, related) => {
                    if (err3) related = [];
                    res.render('product', { user, product, comments, related, formatPrice, added: req.query.added });
                }
            );
        });
    });
});

// ==================== [LỖ HỔNG 4] BÌNH LUẬN - STORED XSS ====================
app.post('/comment', (req, res) => {
    const user = getCurrentUser(req);
    const { product_id, content, rating, author_name } = req.body;

    const authorDisplay = user ? user.username : (author_name || 'Khách vãng lai');
    const userId        = user ? user.id : null;

    // =====================================================
    // ❌ [LỖ HỔNG 4] STORED XSS - Bình luận
    //
    // Vấn đề: content được lưu vào DB mà không sanitize.
    //         Khi render ra template, dùng <%- content %>
    //         nên HTML/JS được thực thi thẳng trên trình duyệt.
    //
    // Payload: <script>alert('XSS - Stored!')</script>
    // Payload nguy hiểm: <script>
    //   fetch('/steal?cookie='+document.cookie)
    // </script>
    //
    // Hậu quả: Mọi người dùng xem trang sản phẩm đều bị tấn công
    // =====================================================

    // (Dùng prepared statement để demo SQLi KHÔNG phải vấn đề ở đây)
    // XSS xảy ra ở bước RENDER, không phải bước INSERT
    const query = 'INSERT INTO comments (product_id, author_name, user_id, content, rating) VALUES (?, ?, ?, ?, ?)';

    db.query(query, [product_id, authorDisplay, userId, content, rating || 5], (err) => {
        if (err) return res.status(500).send('Lỗi: ' + err.message);

        console.log('\n╔══════════════════════════════════════════════════╗');
        console.log('║  [⚠️ LỖ HỔNG 4] STORED XSS - COMMENT           ║');
        console.log('╠══════════════════════════════════════════════════╣');
        console.log('║  Author:', authorDisplay);
        console.log('║  Content (raw):', content);
        console.log('╚══════════════════════════════════════════════════╝\n');

        res.redirect(`/product/${product_id}`);
    });
});

// ==================== GIỎ HÀNG ====================
app.get('/cart', (req, res) => {
    const user = getCurrentUser(req);
    let cart = [];
    try { cart = req.cookies.cart ? JSON.parse(req.cookies.cart) : []; } catch (e) { cart = []; }
    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    res.render('cart', { user, cart, total, formatPrice });
});

app.post('/cart/add', (req, res) => {
    const { product_id } = req.body;
    const id = parseInt(product_id);

    db.query(`SELECT * FROM products WHERE id = ${product_id}`, (err, products) => {
        if (err || products.length === 0) return res.redirect('/products');

        const product = products[0];
        let cart = [];
        try { cart = req.cookies.cart ? JSON.parse(req.cookies.cart) : []; } catch (e) {}

        const existing = cart.find(item => item.id == id);
        if (existing) {
            existing.qty += 1;
        } else {
            cart.push({ id: product.id, name: product.name, price: product.price, qty: 1, image: product.image_url });
        }

        res.cookie('cart', JSON.stringify(cart), { maxAge: 86400000 });
        res.redirect(`/product/${product_id}?added=1`);
    });
});

app.post('/cart/remove', (req, res) => {
    const { product_id } = req.body;
    let cart = [];
    try { cart = req.cookies.cart ? JSON.parse(req.cookies.cart) : []; } catch (e) {}
    cart = cart.filter(item => item.id != product_id);
    res.cookie('cart', JSON.stringify(cart), { maxAge: 86400000 });
    res.redirect('/cart');
});

// ==================== ĐẶT HÀNG ====================
app.post('/checkout', (req, res) => {
    const user = getCurrentUser(req);
    const { customer_name, phone, address } = req.body;
    let cart = [];
    try { cart = req.cookies.cart ? JSON.parse(req.cookies.cart) : []; } catch (e) {}

    if (cart.length === 0) return res.redirect('/cart');

    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    // ❌ BAD: SQLi trong checkout - customer_name không được sanitize
    const orderQuery = `INSERT INTO orders (user_id, customer_name, phone, address, total_price, status)
                        VALUES (${user ? user.id : 'NULL'}, '${customer_name}', '${phone}', '${address}', ${total}, 'pending')`;

    db.query(orderQuery, (err, result) => {
        if (err) return res.status(500).send('Lỗi đặt hàng: ' + err.message);

        const orderId = result.insertId;
        let itemsQuery = 'INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES ';
        const itemValues = cart.map(item =>
            `(${orderId}, ${item.id}, '${item.name}', ${item.qty}, ${item.price})`
        ).join(', ');

        db.query(itemsQuery + itemValues, () => {
            res.clearCookie('cart');
            res.render('order-success', { user, orderId });
        });
    });
});

// ==================== TRANG ADMIN ====================
app.get('/admin', (req, res) => {
    const user = getCurrentUser(req);

    // ❌ BAD: Kiểm tra role từ cookie - dễ bị forge
    if (!user || user.role !== 'admin') {
        return res.render('login', { user: null, error: 'Bạn phải đăng nhập với quyền Admin!' });
    }

    const search = req.query.search || '';
    const status = req.query.status || '';

    // ❌ [LỖ HỔNG 5] SQL INJECTION trong admin filter
    let orderQuery = 'SELECT * FROM orders WHERE 1=1';
    if (search) orderQuery += ` AND customer_name LIKE '%${search}%'`;
    if (status) orderQuery += ` AND status = '${status}'`;
    orderQuery += ' ORDER BY created_at DESC';

    console.log('\n[⚠️ LỖ HỔNG - ADMIN] Query:', orderQuery);

    db.query(orderQuery, (err, orders) => {
        if (err) return res.status(500).send('Lỗi DB Admin: ' + err.message);

        db.query('SELECT id, username, email, full_name, role, created_at FROM users ORDER BY id', (err2, users) => {
            if (err2) users = [];

            db.query('SELECT COUNT(*) AS total FROM products', (err3, pCount) => {
                const productCount = pCount ? pCount[0].total : 0;

                db.query('SELECT COUNT(*) AS total FROM orders', (err4, oCount) => {
                    const orderCount = oCount ? oCount[0].total : 0;

                    res.render('admin', {
                        user, orders, users,
                        search, status,
                        productCount, orderCount,
                        formatPrice
                    });
                });
            });
        });
    });
});

// ==================== [LỖ HỔNG 6] DOM-BASED XSS DEMO ====================
app.get('/welcome', (req, res) => {
    const user = getCurrentUser(req);
    // Trang này có DOM XSS trong JavaScript phía client
    // Xem file views/dom-xss.ejs để hiểu lỗ hổng
    res.render('dom-xss', { user });
});

// ==================== ĐĂNG XUẤT ====================
app.get('/logout', (req, res) => {
    res.clearCookie('user');
    res.clearCookie('cart');
    res.redirect('/');
});

// ==================== 404 ====================
app.use((req, res) => {
    const user = getCurrentUser(req);
    res.status(404).render('404', { user });
});

// ==================== KHỞI CHẠY ====================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log('\n╔════════════════════════════════════════════════════════╗');
    console.log('║  🔴  ShopVN - PHIÊN BẢN CÓ LỖ HỔNG (LAB ONLY)       ║');
    console.log(`║  🌐  http://localhost:${PORT}                              ║`);
    console.log('║                                                         ║');
    console.log('║  LỖ HỔNG ĐÃ CÀI CẮM:                                  ║');
    console.log('║  [1] SQL Injection → POST /login                        ║');
    console.log('║  [2] SQL Injection → GET /search?q=                     ║');
    console.log('║  [3] SQL Injection → GET /product/:id                   ║');
    console.log('║  [4] Stored XSS   → POST /comment                       ║');
    console.log('║  [5] Reflected XSS → GET /search?q=                     ║');
    console.log('║  [6] DOM XSS      → GET /welcome#<payload>              ║');
    console.log('║                                                         ║');
    console.log('║  ⚠️  CHỈ DÙNG TRONG MÔI TRƯỜNG LAB / LOCAL             ║');
    console.log('╚════════════════════════════════════════════════════════╝\n');
});

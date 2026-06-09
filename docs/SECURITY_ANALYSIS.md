# 🔬 SECURITY ANALYSIS — Phân Tích Kỹ Thuật Bảo Mật

> **Đồ án:** Khai thác lỗ hổng Web OWASP Top 10 — SQL Injection & XSS  
> **Ứng dụng phân tích:** ShopVN (Node.js + Express + MySQL + EJS)

---

## Phần 1: SQL Injection (SQLi)

### 1.1 Định Nghĩa

SQL Injection là kỹ thuật tấn công cho phép kẻ xấu **chèn mã SQL độc hại vào câu truy vấn** thông qua dữ liệu đầu vào của ứng dụng. Khi backend nối chuỗi input trực tiếp vào query SQL mà không xử lý, kẻ tấn công có thể thay đổi ngữ nghĩa query.

**Phân loại OWASP:** A03:2021 — Injection

### 1.2 Nguyên Nhân Trong Code ShopVN

#### Điểm lỗ hổng #1 — Đăng nhập (app-vulnerable/app.js ~dòng 111)

```javascript
// ❌ String Concatenation — CỰC KỲ NGUY HIỂM
const query = `SELECT * FROM users 
               WHERE username = '${username}' AND password = '${password}'`;
```

**Nguyên nhân:** Input người dùng được nhúng trực tiếp vào chuỗi SQL.  
**Payload bypass:** `admin'--`  
**Query bị biến thành:**
```sql
SELECT * FROM users 
WHERE username = 'admin'-- ' AND password = 'batky123'
-- Dấu -- comment hóa toàn bộ phần còn lại → bỏ qua kiểm tra password!
```

#### Điểm lỗ hổng #2 — Tìm kiếm sản phẩm (dòng ~213)

```javascript
// ❌ LIKE clause không được tham số hóa
const query = `SELECT p.*, c.name AS category_name 
               FROM products p LEFT JOIN categories c ON p.category_id = c.id 
               WHERE p.name LIKE '%${q}%' OR p.description LIKE '%${q}%'`;
```

**Payload UNION:** `%' UNION SELECT 1,2,username,password,email,full_name,role,8,9,10 FROM users-- -`  
**Kết quả:** Trả về dữ liệu bảng `users` thay vì sản phẩm!

#### Điểm lỗ hổng #3 — Chi tiết sản phẩm qua URL (dòng ~251)

```javascript
// ❌ URL param không được validate
const id = req.params.id; // Không parseInt, không validate
const query = `SELECT p.*, c.name AS category_name 
               FROM products p LEFT JOIN categories c ON p.category_id = c.id 
               WHERE p.id = ${id}`; // Nối thẳng vào query!
```

**Payload:** `/product/0 UNION SELECT 1,2,username,password,email,full_name,role,8,9,10,11 FROM users-- -`

### 1.3 Mức Độ Ảnh Hưởng

> 💡 **Lưu ý quan trọng về CVSS:** Điểm CVSS trong báo cáo này là điểm đánh giá ước lượng trong phạm vi lab và mang tính chất tham khảo dựa trên kịch bản thực nghiệm, không đại diện cho toàn bộ hệ thống thực tế. Trong môi trường thực tế, CVSS phụ thuộc lớn vào ngữ cảnh triển khai (quy mô mạng, phân quyền, dữ liệu thật, kiểm soát truy cập).

| Mức độ | Điểm CVSS (Ước lượng Lab) | Hậu quả |
|---|---|---|
| Lỗ hổng #1 Login | **9.8 / Critical** | Bypass xác thực, toàn quyền admin |
| Lỗ hổng #2 Search | **8.5 / High** | Trích xuất toàn bộ database |
| Lỗ hổng #3 Product | **8.5 / High** | Trích xuất toàn bộ database |

**Tác động tổng thể:**
- 🔴 Đăng nhập vào bất kỳ tài khoản nào (kể cả admin)
- 🔴 Đọc toàn bộ database: users, orders, passwords
- 🔴 Có thể DROP TABLE hoặc thực thi lệnh hệ thống (nếu DB có quyền)

### 1.4 Giải Pháp Khắc Phục — Prepared Statements

```javascript
// ✅ [FIX 1] Login — Prepared Statement
// app-secure/app.js dòng 146
const query = 'SELECT * FROM users WHERE username = ?';
db.query(query, [username], (err, results) => {
    // mysql2 tự động escape ký tự đặc biệt
    // Dù username = "admin'--", vẫn được xử lý an toàn
    // MySQL tìm username = 'admin\'--' (chuỗi literal)
});

// ✅ [FIX 2] Search — Parameterized LIKE
const queryStr = `SELECT p.*, c.name AS category_name 
                  FROM products p LEFT JOIN categories c ON p.category_id = c.id 
                  WHERE p.name LIKE ? OR p.description LIKE ?`;
const searchTerm = `%${q}%`;
db.query(queryStr, [searchTerm, searchTerm], callback);

// ✅ [FIX 3] Product ID — Validate + Prepared Statement
// app-secure/app.js dòng 307
param('id').isInt({ min: 1 }).toInt()  // Từ chối mọi giá trị không phải số nguyên
const query = 'SELECT * FROM products WHERE id = ?';
db.query(query, [id], callback);
```

**Cơ chế hoạt động:**
- Khi dùng `?` placeholder, mysql2 xây dựng query và gửi **data riêng biệt**
- Database engine **không thể hiểu nhầm** data là câu lệnh SQL
- Ký tự `'`, `--`, `/*`, `;` được escape → vô hiệu hóa hoàn toàn

---

## Phần 2: Cross-Site Scripting (XSS)

### 2.1 Định Nghĩa

XSS là lỗ hổng cho phép kẻ tấn công **chèn mã JavaScript/HTML vào trang web**. Khi người dùng khác truy cập trang đó, mã độc thực thi trên trình duyệt của họ với đầy đủ quyền của trang web đó.

**Phân loại OWASP:** A03:2021 — Injection (Cross-Site Scripting)

**Khác biệt cốt lõi với SQLi:** SQLi tấn công máy chủ/database; XSS tấn công **người dùng cuối** qua trình duyệt.

### 2.2 Nguyên Nhân Trong Code ShopVN

#### Stored XSS — Bình luận sản phẩm

**Điều kiện 1 — Backend không sanitize khi lưu:**
```javascript
// app-vulnerable/app.js — POST /comment
// Content được lưu thẳng vào DB không qua bất kỳ xử lý nào
db.query('INSERT INTO comments (..., content) VALUES (..., ?)', [content]);
// Dù INSERT dùng prepared statement, XSS vẫn xảy ra ở bước RENDER
```

**Điều kiện 2 — Template render unescaped (Đây mới là nguyên nhân trực tiếp):**
```html
<!-- ❌ app-vulnerable/views/product.ejs dòng 161 -->
<!-- ❌ app-vulnerable/views/index.ejs dòng 93 -->
<div class="comment-content"><%- comment.content %></div>
<!-- <%- %> = Render HTML/JS RAW → XSS! -->
<!-- <%= %> = HTML-encode → An toàn -->
```

**EJS phân biệt:**
| Tag | Tên | Hành vi | An toàn? |
|---|---|---|---|
| `<%= %>` | Escaped Output | HTML-encode: `<` → `&lt;` | ✅ |

### 2.3 Mức Độ Ảnh Hưởng

> 💡 **Lưu ý quan trọng về CVSS:** Điểm CVSS dưới đây là ước lượng trong phạm vi lab để phục vụ học tập, không đại diện cho toàn bộ hệ thống thực tế do sự phụ thuộc vào các điều kiện mạng và cấu hình bảo mật xung quanh.

| Loại XSS | Độ nguy hiểm | Điều kiện lây lan |
|---|---|---|
| Stored XSS | **8.0 / High** (Ước lượng Lab) | Tự động, không cần tương tác thêm |
| Reflected XSS | **6.5 / Medium** (Ước lượng Lab) | Cần lừa nạn nhân click link |
| DOM XSS | **6.0 / Medium** (Ước lượng Lab) | Cần lừa nạn nhân click link |

**Tác động:**
- 🔴 Đánh cắp session cookie → mạo danh người dùng
- 🔴 Keylogging → ghi lại password người dùng nhập
- 🔴 Phishing → tạo form đăng nhập giả ngay trên trang thật
- 🔴 Drive-by download → tải malware vào máy nạn nhân

### 2.4 Giải Pháp Khắc Phục

```javascript
// ✅ [FIX 1] Output Encoding — Đổi <%- %> thành <%= %>
// app-secure/views/product.ejs dòng 161
<div class="comment-content"><%= comment.content %></div>
// EJS tự encode: < → &lt;   > → &gt;   " → &quot;   & → &amp;
// <script>alert(1)</script> → &lt;script&gt;alert(1)&lt;/script&gt;
// Trình duyệt hiển thị như text, KHÔNG thực thi!

// ✅ [FIX 2] Input Sanitization (Defense in Depth)
// app-secure/app.js — POST /comment
body('content').trim().notEmpty().isLength({ max: 1000 }).escape()
const sanitizedContent = xss(content); // Thư viện xss npm

// ✅ [FIX 3] DOM XSS — Dùng textContent
// app-secure/views/dom-xss.ejs
document.getElementById('welcome-msg').textContent = 'Xin chào, ' + name + '!';
// textContent KHÔNG parse HTML → không thể inject JS

// ✅ [FIX 4] Content Security Policy qua Helmet.js (Defense in Depth)
// app-secure/app.js
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'"],  // Chỉ cho phép script từ cùng origin
            objectSrc: ["'none'"],
        }
    }
}));
// Ngay cả khi XSS payload vào được, CSP ngăn inline script thực thi

// ✅ [FIX 5] HTTPOnly Cookie
// app-secure/app.js — Session config
app.use(session({
    cookie: {
        httpOnly: true,    // ← Cookie không thể đọc bằng document.cookie
        sameSite: 'strict' // ← Ngăn CSRF
    }
}));
```

---

## Phần 3: Bảng So Sánh Trước/Sau Khi Vá

### 3.1 SQL Injection

| Tiêu chí | Vulnerable (Port 3000) | Secure (Port 3001) |
|---|---|---|
| **Query construction** | String concatenation | Prepared Statement |
| **Input validation** | Không | express-validator |
| **Payload `admin'--`** | ✅ Bypass thành công | ❌ Đăng nhập thất bại |
| **Payload UNION SELECT** | ✅ Lộ database | ❌ Không ảnh hưởng |
| **Error message** | Hiện lỗi DB raw | Thông báo chung |
| **Session management** | Cookie thủ công, no httpOnly | express-session, httpOnly |

### 3.2 Cross-Site Scripting

| Tiêu chí | Vulnerable (Port 3000) | Secure (Port 3001) |
|---|---|---|
| **Template output** | `<%- %>` (unescaped) | `<%= %>` (HTML-encoded) |
| **Input sanitization** | Không | xss library + .escape() |
| **Stored XSS comment** | ✅ Script thực thi | ❌ Hiển thị text |
| **Reflected XSS search** | ✅ Script thực thi | ❌ Hiển thị text |
| **DOM XSS hash** | ✅ Script thực thi | ❌ Hiển thị text |
| **Content Security Policy** | Không có | Helmet.js CSP header |
| **Cookie security** | Không có httpOnly | httpOnly + SameSite=strict |

### 3.3 Các Biện Pháp Bảo Mật Đã Áp Dụng (Secure Version)

| # | Biện pháp | Thư viện | Mục đích |
|---|---|---|---|
| 1 | Prepared Statements | mysql2 `?` placeholder | Ngăn SQL Injection |
| 2 | Output Encoding | EJS `<%= %>` | Ngăn XSS |
| 3 | Input Sanitization | xss npm + express-validator | Defense in depth |
| 4 | textContent API | Vanilla JS | Ngăn DOM XSS |
| 5 | Content Security Policy | helmet.js | Giới hạn script execution |
| 6 | Session Management | express-session | Thay cookie thủ công |
| 7 | HTTPOnly Cookie | session config | Ngăn JS đọc cookie |
| 8 | Input Validation | express-validator | Validate type, length |
| 9 | Error Handling | Custom middleware | Không lộ lỗi DB |
| 10 | Parameterized ID | `.isInt().toInt()` | Từ chối SQL payload qua URL |

---

## Phần 4: Lý Do Những Lỗ Hổng Này Phổ Biến

### Tại sao lập trình viên mắc lỗi SQLi?

1. **Thói quen debug:** Nối chuỗi dễ đọc hơn khi debug
2. **Thiếu kiến thức:** Không biết prepared statement tồn tại
3. **Deadline áp lực:** Bỏ qua bước xử lý input
4. **Copy-paste code:** Sao chép code cũ không an toàn

### Tại sao lập trình viên mắc lỗi XSS?

1. **EJS `<%- %>` vs `<%= %>`:** Dễ nhầm lẫn
2. **Tối ưu rendering:** Muốn render HTML để hỗ trợ rich text
3. **innerHTML tiện lợi:** Không biết textContent là lựa chọn an toàn hơn
4. **Thiếu CSP:** Không có lớp phòng thủ thứ 2

---

*Xem [DEMO_SCRIPT.md](DEMO_SCRIPT.md) để biết cách demo các lỗ hổng này.*

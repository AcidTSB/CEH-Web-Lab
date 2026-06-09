# 🧪 TEST RESULTS — Kết Quả Kiểm Thử Bảo Mật

> **Ngày kiểm thử:** 2026-06-09  
> **Môi trường:** localhost — Docker Compose  
> **Kiểm thử bởi:** Manual testing (không dùng automated tool)  
> **Mục đích:** Xác nhận lab hoạt động đúng trước khi demo

---

## Môi Trường Kiểm Thử

| Thành phần | Giá trị |
|---|---|
| OS | Windows |
| Browser | Chrome/Firefox |
| Docker | Desktop |
| Port Vulnerable | 3000 |
| Port Secure | 3001 |
| MySQL | shopvn_db container |

---

## Kết Quả Kiểm Thử — SQL Injection

### Test 1: Login SQL Injection — Authentication Bypass

| # | Payload | Port 3000 (Vulnerable) | Port 3001 (Secure) | Ghi chú |
|---|---|---|---|---|
| 1.1 | `admin'--` (username) | ✅ **BYPASS** — Đăng nhập thành công | ❌ **CHẶN** — "Sai tài khoản hoặc mật khẩu" | Payload cơ bản nhất |
| 1.2 | `' OR '1'='1'--` (username) | ✅ **BYPASS** — Lấy user đầu tiên | ❌ **CHẶN** | OR condition luôn đúng |
| 1.3 | `' OR 1=1 LIMIT 1 OFFSET 1--` | ✅ **BYPASS** — Lấy user thứ 2 | ❌ **CHẶN** | |
| 1.4 | `admin` + `Admin@2024!` (bình thường) | ✅ Đăng nhập OK | ✅ Đăng nhập OK | Tài khoản hợp lệ vẫn hoạt động |

**Query bị inject (chụp từ console port 3000):**
```sql
SELECT * FROM users WHERE username = 'admin'-- ' AND password = 'batky123'
```

**Kết luận:** ✅ Port 3000 bị bypass / Port 3001 đã vá thành công

---

### Test 2: Search SQL Injection — Union-based Data Extraction

| # | Payload | Port 3000 | Port 3001 |
|---|---|---|---|
| 2.1 | `%' UNION SELECT 1,2,username,password,email,full_name,role,8,9,10 FROM users-- -` | ✅ **LỘ** — Hiển thị toàn bộ users table | ❌ **CHẶN** — "Không tìm thấy" |
| 2.2 | `%' UNION SELECT 1,2,table_name,4,5,6,7,8,9,10 FROM information_schema.tables-- -` | ✅ **LỘ** — Hiển thị tên các bảng | ❌ **CHẶN** |
| 2.3 | `iphone` (bình thường) | ✅ Tìm kiếm OK | ✅ Tìm kiếm OK |

**Dữ liệu bị lộ trên port 3000:** username và password của `admin`, `nguyenvana`, `tranthib`, `levanc`

**Kết luận:** ✅ Port 3000 lộ database / Port 3001 an toàn

---

### Test 3: Product ID SQL Injection — Union-based via URL

| # | Payload URL | Port 3000 | Port 3001 |
|---|---|---|---|
| 3.1 | `/product/1` (bình thường) | ✅ Hiển thị sản phẩm | ✅ Hiển thị sản phẩm |
| 3.2 | `/product/0 UNION SELECT 1,2,username,password,email,full_name,role,8,9,10,11 FROM users-- -` | ✅ **LỘ** — Hiển thị dữ liệu users | ❌ **CHẶN** — HTTP 400 |
| 3.3 | `/product/abc` | ⚠️ DB Error lộ ra màn hình | ❌ HTTP 400 "ID không hợp lệ" |
| 3.4 | `/product/-1` | ⚠️ 404 hoặc empty | ❌ HTTP 400 |

**Kết luận:** ✅ Port 3001 từ chối mọi giá trị không phải số nguyên dương

---

## Kết Quả Kiểm Thử — XSS

### Test 4: Stored XSS — Comment Form

| # | Payload | Port 3000 (sau khi submit) | Port 3001 (sau khi submit) |
|---|---|---|---|
| 4.1 | `<script>alert('Stored XSS!')</script>` | ✅ **THỰC THI** — Alert popup mỗi lần vào trang | ❌ **CHẶN** — Hiển thị text |
| 4.2 | `<img src=x onerror=alert('XSS via img!')>` | ✅ **THỰC THI** — Alert popup | ❌ **CHẶN** — Text `<img...>` |
| 4.3 | `<svg onload=alert('SVG XSS')>` | ✅ **THỰC THI** | ❌ **CHẶN** |
| 4.4 | `Bình luận bình thường` | ✅ Hiển thị đúng | ✅ Hiển thị đúng |

**Nội dung lưu trong DB (port 3000):** `<script>alert('Stored XSS!')</script>` (raw, không escape)  
**Nội dung lưu trong DB (port 3001):** `&lt;script&gt;alert('Stored XSS!')&lt;/script&gt;` (đã encode)

**Tác động port 3000:** Tất cả người dùng truy cập `/product/1` đều bị alert popup!

**Kết luận:** ✅ XSS thực thi trên port 3000 / Port 3001 đã encode thành công

---

### Test 5: Reflected XSS — Search URL

| # | Payload URL | Port 3000 | Port 3001 |
|---|---|---|---|
| 5.1 | `/search?q=<script>alert('Reflected XSS!')</script>` | ✅ **THỰC THI** — Alert popup | ❌ **CHẶN** — Text |
| 5.2 | `/search?q=<img src=x onerror=alert(1)>` | ✅ **THỰC THI** | ❌ **CHẶN** |
| 5.3 | `/search?q=iphone` (bình thường) | ✅ Tìm kiếm OK | ✅ Tìm kiếm OK |

**Cơ chế trên port 3000:** Template `<%- q %>` render HTML trực tiếp  
**Cơ chế trên port 3001:** Template `<%= q %>` encode: `<` → `&lt;` → script không chạy

**Kết luận:** ✅ Chỉ cần đổi `<%-` thành `<%=` là vá được Reflected XSS

---

### Test 6: DOM-based XSS — URL Hash Fragment

| # | Payload URL | Port 3000 | Port 3001 |
|---|---|---|---|
| 6.1 | `/welcome#<img src=x onerror=alert('DOM XSS!')>` | ✅ **THỰC THI** — Alert popup | ❌ **CHẶN** — Text thuần |
| 6.2 | `/welcome#<svg onload=alert(1)>` | ✅ **THỰC THI** | ❌ **CHẶN** |
| 6.3 | `/welcome#Nguyễn Văn A` (bình thường) | ✅ Hiển thị "Xin chào, Nguyễn Văn A!" | ✅ Hiển thị đúng |

**Đặc điểm quan trọng:** Hash `#...` KHÔNG được gửi lên server → Server log không thấy payload!  
**Cơ chế fix:** `innerHTML` → `textContent`

**Kết luận:** ✅ DOM XSS xảy ra hoàn toàn client-side, fix bằng textContent API

---

## Kết Quả Kiểm Thử — Security Headers & Cookie

### Test 7: HTTP Security Headers (Helmet.js)

| Header | Port 3000 | Port 3001 |
|---|---|---|
| `Content-Security-Policy` | ❌ Không có | ✅ Có (script-src 'self') |
| `X-Frame-Options` | ❌ Không có | ✅ `SAMEORIGIN` |
| `X-Content-Type-Options` | ❌ Không có | ✅ `nosniff` |
| `Strict-Transport-Security` | ❌ Không có | ✅ `max-age=15552000` |
| `X-XSS-Protection` | ❌ Không có | ✅ Có |

**Kiểm tra:** Chrome DevTools → Network tab → bất kỳ request → Response Headers

### Test 8: Cookie Security

| Cookie | Port 3000 | Port 3001 |
|---|---|---|
| Tên | `user` | `connect.sid` |
| Kiểu | Cookie thủ công | express-session |
| httpOnly | ❌ Không | ✅ Có |
| SameSite | ❌ Không có | ✅ `Strict` |
| Nội dung | Base64 JSON (dễ giả mạo) | Session ID (không chứa data) |
| Thử đọc qua JS | `document.cookie` → hiện nội dung | `document.cookie` → trống |

---

## Tổng Kết

### Bảng Kết Quả Tổng Hợp

| # | Loại tấn công | Vị trí | Port 3000 | Port 3001 | Biện pháp |
|---|---|---|---|---|---|
| 1 | SQLi | POST /login | ✅ Bypass | ❌ Chặn | Prepared Statement |
| 2 | SQLi | GET /search | ✅ Lộ DB | ❌ Chặn | Parameterized LIKE |
| 3 | SQLi | GET /product/:id | ✅ Lộ DB | ❌ Chặn | isInt() + Prepared Stmt |
| 4 | Stored XSS | POST /comment | ✅ Thực thi | ❌ Chặn | `<%= %>` + xss lib |
| 5 | Reflected XSS | GET /search?q= | ✅ Thực thi | ❌ Chặn | `<%= %>` |
| 6 | DOM XSS | GET /welcome# | ✅ Thực thi | ❌ Chặn | textContent |
| 7 | Cookie theft | Bất kỳ trang | ✅ Có thể | ❌ Ngăn | httpOnly cookie |
| 8 | Session forge | Login | ✅ Có thể | ❌ Ngăn | Server-side session |

**Tỷ lệ thành công:**
- Port 3000 (Vulnerable): **8/8 tấn công thành công** — Hoàn toàn dễ bị tấn công
- Port 3001 (Secure): **0/8 tấn công thành công** — Đã vá toàn bộ

### Nhận Xét

1. **Hiệu quả Prepared Statement:** Vá 100% SQLi — không cần whitelist hay blacklist phức tạp
2. **Hiệu quả Output Encoding:** Chỉ cần đổi `<%-` thành `<%=` — vá được toàn bộ server-side XSS
3. **textContent vs innerHTML:** Thay đổi đơn giản nhưng vá hoàn toàn DOM XSS
4. **Defense in Depth:** Helmet CSP + httpOnly cookie là lớp bảo vệ bổ sung quan trọng

---

*Kiểm thử hoàn thành — Lab sẵn sàng cho demo.*

# 🛒 ShopVN Security Lab

> **Đồ án An Toàn Thông Tin** — Khai thác lỗ hổng OWASP Top 10 (SQL Injection & XSS)  
> Ứng dụng thương mại điện tử giả lập, xây dựng để học tập và demo bảo mật web.

⚠️ **CẢNH BÁO:** Dự án này chứa các lỗ hổng bảo mật CỐ TÌNH. Chỉ chạy trong môi trường localhost/lab. KHÔNG deploy lên internet!

---

## 🚀 Chạy Nhanh (Docker)

```bash
docker-compose up -d
```

| URL | Phiên bản | Mô tả |
|---|---|---|
| [http://localhost:3000](http://localhost:3000) | 🔴 **VULNERABLE** | Có 6 lỗ hổng để demo khai thác |
| [http://localhost:3001](http://localhost:3001) | ✅ **SECURE** | Đã vá tất cả lỗ hổng |

---

## 📖 Tổng Quan Đề Tài

**Tên đề tài:** Phân Tích, Khai Thác và Khắc Phục Lỗ Hổng SQL Injection & XSS trên Ứng Dụng TMĐT Giả Lập

**Lỗ hổng nghiên cứu (OWASP A03:2021 — Injection):**

| # | Loại | Vị trí | Payload mẫu |
|---|---|---|---|
| 1 | SQLi — Auth Bypass | POST /login | `admin'--` |
| 2 | SQLi — Data Extraction | GET /search | `%' UNION SELECT...FROM users-- -` |
| 3 | SQLi — URL Param | GET /product/:id | `/product/0 UNION SELECT...` |
| 4 | Stored XSS | POST /comment | `<script>alert('XSS!')</script>` |
| 5 | Reflected XSS | GET /search?q= | `?q=<script>alert(1)</script>` |
| 6 | DOM-based XSS | GET /welcome# | `/welcome#<img src=x onerror=alert(1)>` |

---

## 🏗️ Công Nghệ Sử Dụng

| Thành phần | Công nghệ |
|---|---|
| Runtime | Node.js 18 |
| Framework | Express.js 4 |
| Template Engine | EJS |
| Database | MySQL 8.0 |
| Container | Docker Compose |
| Bảo mật (secure) | Helmet, express-session, express-validator, xss |

---

## 📁 Cấu Trúc Thư Mục

```
ceh-web-lab/
├── 🔴 app-vulnerable/    ← Port 3000 — CÓ LỖ HỔNG
│   ├── app.js            ← Backend với 6 lỗ hổng cố ý
│   ├── public/style.css  ← CSS (đỏ/vuln theme)
│   └── views/            ← EJS templates
├── ✅ app-secure/         ← Port 3001 — ĐÃ VÁ LỖI
│   ├── app.js            ← Backend đã vá (Prepared Stmt, Helmet...)
│   ├── public/style.css  ← CSS (xanh/secure theme)
│   └── views/            ← EJS templates với <%= %> thay <%- %>
├── 📦 database/
│   └── init.sql          ← Schema + seed data
├── 📋 docs/              ← Tài liệu đầy đủ
│   ├── LAB_SETUP.md      ← Hướng dẫn cài đặt
│   ├── DEMO_SCRIPT.md    ← Kịch bản demo
│   ├── SECURITY_ANALYSIS.md ← Phân tích kỹ thuật
│   ├── REPORT_OUTLINE.md ← Dàn ý báo cáo
│   ├── SCREENSHOT_CHECKLIST.md ← Ảnh cần chụp
│   ├── TEST_RESULTS.md   ← Kết quả kiểm thử
│   └── BAO_CAO_DO_AN.md  ← Báo cáo đầy đủ
├── 📸 screenshots/        ← Ảnh minh họa
└── docker-compose.yml    ← Chạy toàn bộ hệ thống
```

---

## 👤 Tài Khoản Demo

| Username | Password | Vai trò |
|---|---|---|
| `admin` | `Admin@2024!` | Admin (có /admin dashboard) |
| `nguyenvana` | `khachhang123` | Khách hàng |
| `tranthib` | `password456` | Khách hàng |

---

## 🎬 Kịch Bản Demo Nhanh

### SQLi — Login Bypass
1. Vào `http://localhost:3000/login`
2. Username: `admin'--` | Password: `batky123`
3. → Đăng nhập thành công (bypass!) ✅
4. Vào `http://localhost:3001/login` với cùng payload
5. → "Sai tài khoản hoặc mật khẩu" ❌

### Stored XSS — Comment
1. Vào `http://localhost:3000/product/1`
2. Nhập comment: `<script>alert('Stored XSS!')</script>`
3. Submit → Alert popup xuất hiện! ✅
4. Vào `http://localhost:3001/product/1` với cùng payload
5. → Comment hiển thị như text, không thực thi ❌

### DOM XSS
1. Vào `http://localhost:3000/welcome#<img src=x onerror=alert('DOM XSS!')>`
2. → Alert popup (xảy ra client-side, không qua server!) ✅
3. Vào `http://localhost:3001/welcome` với cùng hash
4. → Text thuần: `Xin chào, <img src=x onerror=alert('DOM XSS!')>!` ❌

---

## 🔧 Commands Hữu Ích

```bash
# Khởi động lab
docker-compose up -d

# Xem logs
docker-compose logs -f

# Dừng lab
docker-compose down

# Reset database (xóa tất cả comments test)
docker-compose down -v && docker-compose up -d

# Kết nối MySQL
docker exec -it shopvn_db mysql -u root -prootpassword shopvn

# Xem comments (bao gồm XSS payloads)
docker exec -it shopvn_db mysql -u root -prootpassword shopvn -e "SELECT * FROM comments;"
```

---

## 📋 Tài Liệu

| File | Mô tả |
|---|---|
| [docs/LAB_SETUP.md](docs/LAB_SETUP.md) | Hướng dẫn cài đặt chi tiết |
| [docs/DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md) | Kịch bản demo đầy đủ 4 bước |
| [docs/SECURITY_ANALYSIS.md](docs/SECURITY_ANALYSIS.md) | Phân tích kỹ thuật SQLi & XSS |
| [docs/TEST_RESULTS.md](docs/TEST_RESULTS.md) | Kết quả kiểm thử đầy đủ |
| [docs/REPORT_OUTLINE.md](docs/REPORT_OUTLINE.md) | Dàn ý báo cáo 6 chương |
| [docs/SCREENSHOT_CHECKLIST.md](docs/SCREENSHOT_CHECKLIST.md) | 45 ảnh cần chụp cho báo cáo |
| [docs/BAO_CAO_DO_AN.md](docs/BAO_CAO_DO_AN.md) | Báo cáo đầy đủ |

---

## ⚡ So Sánh Nhanh: Vulnerable vs Secure

| Điểm | app-vulnerable | app-secure |
|---|---|---|
| SQL Query | `"SELECT...WHERE id = " + req.params.id` | `"SELECT...WHERE id = ?"` |
| Template | `<%- comment.content %>` | `<%= comment.content %>` |
| DOM | `element.innerHTML = hash` | `element.textContent = hash` |
| Cookie | Manual, không httpOnly | express-session, httpOnly |
| Headers | Không có security headers | Helmet.js (CSP, X-Frame...) |
| Input | Không validate | express-validator |
| Banner màu | 🔴 Đỏ | 🟢 Xanh |
| Lab indicator | 🔴 VULNERABLE LAB | ✅ SECURE LAB |

---

*© Đồ Án An Toàn Thông Tin — ShopVN Security Lab — Chỉ dùng trong môi trường học tập*

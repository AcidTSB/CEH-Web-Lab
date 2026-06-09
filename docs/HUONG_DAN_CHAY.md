# HƯỚNG DẪN CÀI ĐẶT VÀ CHẠY LAB

## Yêu cầu hệ thống

- Docker Desktop (khuyến nghị) HOẶC Node.js 18+ + MySQL 8.0
- Trình duyệt web (Chrome/Firefox)
- Burp Suite Community (tuỳ chọn, để bắt request)

---

## Cách 1: Chạy bằng Docker (Khuyến nghị - Dễ nhất)

```bash
# 1. Vào thư mục dự án
cd ceh-web-lab

# 2. Khởi động toàn bộ hệ thống (DB + 2 app)
docker-compose up -d

# 3. Chờ khoảng 30 giây để MySQL khởi động

# 4. Truy cập:
#    Phiên bản CÓ LỖI:  http://localhost:3000
#    Phiên bản ĐÃ VÁ:   http://localhost:3001

# 5. Dừng lab
docker-compose down
```

---

## Cách 2: Chạy thủ công (Node.js local)

### Bước 1: Khởi động MySQL và tạo database

```bash
# Chạy MySQL (nếu đã cài local)
mysql -u root -p < database/init.sql
```

### Bước 2: Chạy app-vulnerable (port 3000)

```bash
cd app-vulnerable
npm install
npm start
# → http://localhost:3000
```

### Bước 3: Chạy app-secure (port 3001)

```bash
cd app-secure
npm install
npm start
# → http://localhost:3001
```

---

## Tài khoản Lab

| Username | Password | Vai trò |
|---|---|---|
| `admin` | `Admin@2024!` | Admin |
| `nguyenvana` | `khachhang123` | Khách hàng |
| `tranthib` | `password456` | Khách hàng |

---

## Danh sách lỗ hổng và vị trí demo

| # | Lỗ hổng | URL | Payload |
|---|---|---|---|
| 1 | SQLi Login | POST `/login` | username: `admin'--` |
| 2 | SQLi Search | GET `/search?q=` | `%' UNION SELECT ...--` |
| 3 | SQLi Product ID | GET `/product/:id` | `/product/0 UNION SELECT ...` |
| 4 | Stored XSS | POST `/comment` | `<script>alert(1)</script>` |
| 5 | Reflected XSS | GET `/search?q=` | `<script>alert(1)</script>` |
| 6 | DOM XSS | GET `/welcome#` | `/welcome#<img src=x onerror=alert(1)>` |

---

## Cấu trúc thư mục

```
ceh-web-lab/
├── app-vulnerable/          ← Phiên bản CÓ LỖ HỔNG (port 3000)
│   ├── app.js               ← Backend với 6 lỗ hổng cố ý
│   ├── package.json
│   ├── Dockerfile
│   ├── public/
│   │   └── style.css        ← CSS TMĐT
│   └── views/
│       ├── partials/
│       │   ├── header.ejs
│       │   └── footer.ejs
│       ├── index.ejs         ← Trang chủ
│       ├── login.ejs         ← Đăng nhập (SQLi)
│       ├── register.ejs      ← Đăng ký
│       ├── products.ejs      ← Danh sách sản phẩm
│       ├── product.ejs       ← Chi tiết + bình luận (XSS)
│       ├── search.ejs        ← Tìm kiếm (SQLi + XSS)
│       ├── admin.ejs         ← Trang admin
│       ├── cart.ejs          ← Giỏ hàng
│       ├── dom-xss.ejs       ← Demo DOM XSS
│       ├── order-success.ejs
│       └── 404.ejs
│
├── app-secure/              ← Phiên bản ĐÃ VÁ LỖI (port 3001)
│   ├── app.js               ← Backend với các lỗ hổng đã vá trong phạm vi đề tài
│   ├── package.json
│   ├── Dockerfile
│   ├── public/
│   └── views/               ← Views tương tự, dùng <%= %> thay <%- %>
│
├── database/
│   └── init.sql             ← Schema + seed data đầy đủ
│
├── docs/
│   ├── BAO_CAO_DO_AN.md     ← Báo cáo đồ án 5 chương
│   └── HUONG_DAN_CHAY.md    ← File này
│
├── screenshots/             ← Thư mục chụp ảnh minh họa
│
└── docker-compose.yml       ← Chạy cả 2 app + MySQL
```

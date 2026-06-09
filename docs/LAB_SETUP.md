# 📋 LAB SETUP — Hướng Dẫn Cài Đặt và Chạy ShopVN Security Lab

> **Đồ án:** Khai thác lỗ hổng Web OWASP Top 10 — SQL Injection & XSS  
> **Môi trường:** Chỉ dùng trong Lab/Localhost — ⚠️ KHÔNG deploy lên internet

---

## 1. Yêu Cầu Hệ Thống

### Cách 1: Docker (Khuyến nghị — Dễ nhất)
| Phần mềm | Phiên bản | Ghi chú |
|---|---|---|
| Docker Desktop | 4.x+ | [docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop) |
| Git | Bất kỳ | Để clone project |
| Trình duyệt | Chrome/Firefox | Để demo |

### Cách 2: Chạy thủ công (Node.js local)
| Phần mềm | Phiên bản | Ghi chú |
|---|---|---|
| Node.js | 18+ | [nodejs.org](https://nodejs.org) |
| MySQL | 8.0 | Hoặc XAMPP/WAMP |
| npm | 9+ | Đi kèm Node.js |

### Phần mềm tùy chọn (cho demo nâng cao)
- **Burp Suite Community** — Bắt/sửa HTTP request
- **DBeaver** hoặc **MySQL Workbench** — Xem database trực quan

---

## 2. Cách Chạy Bằng Docker (Khuyến Nghị)

### Bước 1: Clone hoặc mở thư mục project
```bash
# Nếu chưa có project
git clone <repo-url>
cd ceh-web-lab

# Hoặc nếu đã có
cd D:\Coding\CyberSecurity\ceh-web-lab
```

### Bước 2: Khởi động toàn bộ hệ thống
```bash
docker-compose up -d
```

> ⏳ Lần đầu chạy sẽ tải image và build (~2-5 phút). Chờ đến khi thấy "done".

### Bước 3: Kiểm tra trạng thái
```bash
docker-compose ps
```

Kết quả mong đợi:
```
NAME                STATUS
shopvn_db          Up (healthy)
shopvn_vulnerable  Up
shopvn_secure      Up
```

### Bước 4: Truy cập website
| URL | Phiên bản | Mô tả |
|---|---|---|
| http://localhost:3000 | 🔴 VULNERABLE | Có 6 lỗ hổng để demo khai thác |
| http://localhost:3001 | ✅ SECURE | Đã vá các lỗ hổng trong phạm vi kiểm thử (SQLi, XSS) |
| localhost:3306 | MySQL DB | root / rootpassword |

### Bước 5: Dừng lab
```bash
docker-compose down

# Xóa cả database (reset hoàn toàn)
docker-compose down -v
```

---

## 3. Cách Chạy Thủ Công (Không Cần Docker)

### Bước 1: Khởi động MySQL và tạo database
```bash
# Windows (nếu dùng XAMPP/WAMP, bật MySQL trước)
# Hoặc chạy MySQL service

# Import database
mysql -u root -p < database/init.sql
# Nhập mật khẩu MySQL của bạn khi được hỏi
```

### Bước 2: Cấu hình biến môi trường
Tạo file `.env` trong `app-vulnerable/` và `app-secure/`:
```env
DB_HOST=localhost
DB_USER=root
DB_PASS=yourpassword
DB_NAME=shopvn
PORT=3000
```

### Bước 3: Chạy app-vulnerable (port 3000)
```bash
cd app-vulnerable
npm install
npm start
# → http://localhost:3000
```

### Bước 4: Mở terminal khác, chạy app-secure (port 3001)
```bash
cd app-secure
npm install
npm start
# → http://localhost:3001
```

---

## 4. Khởi Tạo và Reset Database

### Xem dữ liệu hiện tại
```bash
# Qua Docker
docker exec -it shopvn_db mysql -u root -prootpassword shopvn

# Qua MySQL client local
mysql -u root -p shopvn
```

### Các câu lệnh hữu ích trong MySQL
```sql
-- Xem tất cả users
SELECT id, username, password, role FROM users;

-- Xem tất cả products
SELECT id, name, price FROM products;

-- Xem comments (bao gồm XSS payload nếu đã test)
SELECT id, author_name, content FROM comments;

-- Xóa comments test XSS
DELETE FROM comments WHERE content LIKE '%script%' OR content LIKE '%onerror%';

-- Reset toàn bộ (chạy lại init.sql)
-- Cách 1: Qua docker
docker exec -i shopvn_db mysql -u root -prootpassword < database/init.sql

-- Cách 2: Local
mysql -u root -p < database/init.sql
```

### Reset hoàn toàn qua Docker
```bash
# Xóa containers và volume
docker-compose down -v

# Khởi động lại từ đầu
docker-compose up -d
```

---

## 5. Tài Khoản Demo

| Username | Password | Vai trò | Ghi chú |
|---|---|---|---|
| `admin` | `Admin@2024!` | Admin | Truy cập được /admin |
| `nguyenvana` | `khachhang123` | Khách hàng | User thường |
| `tranthib` | `password456` | Khách hàng | User thường |
| `levanc` | `levanc789` | Khách hàng | User thường |

> ⚠️ **LAB NOTE:** Mật khẩu được lưu plain-text trong database để demo SQL Injection bypass. Trong production PHẢI dùng bcrypt hash.

---

## 6. Cấu Trúc Thư Mục

```
ceh-web-lab/
├── 🔴 app-vulnerable/          ← Phiên bản CÓ LỖ HỔNG (port 3000)
│   ├── app.js                  ← Backend với 6 lỗ hổng cố ý
│   ├── package.json
│   ├── Dockerfile
│   ├── public/
│   │   └── style.css           ← CSS (đỏ/vuln theme)
│   └── views/
│       ├── partials/
│       │   ├── header.ejs      ← Banner đỏ VULNERABLE
│       │   └── footer.ejs
│       ├── index.ejs           ← Trang chủ (Stored XSS qua comments)
│       ├── login.ejs           ← Đăng nhập (SQLi #1)
│       ├── search.ejs          ← Tìm kiếm (SQLi #2 + Reflected XSS)
│       ├── product.ejs         ← Chi tiết + bình luận (SQLi #3, Stored XSS)
│       ├── dom-xss.ejs         ← Demo DOM XSS
│       ├── admin.ejs           ← Trang admin (SQLi #4)
│       └── ...
│
├── ✅ app-secure/               ← Phiên bản ĐÃ VÁ LỖI (port 3001)
│   ├── app.js                  ← Backend với các lỗ hổng đã vá trong phạm vi đề tài
│   ├── package.json
│   ├── Dockerfile
│   ├── public/
│   │   └── style.css           ← CSS (xanh/secure theme)
│   └── views/
│       ├── partials/
│       │   ├── header.ejs      ← Banner xanh SECURE
│       │   └── footer.ejs
│       ├── login.ejs           ← Đăng nhập an toàn
│       ├── search.ejs          ← Tìm kiếm an toàn (<%= q %>)
│       ├── product.ejs         ← Chi tiết an toàn (<%= comment.content %>)
│       ├── dom-xss.ejs         ← DOM XSS đã vá (textContent)
│       ├── error.ejs           ← Error page an toàn
│       └── ...
│
├── 📦 database/
│   └── init.sql                ← Schema + seed data (4 users, 11 products)
│
├── 📋 docs/
│   ├── LAB_SETUP.md            ← File này
│   ├── DEMO_SCRIPT.md          ← Kịch bản demo 4 bước
│   ├── SECURITY_ANALYSIS.md    ← Phân tích kỹ thuật
│   ├── REPORT_OUTLINE.md       ← Dàn ý báo cáo 6 chương
│   ├── SCREENSHOT_CHECKLIST.md ← Danh sách ảnh cần chụp
│   ├── TEST_RESULTS.md         ← Kết quả kiểm thử
│   ├── BAO_CAO_DO_AN.md        ← Báo cáo đầy đủ
│   └── HUONG_DAN_CHAY.md       ← Hướng dẫn cũ (file này thay thế)
│
├── 📸 screenshots/              ← Ảnh minh họa cho báo cáo
├── docker-compose.yml           ← Chạy cả 2 app + MySQL
└── README.md                    ← Hướng dẫn tổng quan
```

---

## 7. Kiểm Tra Nhanh — Lab Hoạt Động Đúng Chưa?

### ✅ Checklist xác nhận:

- [ ] `http://localhost:3000` mở được, banner màu ĐỎ hiện "PHIÊN BẢN CÓ LỖ HỔNG"
- [ ] `http://localhost:3001` mở được, banner màu XANH hiện "PHIÊN BẢN ĐÃ VÁ LỖI"
- [ ] Port 3000 có `🔴 VULNERABLE LAB` ở góc dưới phải
- [ ] Port 3001 có `✅ SECURE LAB` ở góc dưới phải
- [ ] Đăng nhập được bằng `admin / Admin@2024!` trên cả 2 port
- [ ] Trang `/admin` chỉ truy cập được sau khi đăng nhập admin

---

*Xem [DEMO_SCRIPT.md](DEMO_SCRIPT.md) để biết kịch bản demo đầy đủ.*

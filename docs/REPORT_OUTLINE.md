# 📖 REPORT OUTLINE — Dàn Ý Báo Cáo Đồ Án An Toàn Thông Tin

> **Đề tài:** Khai thác lỗ hổng Web OWASP Top 10 và giải pháp khắc phục, tập trung vào SQL Injection và Cross-Site Scripting trên ứng dụng thương mại điện tử giả lập

---

## Thông Tin Báo Cáo

| Mục | Nội dung |
|---|---|
| **Tên đề tài** | Phân Tích, Khai Thác và Khắc Phục Lỗ Hổng SQL Injection & XSS trên TMĐT Giả Lập |
| **Công nghệ** | Node.js, Express.js, MySQL, EJS, Docker |
| **Ứng dụng mô phỏng** | ShopVN — Cửa hàng điện tử trực tuyến |
| **Lỗ hổng nghiên cứu** | SQL Injection (3 điểm) + XSS (Stored, Reflected, DOM-based) |
| **Môi trường** | Localhost/Docker — Hoàn toàn cô lập |

---

## CHƯƠNG 1: GIỚI THIỆU ĐỀ TÀI

### 1.1 Bối Cảnh và Vấn Đề

- Sự phát triển của thương mại điện tử và dữ liệu người dùng nhạy cảm
- Thống kê vi phạm bảo mật liên quan đến SQLi và XSS (OWASP 2021)
- Tại sao lỗ hổng cũ vẫn tồn tại trong các hệ thống hiện đại
- Ví dụ thực tế: Heartland Payment (130M thẻ), Twitter XSS worm 2011

### 1.2 Lý Do Chọn Đề Tài

- Tầm quan trọng của SQLi và XSS trong OWASP Top 10
- Tính phổ biến trong ứng dụng TMĐT thực tế
- Khả năng demo trực quan, dễ hiểu khi thuyết trình

### 1.3 Mục Tiêu Đề Tài

**Mục tiêu tổng quát:** Xây dựng môi trường lab thực hành để phân tích, khai thác và khắc phục SQLi + XSS

**Mục tiêu cụ thể:**
1. Tìm hiểu lý thuyết OWASP Top 10, SQLi, XSS (3 loại)
2. Xây dựng ứng dụng TMĐT giả lập (ShopVN) với 6 lỗ hổng
3. Thực hiện khai thác từng lỗ hổng trong môi trường lab
4. Triển khai giải pháp khắc phục và kiểm chứng hiệu quả

### 1.4 Phạm Vi Nghiên Cứu

| Trong phạm vi | Ngoài phạm vi |
|---|---|
| Ứng dụng ShopVN (tự xây dựng) | Bất kỳ website thật nào |
| Localhost/Docker | Mạng internet công cộng |
| SQLi (3 loại) + XSS (3 loại) | CSRF, IDOR, XXE và các lỗ hổng khác |

### 1.5 Phương Pháp Nghiên Cứu

- Nghiên cứu tài liệu: OWASP Testing Guide, OWASP Top 10 2021
- Thực nghiệm có kiểm soát: Cài cắm lỗ hổng có chủ đích, khai thác thủ công
- So sánh phân tích: Đánh giá trước/sau khi vá lỗi

---

## CHƯƠNG 2: CƠ SỞ LÝ THUYẾT

### 2.1 OWASP Top 10 (2021)

- Giới thiệu tổ chức OWASP và mục đích Top 10
- Bảng 10 rủi ro bảo mật phổ biến nhất
- Vị trí của SQLi và XSS: **A03:2021 — Injection**
- Tại sao A03 nguy hiểm và phổ biến

### 2.2 SQL Injection

#### 2.2.1 Định Nghĩa và Cơ Chế
- Input không đáng tin cậy + string concatenation = SQLi
- Ví dụ minh họa cơ bản

#### 2.2.2 Phân Loại SQLi
| Loại | Cơ chế | Khi nào xảy ra |
|---|---|---|
| Classic (In-band) | Kết quả trả về trực tiếp | App hiển thị output |
| Error-based | Khai thác thông báo lỗi | App hiện lỗi DB |
| Union-based | UNION SELECT để lấy dữ liệu | Có thể biết số cột |
| Blind (Boolean) | True/False inference | App không hiện kết quả |
| Time-based | Dùng SLEEP() | Khi blind không hiệu quả |

#### 2.2.3 Hậu Quả
- Authentication bypass, data extraction, data modification, OS command execution

#### 2.2.4 Biện Pháp Phòng Chống
- Prepared Statements (Parameterized Queries) — **Hiệu quả nhất**
- Stored Procedures an toàn
- Input validation và whitelist
- Principle of Least Privilege cho DB user

### 2.3 Cross-Site Scripting (XSS)

#### 2.3.1 Định Nghĩa và Cơ Chế
- Render dữ liệu không tin cậy mà không encode → XSS
- Khác biệt với SQLi: tấn công người dùng, không phải server

#### 2.3.2 Ba Loại XSS
| Loại | Cơ chế | Độ nguy hiểm |
|---|---|---|
| Reflected XSS | Payload phản chiếu qua URL | Medium |
| Stored XSS | Payload lưu vào DB | High |
| DOM-based XSS | Xử lý hoàn toàn phía client | Medium |

#### 2.3.3 Hậu Quả
- Session hijacking, keylogging, phishing, drive-by download

#### 2.3.4 Biện Pháp Phòng Chống
- Output Encoding (HTML entities)
- Input Sanitization
- Content Security Policy (CSP)
- HTTPOnly + SameSite cookies

---

## CHƯƠNG 3: MÔ HÌNH TRIỂN KHAI LAB

### 3.1 Tổng Quan Hệ Thống ShopVN

- Giới thiệu ứng dụng TMĐT giả lập
- Hai phiên bản: Vulnerable (port 3000) và Secure (port 3001)
- Cùng database, cùng giao diện — khác cách xử lý input

### 3.2 Công Nghệ Sử Dụng

| Thành phần | Công nghệ | Lý do chọn |
|---|---|---|
| Runtime | Node.js 18 | Phổ biến, cú pháp rõ ràng |
| Framework | Express.js 4 | Nhẹ, dễ thêm middleware |
| Template | EJS | Dễ thấy `<%- %>` vs `<%= %>` |
| Database | MySQL 8.0 | Phổ biến, dễ demo SQLi |
| Container | Docker Compose | Tái tạo môi trường dễ dàng |
| Bảo mật | Helmet, express-session, xss | Thư viện chuẩn |

### 3.3 Kiến Trúc Hệ Thống
*(Sơ đồ mô tả luồng dữ liệu từ Browser → Express → MySQL)*

### 3.4 Cơ Sở Dữ Liệu
- Schema: users, categories, products, comments, orders, order_items
- Seed data: 4 users, 4 categories, 11 products, 6 comments, 5 orders

### 3.5 Các Chức Năng Chính

| Chức năng | URL | Lỗ hổng (Vulnerable) | Fix (Secure) |
|---|---|---|---|
| Đăng nhập | POST /login | SQLi #1 | Prepared Statement |
| Tìm kiếm | GET /search | SQLi #2 + Reflected XSS | Prepared Stmt + `<%= %>` |
| Chi tiết SP | GET /product/:id | SQLi #3 | isInt() + Prepared Stmt |
| Bình luận | POST /comment | Stored XSS | Sanitize + `<%= %>` |
| Welcome | GET /welcome# | DOM XSS | textContent |

---

## CHƯƠNG 4: KỊCH BẢN KHAI THÁC VÀ PHÒNG THỦ

### 4.1 Kịch Bản 1: SQL Injection — Authentication Bypass

- **Mục tiêu:** Đăng nhập admin không cần password
- **Payload:** `admin'--` và `' OR '1'='1'--`
- **Code phân tích:** String concatenation vs Prepared Statement
- **Kết quả trước/sau:** Screenshot demo

### 4.2 Kịch Bản 2: SQL Injection — Union-based Data Extraction

- **Mục tiêu:** Trích xuất toàn bộ bảng users qua search
- **Payload:** `%' UNION SELECT 1,2,username,password,...FROM users-- -`
- **Kết quả:** Hiển thị password của tất cả users

### 4.3 Kịch Bản 3: SQL Injection — URL Parameter Injection

- **Payload:** `/product/0 UNION SELECT 1,2,username,password...`
- **Fix:** `.isInt()` validation chặn toàn bộ

### 4.4 Kịch Bản 4: Stored XSS — Bình Luận

- **Payload:** `<script>alert('Stored XSS!')</script>`
- **Code phân tích:** `<%- %>` vs `<%= %>` trong EJS
- **Kết quả:** Script thực thi trên mọi trình duyệt xem trang

### 4.5 Kịch Bản 5: Reflected XSS — Tìm Kiếm

- **Payload:** `<script>alert('Reflected XSS!')</script>` trong URL
- **Fix:** Đổi `<%- q %>` thành `<%= q %>`

### 4.6 Kịch Bản 6: DOM-based XSS — URL Hash

- **Payload:** `/welcome#<img src=x onerror=alert('DOM XSS!')>`
- **Fix:** `innerHTML` → `textContent`
- **Đặc điểm:** Server không thấy payload (hash không được gửi lên server)

---

## CHƯƠNG 5: ĐÁNH GIÁ KẾT QUẢ

### 5.1 Kết Quả Kiểm Thử

| Tấn công | Vulnerable | Secure | Biện pháp vá |
|---|---|---|---|
| SQLi Login | Bypass | Chặn | Prepared Statement |
| SQLi Search (UNION) | Lộ DB | Chặn | Parameterized LIKE |
| SQLi Product ID | Lộ DB | Chặn | isInt() + Prepared Stmt |
| Stored XSS | Thực thi | Chặn | `<%= %>` + xss lib |
| Reflected XSS | Thực thi | Chặn | `<%= %>` |
| DOM XSS | Thực thi | Chặn | textContent |
| Cookie theft | Có thể | Chặn | httpOnly cookie |
| Admin privilege escalation | Có thể | Chặn | Server-side session |

### 5.2 Đánh Giá Hiệu Quả Từng Biện Pháp

- Prepared Statements: **Hiệu quả 100%** với SQLi
- Output Encoding: **Hiệu quả 100%** với XSS khi render
- textContent: **Hiệu quả 100%** với DOM XSS
- CSP: **Lớp bảo vệ bổ sung** khi output encoding bị bypass
- HTTPOnly Cookie: **Giảm thiệt hại** khi XSS xảy ra

### 5.3 HTTP Security Headers (Helmet.js)

Các header bảo mật đã áp dụng trên phiên bản Secure:
- `Content-Security-Policy`
- `X-Frame-Options: SAMEORIGIN`
- `X-Content-Type-Options: nosniff`
- `Strict-Transport-Security`

---

## CHƯƠNG 6: KẾT LUẬN VÀ BÀI HỌC KINH NGHIỆM

### 6.1 Kết Luận

- Đã xây dựng thành công môi trường lab thực hành
- Demo được 6 lỗ hổng bảo mật và 6 biện pháp khắc phục tương ứng
- Chứng minh hiệu quả của Prepared Statements và Output Encoding

### 6.2 Bài Học Kinh Nghiệm

1. **SQLi:** Không bao giờ nối chuỗi input vào SQL — luôn dùng Prepared Statement
2. **XSS:** Luôn encode output khi render dữ liệu người dùng
3. **Defense in Depth:** Một biện pháp chưa đủ — cần nhiều lớp bảo vệ
4. **Secure by Default:** Bảo mật phải được xây dựng từ đầu, không phải thêm vào sau

### 6.3 Hướng Phát Triển

- Mở rộng nghiên cứu sang CSRF, IDOR, Broken Authentication
- Tích hợp công cụ DAST như OWASP ZAP vào CI/CD pipeline
- Nghiên cứu bảo mật API (REST API security)
- Thêm rate limiting, brute force protection

### 6.4 Tuyên Bố Đạo Đức

Toàn bộ nội dung khai thác được thực hiện trên ứng dụng tự xây dựng trong môi trường cô lập (localhost/Docker). Mục đích hoàn toàn là học tập và nâng cao nhận thức bảo mật. Không có hệ thống thật nào bị ảnh hưởng.

---

## PHỤ LỤC

### A. Tài Liệu Tham Khảo
- OWASP Top 10 2021: https://owasp.org/Top10/
- OWASP Testing Guide v4
- CWE-89: SQL Injection
- CWE-79: Cross-site Scripting
- mysql2 Documentation: Parameterized Queries
- Helmet.js Documentation
- express-validator Documentation

### B. Source Code Quan Trọng
*(Đính kèm các đoạn code lỗ hổng và đã vá)*

### C. Screenshots Minh Họa
*(Xem SCREENSHOT_CHECKLIST.md để biết danh sách ảnh cần chụp)*

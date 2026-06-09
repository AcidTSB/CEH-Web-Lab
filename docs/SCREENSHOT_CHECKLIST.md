# 📸 SCREENSHOT CHECKLIST — Danh Sách Ảnh Cần Chụp Cho Báo Cáo

> Chụp theo thứ tự này để tạo bộ ảnh đầy đủ cho báo cáo đồ án.  
> Lưu vào thư mục `screenshots/` với tên file gợi ý bên dưới.

---

## 🏗️ Nhóm 1: Môi Trường Lab

### 1.1 Cấu trúc project
- [ ] **01_project_structure.png** — Cây thư mục project trong VS Code
- [ ] **02_docker_compose.png** — Nội dung file `docker-compose.yml`
- [ ] **03_docker_ps.png** — Terminal: `docker-compose ps` với 3 container running

### 1.2 Database
- [ ] **04_db_schema.png** — ERD hoặc bảng liệt kê các tables
- [ ] **05_db_users.png** — MySQL: `SELECT * FROM users;` (plain-text passwords!)
- [ ] **06_db_products.png** — MySQL: `SELECT id, name, price FROM products LIMIT 5;`

---

## 🌐 Nhóm 2: Giao Diện Web

### 2.1 So sánh 2 phiên bản
- [ ] **07_home_vulnerable.png** — `http://localhost:3000` — Banner đỏ VULNERABLE
- [ ] **08_home_secure.png** — `http://localhost:3001` — Banner xanh SECURE
- [ ] **09_comparison_side_by_side.png** — 2 browser cạnh nhau (nếu màn hình đủ lớn)

### 2.2 Các trang chức năng
- [ ] **10_product_list.png** — Trang danh sách sản phẩm
- [ ] **11_product_detail.png** — Trang chi tiết sản phẩm (có form bình luận)
- [ ] **12_search_page.png** — Trang tìm kiếm
- [ ] **13_admin_page.png** — Trang admin (sau khi đăng nhập)

---

## 💉 Nhóm 3: SQL Injection Demo

### 3.1 SQLi Login (Vulnerable — Port 3000)
- [ ] **14_sqli_login_form.png** — Form login với payload `admin'--` đã nhập
- [ ] **15_sqli_login_success.png** — Trang chủ sau khi bypass thành công (hiện "Xin chào admin")
- [ ] **16_sqli_login_console.png** — Console terminal server in ra query bị inject

### 3.2 SQLi Login (Secure — Port 3001)
- [ ] **17_sqli_login_blocked.png** — Thông báo "Sai tài khoản hoặc mật khẩu!" khi dùng payload

### 3.3 SQLi Search Union-based (Vulnerable — Port 3000)
- [ ] **18_sqli_search_payload.png** — URL bar với UNION payload
- [ ] **19_sqli_search_result.png** — Trang kết quả hiển thị dữ liệu users thay vì sản phẩm

### 3.4 SQLi Search (Secure — Port 3001)
- [ ] **20_sqli_search_blocked.png** — Trang tìm kiếm: "Không tìm thấy kết quả" (payload không hoạt động)

### 3.5 SQLi Product ID (Vulnerable — Port 3000)
- [ ] **21_sqli_product_payload.png** — URL: `/product/0 UNION SELECT...`
- [ ] **22_sqli_product_result.png** — Trang hiển thị dữ liệu users từ UNION query

### 3.6 SQLi Product ID (Secure — Port 3001)
- [ ] **23_sqli_product_blocked.png** — HTTP 400: "ID sản phẩm không hợp lệ!"

---

## 🔴 Nhóm 4: XSS Demo

### 4.1 Stored XSS — Comment (Vulnerable — Port 3000)
- [ ] **24_xss_stored_form.png** — Form bình luận với payload `<script>alert('XSS!')</script>`
- [ ] **25_xss_stored_alert.png** — Alert popup xuất hiện khi vào trang sản phẩm
- [ ] **26_xss_stored_db.png** — MySQL: `SELECT content FROM comments;` (payload được lưu)

### 4.2 Stored XSS — Comment (Secure — Port 3001)
- [ ] **27_xss_stored_blocked.png** — Comment hiển thị như text: `<script>alert...</script>`

### 4.3 Reflected XSS — Search (Vulnerable — Port 3000)
- [ ] **28_xss_reflected_url.png** — URL bar với payload XSS
- [ ] **29_xss_reflected_alert.png** — Alert popup khi trang load

### 4.4 Reflected XSS — Search (Secure — Port 3001)
- [ ] **30_xss_reflected_blocked.png** — Payload hiển thị như text trong kết quả tìm kiếm

### 4.5 DOM XSS — Hash (Vulnerable — Port 3000)
- [ ] **31_xss_dom_url.png** — URL: `localhost:3000/welcome#<img src=x onerror=alert(1)>`
- [ ] **32_xss_dom_alert.png** — Alert popup
- [ ] **33_xss_dom_network.png** — DevTools Network: hash KHÔNG xuất hiện trong request URL

### 4.6 DOM XSS — Hash (Secure — Port 3001)
- [ ] **34_xss_dom_blocked.png** — Text hiển thị nguyên vẹn: `Xin chào, <img src=x onerror=alert(1)>!`

---

## 🔒 Nhóm 5: Kiểm Tra Biện Pháp Bảo Mật

### 5.1 Code comparison
- [ ] **35_code_sqli_vulnerable.png** — Code app-vulnerable/app.js: string concatenation
- [ ] **36_code_sqli_fixed.png** — Code app-secure/app.js: prepared statement
- [ ] **37_code_xss_vulnerable.png** — Template với `<%- comment.content %>`
- [ ] **38_code_xss_fixed.png** — Template với `<%= comment.content %>`

### 5.2 HTTP Security Headers
- [ ] **39_headers_vulnerable.png** — DevTools → Network → Response Headers của port 3000 (thiếu CSP)
- [ ] **40_headers_secure.png** — DevTools → Network → Response Headers của port 3001 (có CSP, X-Frame-Options...)

### 5.3 Cookie Security
- [ ] **41_cookie_vulnerable.png** — DevTools → Application → Cookies: `user` cookie, httpOnly = ❌
- [ ] **42_cookie_secure.png** — DevTools → Application → Cookies: `connect.sid`, httpOnly = ✅

### 5.4 Trang DOM XSS Comparison
- [ ] **43_dom_xss_code_compare.png** — Trang `/welcome` port 3001 hiển thị code so sánh innerHTML vs textContent

---

## 📊 Nhóm 6: Kết Quả và Bảng So Sánh

- [ ] **44_test_results_table.png** — Bảng kết quả kiểm thử (chụp từ TEST_RESULTS.md)
- [ ] **45_final_comparison.png** — Bảng so sánh trước/sau khi vá từ SECURITY_ANALYSIS.md

---

## 💡 Gợi Ý Chụp Ảnh Đẹp

### Cài đặt trước khi chụp
1. **Zoom browser:** Ctrl+0 để reset về 100%, hoặc zoom đến mức nhìn rõ text
2. **Ẩn bookmarks bar:** Ctrl+Shift+B để màn hình clean hơn
3. **Full screen:** F11 khi chụp giao diện web
4. **Resize cửa sổ:** 1280x800 hoặc 1440x900 để ảnh cân đối

### Công cụ chụp ảnh
- **Windows:** Win+Shift+S (Snip & Sketch) — chọn vùng cụ thể
- **Chrome Extension:** GoFullPage — chụp toàn trang
- **Lightshot** — chú thích và highlight

### Chú thích ảnh
- Dùng **red box** để highlight phần quan trọng
- Thêm **arrow** chỉ vào payload hoặc lỗi
- Thêm **label** "Vulnerable" / "Secure" ở góc ảnh

---

## 📁 Tổ Chức File Ảnh

```
screenshots/
├── 01_environment/     ← Nhóm 1: Môi trường lab
├── 02_interface/       ← Nhóm 2: Giao diện
├── 03_sqli/            ← Nhóm 3: SQL Injection
│   ├── vulnerable/
│   └── secure/
├── 04_xss/             ← Nhóm 4: XSS
│   ├── stored/
│   ├── reflected/
│   └── dom/
└── 05_defense/         ← Nhóm 5: Biện pháp bảo mật
```

---

*Ưu tiên chụp ảnh nhóm 3 và 4 trước — đây là phần quan trọng nhất trong báo cáo.*

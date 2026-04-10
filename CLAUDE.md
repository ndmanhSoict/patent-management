# Patent Management System — Quản lý bằng sáng chế

## Tech Stack
- Backend: Node.js + Express
- Frontend: React + MUI v7
- Database: MySQL 8.x, utf8mb4_unicode_ci
- Auth: JWT Access Token (15min) + Refresh Token (7 days, httpOnly cookie)
- File upload: multer + sharp (resize)
- PDF export: pdfkit
- Rate limiting: express-rate-limit

## Project Structure
patent-management/
  /backend
    /src
      /routes
      /controllers
      /middleware
      /models
    app.js
    .env.example
  /frontend
    /src
      /pages
      /components
      /hooks
      /api
  /db
    /migrations
    /seeds
  CLAUDE.md

## Roles & Permissions
- admin: full CRUD patents, manage users, view logs
- staff: create/edit patents, upload images, search
- user: search, view, export PDF

## Coding Rules
- All API routes: /api/...
- Soft delete only: dùng deleted_at field, không bao giờ hard delete
- Vietnamese support: luôn dùng utf8mb4_unicode_ci
- Password: bcrypt cost 12
- Khóa tài khoản sau 5 lần đăng nhập sai
- Role middleware: requireRole('admin') hoặc requireRole('admin','staff')
- Input validation: dùng joi cho tất cả request body
- Error response: { success: false, message: "..." }
- Success response: { success: true, data: ... }

## Roles
- admin: full CRUD patents, manage users, view logs
- staff: create/edit/delete patents, upload images, search
- user: search, view, export PDF only

## Key Commands
- cd backend && npm run dev     → Start backend (port 5000)
- cd frontend && npm start      → Start frontend (port 3000)
- npm run migrate               → Run all DB migrations in order
- npm run seed                  → Insert demo data

## Search API
GET /api/patents/search?q=keyword&author=name&category_id=3&year_from=2015&year_to=2023&sort=year_desc&page=1&limit=20

## Use Cases cần implement
UC01: Đăng ký tài khoản (email, password, họ tên)
UC02: Đăng nhập → JWT, khóa sau 5 lần sai
UC03: Đổi/quên mật khẩu qua email
UC04: Thêm bằng sáng chế (tiêu đề, mã số, tác giả, năm, lĩnh vực, mô tả, ảnh)
UC05: Xem chi tiết bằng sáng chế
UC06: Sửa bằng sáng chế + ghi audit log
UC07: Xóa mềm bằng sáng chế (soft delete, admin only)
UC08: Tìm kiếm cơ bản (title, author, code, year, category)
UC09: Tìm kiếm nâng cao (kết hợp điều kiện, lọc năm, sắp xếp)
UC10: Xuất PDF danh sách hoặc chi tiết 1 bằng
UC11: Quản lý tài khoản (admin: xem, sửa, khóa/mở, phân quyền)
UC12: Upload & quản lý ảnh (upload, preview, xóa ảnh cũ)
UC13: Quản lý tác giả (CRUD, liên kết với bằng)
UC14: Cấu hình danh mục lĩnh vực khoa học (admin only)

## Database Tables
users, patents, authors, patent_authors, categories, patent_images, audit_logs
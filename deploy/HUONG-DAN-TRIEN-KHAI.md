# Đưa LIKEFOOD lên VPS và nối tên miền

Cách chạy: Ubuntu 22.04/24.04 + Node.js 20 + MariaDB + systemd + Nginx + HTTPS miễn phí (Let's Encrypt).

**Chạy riêng, không đụng dự án khác trên VPS:** thư mục riêng `/opt/likefood`, Node.js riêng trong `/opt/likefood/.runtime` (không thay Node của hệ thống), dịch vụ systemd riêng tên `likefood` (không dùng chung PM2 với dự án khác) trên cổng trống riêng (từ 3100), database riêng `likefood_db` + user riêng (dùng lại MySQL/MariaDB đang có, không cài đè), file Nginx riêng cho tên miền này (không xóa/sửa site khác), không bật/sửa tường lửa.
VPS tối thiểu: 2 vCPU, 2 GB RAM (khuyên 4 GB), 20 GB ổ đĩa.

## 1. Trên máy Windows của bạn

Mở PowerShell trong thư mục `likefoodnew`:

```powershell
powershell -ExecutionPolicy Bypass -File deploy\export-db.ps1
powershell -ExecutionPolicy Bypass -File deploy\package-for-vps.ps1
```

- Lệnh 1 xuất database hiện tại ra `deploy\db\weblikefood_<ngày>.sql`.
- Lệnh 2 tạo file nén `..\likefood-deploy.tar.gz` (không chứa `node_modules`, `.next`, và **không chứa file `.env`** — mật khẩu/khóa bí mật không bị gửi đi).

Tạo file cấu hình production: copy `deploy\env.production.example` thành `.env.production`, điền tên miền, khóa bí mật, SMTP, Stripe, AI… (xem chú thích trong file).

## 2. Trỏ tên miền về VPS

Ở trang quản lý tên miền, tạo 2 bản ghi DNS:

| Loại | Tên | Giá trị |
|---|---|---|
| A | `@` | IP của VPS |
| A | `www` | IP của VPS |

Đợi 5–30 phút để DNS cập nhật.

## 3. Gửi file lên VPS và cài đặt

```powershell
scp ..\likefood-deploy.tar.gz root@IP_VPS:/opt/
scp .env.production root@IP_VPS:/opt/
```

Đăng nhập VPS (`ssh root@IP_VPS`) rồi chạy:

```bash
mkdir -p /opt/likefood && tar -xzf /opt/likefood-deploy.tar.gz -C /opt/likefood
mv /opt/.env.production /opt/likefood/.env.production
cd /opt/likefood
DOMAIN=ten-mien-cua-ban.com DB_PASS='mat-khau-database-manh' bash deploy/setup-vps.sh
```

Script tự cài (nếu thiếu) Node.js riêng, MariaDB, Nginx, nhập database, build web, chạy web và bật HTTPS (nếu DNS đã trỏ đúng).

## 4. Sau khi lên

- Xem log: `tail -f /opt/likefood/logs/*.log` · Khởi động lại: `systemctl restart likefood`
- Cập nhật code lần sau: upload bản mới, giải nén đè, rồi `bash scripts/deploy.sh`
- Thay đổi database mới (file trong `prisma/sql/`): `mysql -uroot likefood_db < prisma/sql/<file>.sql`
- Sao lưu database hằng ngày: `bash scripts/backup-db.sh`

## 5. Việc cần làm trước khi mở bán thật

- Xóa dữ liệu demo nếu không muốn giữ: `mysql -uroot likefood_db < prisma/sql/demo/2026-12-16_remove_demo_data.sql`
- Đổi mật khẩu tài khoản admin.
- Webhook ngân hàng (SePay/Casso…): đặt `BANK_WEBHOOK_SECRET` (chuỗi ngẫu nhiên ≥ 16 ký tự, tạo bằng `openssl rand -hex 24`) trong `.env.production` trên VPS rồi `systemctl restart likefood`; ở dịch vụ gửi webhook, khai báo URL `https://<tên-miền>/api/webhooks/bank` và cùng secret đó (SePay: kiểu xác thực API Key → header `Authorization: Apikey <secret>`; Casso: Secure token). Thiếu secret thì webhook luôn trả 401.
- Stripe: thêm webhook `https://<tên-miền>/api/webhooks/stripe`.
- Google đăng nhập: thêm `https://<tên-miền>/api/auth/callback/google` vào OAuth.
- Google Search Console: xác minh tên miền, gửi `https://<tên-miền>/sitemap.xml`.

# Deployment

ต้องจดโดเมนก่อน: Sanctum cookie ต้องให้เว็บและ API อยู่ภายใต้โดเมนหลักเดียวกัน (เช่น `harperfun.com` และ `api.harperfun.com`)

## .env (production)
```
APP_ENV=production
APP_DEBUG=false
APP_URL=https://api.harperfun.com
FRONTEND_URL=https://harperfun.com,https://www.harperfun.com
SESSION_DOMAIN=.harperfun.com
SESSION_SECURE_COOKIE=true
SANCTUM_STATEFUL_DOMAINS=harperfun.com,www.harperfun.com
```
Frontend: `NEXT_PUBLIC_API_URL=https://api.harperfun.com`

## Nginx (api.harperfun.com)
```nginx
server {
  listen 443 ssl http2;
  server_name api.harperfun.com;
  add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
  add_header X-Content-Type-Options "nosniff" always;
  add_header X-Frame-Options "DENY" always;
  add_header Referrer-Policy "strict-origin-when-cross-origin" always;
  add_header Content-Security-Policy "default-src 'self'; connect-src 'self' https://api.harperfun.com; img-src 'self' data: https:; script-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'" always;
  root /var/www/harperfun/backend/public;
  index index.php;
  # ssl_certificate ... (certbot --nginx)
  location / { try_files $uri /index.php?$query_string; }
  location ~ \.php$ {
    include snippets/fastcgi-php.conf;
    fastcgi_pass unix:/run/php/php8.3-fpm.sock;
  }
  location ~ /\.(?!well-known) { deny all; }
}
```
Frontend (harperfun.com): `proxy_pass http://127.0.0.1:3000;` รัน `npm start` ผ่าน systemd หรือ pm2

## Production checklist
```bash
php artisan config:cache && php artisan route:cache
```
- Queue worker (ถ้าเพิ่ม job ภายหลัง): `php artisan queue:work --tries=3` ผ่าน systemd
- ตั้ง Webhook URL ใน Opn Dashboard เป็น `https://api.harperfun.com/api/payments/webhook` และใส่ webhook secret ใน `OPN_WEBHOOK_SECRET`
- เปลี่ยนจาก `skey_test_` เป็น live key เมื่อทดสอบครบเท่านั้น
- Backup: `mysqldump --single-transaction harperfun | gzip > /backup/hf-$(date +%F).sql.gz` ผ่าน cron รายวัน และเก็บสำเนานอกเครื่อง
- Firewall: เปิดเฉพาะ 22, 80, 443 บน VPS เว็บ

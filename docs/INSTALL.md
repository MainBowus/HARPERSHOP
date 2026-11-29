# Installation (Ubuntu 22.04/24.04, VPS Website)

```bash
sudo apt update && sudo apt install -y nginx mariadb-server redis-server unzip git \
  php8.3-fpm php8.3-cli php8.3-mysql php8.3-redis php8.3-mbstring php8.3-xml php8.3-curl php8.3-bcmath php8.3-zip
# Composer: https://getcomposer.org/download/    Node 20 LTS: https://nodejs.org
```

## Database
```sql
CREATE DATABASE harperfun CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'harperfun'@'127.0.0.1' IDENTIFIED BY 'รหัสผ่านที่แข็งแรง';
GRANT ALL ON harperfun.* TO 'harperfun'@'127.0.0.1';
```
MariaDB ต้อง bind เฉพาะ `127.0.0.1` (ห้ามเปิด public) และตั้ง redis `requirepass`

## Backend
```bash
./scripts/setup-backend.sh
cd backend && nano .env
php artisan migrate --force --seed
php artisan hf:make-admin you@example.com
php artisan hf:create-server-key "survival-1"     # เก็บ key_id/secret ไว้ใส่ Plugin
```
Scheduler: `* * * * * cd /var/www/harperfun/backend && php artisan schedule:run >> /dev/null 2>&1`

## Frontend
```bash
cd frontend && cp .env.example .env.local   # ตั้ง NEXT_PUBLIC_API_URL
npm ci && npm run build && npm start
```

#!/usr/bin/env bash
# สร้าง Laravel 11 ใหม่ใน ./backend แล้วนำไฟล์ของ HARPERFUN จาก backend-overlay ทับลงไป
# ต้องมี: PHP >= 8.2, Composer, ext: pdo_mysql, redis, mbstring, xml, curl, bcmath
set -euo pipefail
cd "$(dirname "$0")/.."

if [ -d backend ]; then echo "backend/ มีอยู่แล้ว ลบหรือเปลี่ยนชื่อก่อนรันสคริปต์นี้"; exit 1; fi

composer create-project laravel/laravel:^11.0 backend --prefer-dist --no-interaction
cd backend
php artisan install:api --no-interaction        # ติดตั้ง Sanctum
rm -f database/migrations/*_create_personal_access_tokens_table.php.bak
cd ..
cp -R backend-overlay/. backend/
cd backend
[ -f .env ] || cp .env.example .env
php artisan key:generate
echo "เสร็จ: แก้ backend/.env แล้วรัน  php artisan migrate --seed"

#!/usr/bin/env bash
set -uo pipefail
cd "$(dirname "$0")/.."
ROOT=$(pwd)

echo "== 1/6 ติดตั้งโปรแกรม (apt) =="
sudo apt update
sudo apt install -y curl git unzip openssl software-properties-common \
  php-cli php-mysql php-mbstring php-xml php-curl php-bcmath php-zip php-sqlite3 \
  composer mariadb-server redis-server

# Laravel 11 ต้องใช้ PHP 8.2+ ถ้าเก่ากว่า (เช่น Ubuntu 22.04) เพิ่ม PPA
if ! php -r 'exit(PHP_VERSION_ID>=80200?0:1);'; then
  echo "PHP เก่ากว่า 8.2 -> ติดตั้ง 8.3 จาก ppa:ondrej/php"
  sudo add-apt-repository -y ppa:ondrej/php && sudo apt update
  sudo apt install -y php8.3-cli php8.3-mysql php8.3-mbstring php8.3-xml php8.3-curl php8.3-bcmath php8.3-zip php8.3-sqlite3
  sudo update-alternatives --set php /usr/bin/php8.3
fi
php -v | head -1

# Next.js ต้องใช้ Node 20+
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt install -y nodejs
fi
node -v

sudo systemctl enable --now mariadb redis-server
sleep 5

echo "== 2/6 สร้างฐานข้อมูล =="
DB_PASS=$(openssl rand -hex 12)
sudo mariadb <<SQL || { echo "เข้า MariaDB ไม่ได้: ส่งข้อความ error มาให้ผม"; exit 1; }
CREATE DATABASE IF NOT EXISTS harperfun CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'harperfun'@'127.0.0.1' IDENTIFIED BY '${DB_PASS}';
ALTER USER 'harperfun'@'127.0.0.1' IDENTIFIED BY '${DB_PASS}';
GRANT ALL ON harperfun.* TO 'harperfun'@'127.0.0.1';
FLUSH PRIVILEGES;
SQL

echo "== 3/6 สร้าง Backend =="
if [ ! -d backend ]; then ./scripts/setup-backend.sh || exit 1; else echo "มี backend/ แล้ว ข้ามขั้นสร้าง"; fi
cd backend
composer require predis/predis --no-interaction
cp -f .env.example .env
php artisan key:generate
sed -i "s/^DB_PASSWORD=.*/DB_PASSWORD=${DB_PASS}/" .env
sed -i "s/^REDIS_CLIENT=.*/REDIS_CLIENT=predis/" .env
php artisan migrate --seed --force || { echo "migrate ล้มเหลว: ส่งข้อความ error มาให้ผม"; exit 1; }

echo "== 4/6 รันเทสต์ Backend =="
php artisan test || echo ">> มีเทสต์ไม่ผ่าน: ส่งผลมาให้ผมแก้ (ยังไปต่อได้)"

echo "== 5/6 ติดตั้ง Frontend =="
cd "$ROOT/frontend"
[ -f .env.local ] || cp .env.example .env.local
npm install
npm run typecheck || echo ">> typecheck มี error: ส่งผลมาให้ผมแก้ (ยังไปต่อได้)"

echo "== 6/6 เปิดเซิร์ฟเวอร์ =="
cd "$ROOT/backend" && php artisan serve --port=8000 >/tmp/hf-api.log 2>&1 &
API_PID=$!
cd "$ROOT/frontend" && npm run dev >/tmp/hf-web.log 2>&1 &
WEB_PID=$!
trap 'kill $API_PID $WEB_PID 2>/dev/null' EXIT INT TERM
sleep 8
echo
echo "เว็บ:  http://localhost:3000"
echo "API:   http://localhost:8000"
echo "สมัครสมาชิกบนเว็บ แล้วตั้งเป็นแอดมินด้วย:"
echo "  cd backend && php artisan hf:make-admin อีเมลที่สมัคร"
echo "กด Ctrl+C เพื่อหยุดเซิร์ฟเวอร์ (log: /tmp/hf-api.log, /tmp/hf-web.log)"
xdg-open http://localhost:3000 >/dev/null 2>&1
wait

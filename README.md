# UrSPI Camera System

IP kamera va xonalarni boshqarish tizimi. Frontend Vite + React, backend Express + SQLite, video oqimi FFmpeg orqali MJPEG.

## Serverda Docker orqali ishga tushirish

1. Loyihani serverga oling.
2. `.env` faylini oching va baza hamda default userlarni o'zingiz yozing.
3. Ishga tushiring:

```bash
docker compose up -d --build
```

4. Tekshirish:

```bash
docker compose ps
curl -H "Host: camera.urspi.uz" http://127.0.0.1/
```

Baza `./data/database.sqlite` da saqlanadi. Default userlar faqat `users` jadvali bo'sh bo'lganda `.env` dan yaratiladi.

## `.env`

```env
PORT=5000
HOST=0.0.0.0
HTTP_PORT=80
DOMAIN=camera.urspi.uz

DB_PATH=/data/database.sqlite

DEFAULT_ADMIN_FULLNAME=
DEFAULT_ADMIN_USERNAME=
DEFAULT_ADMIN_PASSWORD=

DEFAULT_OPERATOR_FULLNAME=
DEFAULT_OPERATOR_USERNAME=
DEFAULT_OPERATOR_PASSWORD=
```

`DEFAULT_ADMIN_USERNAME` va `DEFAULT_ADMIN_PASSWORD` majburiy. Operator maydonlari ixtiyoriy.

Agar serverda 80-port band bo'lsa, `.env` da `HTTP_PORT=8080` qiling.

## Nginx: camera.urspi.uz

Docker ichidagi Nginx `camera.urspi.uz` domeni va 80-port uchun sozlangan:

- `/` — frontend
- `/api/` — backend
- `/api/cameras/` — live stream va snapshot (buffer o'chirilgan)

Agar serverda allaqachon host Nginx bo'lsa:

1. `.env` da `HTTP_PORT=8080` qiling.
2. `nginx/camera.urspi.uz.conf` faylini host Nginx ga ulang:

```bash
sudo cp nginx/camera.urspi.uz.conf /etc/nginx/sites-available/camera.urspi.uz
sudo ln -sf /etc/nginx/sites-available/camera.urspi.uz /etc/nginx/sites-enabled/camera.urspi.uz
sudo nginx -t
sudo systemctl reload nginx
```

Bu holda host Nginx `camera.urspi.uz` so'rovlarini `127.0.0.1:8080` ga uzatadi.

## Foydali buyruqlar

```bash
docker compose logs -f
docker compose restart
docker compose down
```

Backend konteyneri kameralarning IP/RTSP manzillariga server tarmog'idan kira olishi kerak.

#!/bin/sh
set -eu
cd "$(dirname "$0")/.."

if [ ! -f .env ]; then
  echo 'فایل .env پیدا نشد. در ریشه cp .env.example .env را اجرا و رمزها را عوض کنید.' >&2
  exit 1
fi

docker compose up -d --build --wait --wait-timeout 180
docker compose ps -a

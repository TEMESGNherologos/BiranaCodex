#!/bin/sh
APP_DIR="$(cd "$(dirname "$0")" && pwd)"
if curl -sf -o /dev/null --max-time 1 http://127.0.0.1:3000/; then
  exit 0
fi
npm --prefix "$APP_DIR/swnext" run dev > /tmp/swnext-dev.log 2>&1 &

#!/data/data/com.termux/files/usr/bin/bash
# Eklentiyi Android telefonda (Termux) yerelde çalıştırır: ilk seferde kurar, her açılışta günceller ve başlatır.
# Nuvio/Stremio'ya eklenecek adres: http://127.0.0.1:7000/manifest.json
set -e
DIR="$HOME/animecix"
REPO="https://github.com/hasan-ege/animecixnet-stremio-addon-extended"

command -v node >/dev/null && command -v git >/dev/null || pkg install -y nodejs-lts git

[ -d "$DIR/.git" ] || git clone --depth 1 "$REPO" "$DIR"
cd "$DIR"
old=$(git rev-parse HEAD)
# Takvim önbelleği çalışırken değiştiği için düz pull çakışır; yerelde korunacak başka değişiklik yok
git fetch --depth 1 origin main && git reset --hard origin/main || echo "Güncellenemedi (internet yok?), mevcut sürümle devam."
if [ ! -d node_modules ] || ! git diff --quiet "$old" HEAD -- package-lock.json; then
  npm ci --omit=dev
fi

# Telefon ekranı kapanınca Android'in Termux'u uyutmaması için
termux-wake-lock 2>/dev/null || true
echo "Eklenti: http://127.0.0.1:${PORT:-7000}/manifest.json"
PORT="${PORT:-7000}" HOSTING_URL= exec node --max-old-space-size=384 index.js

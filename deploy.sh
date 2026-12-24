#!/usr/bin/env bash
# Build the dashboard on RTX (Docker, Dockerfile.build) and publish it into the
# backend's public/ folder. Run from a Mac with `ssh rtx-vpn` access:
#   ./deploy.sh            build + publish
#   ./deploy.sh rollback   restore the newest public.prev-* backup
# The previous admin/auth/form/lambda_admin/election + root html are kept in
# /data/webs/election/public.prev-<timestamp>/ (nothing is deleted).
set -euo pipefail
cd "$(dirname "$0")"
HOST=${HOST:-rtx-vpn}
SRC=/data/webs/election-fe
DST=/data/webs/election/public
PARTS="admin auth form lambda_admin index.html 200.html 404.html"

if [ "${1:-}" = "rollback" ]; then
  ssh "$HOST" "bash -s" <<EOF
set -euo pipefail
BK=\$(ls -d $DST.prev-* | sort | tail -1)
echo "restoring \$BK"
for p in $PARTS election; do
  [ -e "\$BK/\$p" ] || continue
  rm -rf "$DST/\$p.rollback-tmp"
  if [ -e "$DST/\$p" ]; then mv "$DST/\$p" "$DST/\$p.rollback-tmp"; fi
  cp -a "\$BK/\$p" "$DST/\$p"; rm -rf "$DST/\$p.rollback-tmp"
done
EOF
  exit 0
fi

rsync -az --stats --exclude node_modules --exclude .nuxt --exclude .output --exclude dist \
  --exclude .git --exclude .env ./ "$HOST:$SRC/" | grep -E "transferred:"

ssh "$HOST" "bash -s" <<EOF
set -euo pipefail
cd $SRC
echo "building (log: $SRC/docker-build.log)"
if ! docker build -f Dockerfile.build -t election-fe-build:latest . > docker-build.log 2>&1; then
  tail -40 docker-build.log; exit 1
fi
rm -rf out
id=\$(docker create election-fe-build:latest)
docker cp \$id:/app/.output/public ./out >/dev/null
docker rm \$id >/dev/null
[ -s out/index.html ] || { echo "build output missing index.html"; exit 1; }

BK=$DST.prev-\$(date +%Y%m%d-%H%M%S)
mkdir -p \$BK
for p in $PARTS election; do
  if [ -e "$DST/\$p" ]; then cp -a "$DST/\$p" "\$BK/"; fi
done
for p in $PARTS; do
  [ -e "out/\$p" ] || continue
  rm -rf "$DST/\$p.new"; cp -a "out/\$p" "$DST/\$p.new"
  rm -rf "$DST/\$p"; mv "$DST/\$p.new" "$DST/\$p"
done
# Map JSON etc. are not part of nuxi output: sync from source (never --delete).
rsync -a public/election/ $DST/election/
echo "published; backup: \$BK"
EOF

#!/usr/bin/env bash
# Build-ийг ЗӨВХӨН шалгана (нийтлэхгүй). RTX дээр тусдаа хавтсанд Docker-оор nuxi generate хийнэ.
#   scripts/check-build.sh <tag>      # tag: a-z0-9- (agent бүр өөрийнхийг)
# RTX дээр зэрэг олон build санах ойг дүүргэхгүйн тулд flock-оор дараалуулна.
set -euo pipefail
cd "$(dirname "$0")/.."
TAG=${1:?tag өг}; HOST=${HOST:-rtx-vpn}
DIR=/data/webs/election-fe-check-$TAG
rsync -az --exclude node_modules --exclude .nuxt --exclude .output --exclude dist \
  --exclude .git --exclude .env ./ "$HOST:$DIR/"
ssh "$HOST" "bash -s" <<EOS
set -uo pipefail
cd $DIR
exec 9>/tmp/election-fe-check.lock; flock 9
if docker build -f Dockerfile.build -t election-fe-check-$TAG . > build.log 2>&1; then
  echo "BUILD OK ($TAG)"; grep -E 'error|Error' build.log | grep -viE 'error\.vue|errorHandler|onError|0 error' | tail -5 || true
  docker rmi election-fe-check-$TAG >/dev/null 2>&1 || true
else
  echo "BUILD FAILED ($TAG)"; tail -60 build.log; exit 1
fi
EOS

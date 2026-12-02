#!/usr/bin/env bash
# Cached, polite fetch for content research:  scripts/fetch.sh <url>   (prints the body; caches in /tmp/sa-cache; backs off on 429/5xx)
set -u
url="$1"; mkdir -p /tmp/sa-cache; key=$(printf '%s' "$url" | sha1sum | cut -c1-20); f=/tmp/sa-cache/$key
if [ -s "$f" ] && ! grep -qiE 'too many requests|rate limit' "$f" | head -c0; then cat "$f"; exit 0; fi
for i in 1 2 3 4 5; do
  code=$(curl -sL -A "StackAtlas/2.0 (reference project; contact via repository)" --max-time 40 -o "$f.tmp" -w '%{http_code}' "$url")
  if [ "$code" = "200" ]; then mv "$f.tmp" "$f"; cat "$f"; exit 0; fi
  if [ "$code" = "429" ] || [ "${code:0:1}" = "5" ]; then sleep $((i*i*3)); continue; fi
  echo "HTTP $code for $url" >&2; rm -f "$f.tmp"; exit 1
done
echo "gave up on $url (last HTTP $code)" >&2; rm -f "$f.tmp"; exit 1

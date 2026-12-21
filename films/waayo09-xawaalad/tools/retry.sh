#!/bin/sh
# Retry empty Wikimedia downloads slowly until each arrives (or 6 rounds).
for round in 1 2 3 4 5 6; do
  for f in "$@"; do
    if [ ! -s "src/dl/$f" ]; then
      for w in 1280 960; do
        h=$(printf %s "$f" | md5sum | cut -c1-32); q=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))" "$f")
        curl -s -f -A "lemo-film/1.0 (educational short)" -o "src/dl/$f" "https://upload.wikimedia.org/wikipedia/commons/thumb/$(echo $h|cut -c1)/$(echo $h|cut -c1-2)/$q/${w}px-$q" && [ -s "src/dl/$f" ] && { echo "got $f $w"; break; }
        sleep 75
      done
    fi
  done
done
ls -la src/dl

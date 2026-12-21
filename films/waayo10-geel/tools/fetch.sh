#!/bin/bash
# Slow Wikimedia thumbnail fetch with retries: bash tools/fetch.sh "File_name.jpg" ...  (→ src/dl/)
for round in $(seq 1 14); do
  left=0
  for n in "$@"; do
    [ -s "src/dl/$n" ] && continue; left=1
    h=$(printf %s "$n"|md5sum|cut -c1-32); q=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))" "$n")
    case "$n" in *.PNG|*.png) ext="";; *) ext="";; esac
    code=$(curl -s -o "src/dl/$n.tmp" -w '%{http_code}' -A "LemoOpuscarFilm/1.0 (https://github.com/lemomo-ai/lemo-opuscar)" "https://upload.wikimedia.org/wikipedia/commons/thumb/${h:0:1}/${h:0:2}/$q/960px-$q")
    if [ "$code" = 200 ]; then mv "src/dl/$n.tmp" "src/dl/$n"; echo "got $n"; else rm -f "src/dl/$n.tmp"; echo "r$round $code $n"; fi
    sleep 40
  done
  [ $left = 0 ] && break
  sleep 60
done
echo done

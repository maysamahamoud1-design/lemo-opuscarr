#!/bin/sh
# Slow retry for the market photos (M3): one request every ~2.5 min until one arrives.
for round in 1 2 3 4 5 6 7 8 9 10; do
  for n in 'Bakaara_Market_(6152929619).jpg' 'Daily_life_in_Bukara_Market_(6243375522).jpg' 'Street_life_in_Bukara_Market_(6242875971).jpg'; do
    [ -s "src/dl/$n" ] && continue
    h=$(printf %s "$n"|md5sum|cut -c1-32); q=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))" "$n")
    code=$(curl -s -o "src/dl/$n.tmp" -w '%{http_code}' -A "LemoOpuscarFilm/1.0 (https://github.com/lemomo-ai/lemo-opuscar)" "https://upload.wikimedia.org/wikipedia/commons/thumb/$(echo $h|cut -c1)/$(echo $h|cut -c1-2)/$q/960px-$q")
    if [ "$code" = 200 ]; then mv "src/dl/$n.tmp" "src/dl/$n"; echo "got $n"; else rm -f "src/dl/$n.tmp"; echo "r$round $n $code"; fi
    sleep 150
  done
  ls src/dl | grep -q -E 'Bukara|6152929619' && [ -s "src/dl/$(ls src/dl | grep -E 'Bukara|6152929619' | head -1)" ] && exit 0
done

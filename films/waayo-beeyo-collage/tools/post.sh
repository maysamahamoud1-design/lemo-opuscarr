#!/bin/sh
# voices_raw → atempo 1.25 → voices/, dur.json, timeline, word timings, subtitles. Run from the film folder.
set -e
for f in ${IDS:-voices_raw/s*.wav}; do ffmpeg -y -loglevel error -i $f -filter:a atempo=$( [ "$(basename $f)" = s01.wav ] && echo ${HOOK_TEMPO:-1.25} || echo 1.25 ) voices/$(basename $f); done
../../.venv/bin/python -c "
import json,glob,os,soundfile as sf
d={os.path.basename(f)[:-4]:round(sf.info(f).duration,3) for f in sorted(glob.glob('voices/s*.wav'))}
json.dump(d,open('voices/dur.json','w'),indent=1); print('total',round(sum(d.values()),2))"
python3 tools/timeline.py | head -1
../../.venv/bin/python tools/words.py | tail -1
python3 -c "import json;open('voices/words.js','w').write('window.WORDS='+json.dumps(json.load(open('voices/words.json')),ensure_ascii=False)+';\n')"
python3 tools/srt.py | tail -1

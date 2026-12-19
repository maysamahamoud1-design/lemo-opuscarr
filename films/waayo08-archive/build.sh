#!/bin/sh
# One command: media → captions → events → mix → picture → mux. Run from anywhere.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$(cd "$HERE/../.." && pwd)}; export LIB
cd "$LIB"
python3 "$HERE/tools/media.py"
python3 "$HERE/tools/srt.py"
node core/render/events.mjs "$HERE" --size 1080x1920
.venv/bin/python "$HERE/mix.py"
node core/render/video.mjs "$HERE" --size 1080x1920 --fps 24 --workers ${WORKERS:-3} --out "$HERE/out/video.mp4"
ffmpeg -y -loglevel error -i "$HERE/out/video.mp4" -i "$HERE/out/mix.wav" -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$HERE/waayo08-el-nino-archive.mp4"
echo "$HERE/waayo08-el-nino-archive.mp4"

#!/bin/bash
cd "$(dirname "$0")"; mkdir -p out
SK="C:/Users/Shimul/.claude-account2/skills/code-motion"
for AR in 16x9 9x16; do
  NODE_PATH=../node_modules node $SK/engine/render.js dist/video.html out/video-$AR.mp4 --fps 60 --sub 4 --workers 6 --jpeg --ar $AR > out/render-$AR.log 2>&1 || exit 1
  python $SK/scripts/sfx.py mix out/video-$AR.cues.json audio/mix-$AR.wav --vo audio/vo_full.wav >> out/mix.log 2>&1
  python $SK/scripts/mux.py out/video-$AR.mp4 audio/mix-$AR.wav out/Hoppy-Usage-Voice-$AR.mp4 >> out/mix.log 2>&1
  cp out/Hoppy-Usage-Voice-$AR.mp4 /c/Users/Shimul/Desktop/Hoppy-Usage-Voice-$AR.mp4
done
python $SK/scripts/captions.py audio/timings.json out >> out/mix.log 2>&1 && cp out/captions.srt /c/Users/Shimul/Desktop/Hoppy-Usage-Voice.srt
tail -4 out/mix.log

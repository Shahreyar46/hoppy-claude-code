# Hoppy 1.2 promo: notes

- **File:** `out/Hoppy-1.2-promo.mp4` (copy on the Desktop), 52.8 s, 1920x1080, 60 fps, 4-subframe motion blur, -14 LUFS / -1.4 dBTP.
- **Subtitles:** `out/captions.srt` / `.vtt` (English narration).
- **Story:** "4:40 pm" (STORYLINES.md A), shot list in SPEC.md.
- **Voices:** narrator Gemini TTS `Charon` (model gemini-2.5-flash-preview-tts; 3.8 read the style prompt aloud), passed the male-voice check (121 Hz).
  Developer's Bangla line: Edge `bn-IN-BashkarNeural` (Bangladeshi Pradeep failed on Microsoft's side; Gemini voices were too high in Bangla), 128 Hz, placed at 26.07 s.
- **Sound:** 77 synthesised effects (code-motion sfx.py), no music. Levels measured, not listened to.
- **Illustrative (fake) data:** accounts Work dev@acme.dev, Personal me@home.dev, Side project side@lab.dev; all percentages, reset times, code and chat text. UI rebuilt in HTML from Hoppy's real status items, hover card and Voice states; real Hoppy icon.
- **Truth note:** Hoppy writes the translated text directly; the Bangla card in the film is a caption of what the developer said, not a Hoppy screen.

## Edit
1. Narration: edit `src/script.json`, then `voice.py src/script.json audio --provider gemini` (needs GEMINI_API_KEY, CM_GEMINI_TTS_MODEL=gemini-2.5-flash-preview-tts).
2. Bangla line: `audio/bangla.wav`, mixed into `audio/vo_full.wav` at voice-line end + 0.55 s (ffmpeg adelay).
3. Picture: `src/video.html` → `build.py` → `render.js dist/video.html out/video.mp4 --fps 60 --sub 4 --workers 6 --jpeg` (~17 min).
4. Sound: `sfx.py mix out/video.cues.json audio/mix.wav --vo audio/vo_full.wav`, then `mux.py out/video.mp4 audio/mix.wav out/Hoppy-1.2-promo.mp4`.

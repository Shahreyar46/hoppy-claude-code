# SPEC: Hoppy 1.2 promo, "4:40 pm"

GOAL:    a Claude Code user thinks "I want my limit in the status bar and to talk to Claude in my language", and installs Hoppy.
OUTPUT:  code-motion engine (HTML seek(t) → Playwright → ffmpeg), 1920x1080, 60 fps, motion blur 4 subframes.
TIME:    ~52.7 s (VO 49.9 s + 2.8 s end hold). Narrated: the voice is the clock (audio/timings.json).

LOOK:
- Ground: warm brand sweep, #FFE7D6 (top-left) → #FFC2A1 → #FF9C8F (bottom-right), 2.5% fibre grain, 5% vignette in #7A2E2E. Never a dark void.
- Object: the real VS Code dark window (#1F1F1F editor, #181818 chrome, status bar #181818 with 1 px #2B2B2B top line), radius 14 px, shadow 0 40px 80px rgba(120,40,30,.35) + contact 0 6px 14px rgba(0,0,0,.25).
- Ink on ground: #2A1414. Accent (one per shot): Hoppy coral #FF6B8B. Status colours are Hoppy's real ones: amber box #E5A50A (warning), green text #89D185, red listening box #C72E2E.
- Type: Geist 600, display 150-200 px at -3.5% tracking on the ground; UI text Geist 22-30 px at 2x UI scale; code Geist Mono 22 px.
- Depth: window lives on the ground at z 0; the hover card and Claude input lift 18 px with their own shadow.

OBJECTS: VS Code window (title bar, explorer strip, editor with LoginPage.tsx, Claude panel with chat + input), status bar with Hoppy items
("✦ Claude · Work", "5h 78% · wk 61%", "🎤 Voice"), Hoppy usage hover card (real layout: header, account cards with 5h/weekly bars, reset times,
emails, Switch link), Extensions view (search box, result row with the real Hoppy icon, Install button), the real Hoppy icon (media/icon.png).
All names, emails and numbers are fake: Work dev@acme.dev, Personal me@home.dev, Side project side@lab.dev.

MOTION:
- Camera: one world, M.cam springs (ω 7.5, ζ 1), 0.5-0.7 s per move; never a cut inside the window.
- Arrivals: springs ζ 0.8-0.86 (premium, no bounce on UI). Numbers roll per digit 0.06 s apart.
- Text on ground: per-word blur 6 px → 0 in 0.13 s, 0.07 s apart, then dead still.
- Exits 40-50% shorter than entrances.

SHOTS (VO word → picture):
1. 0.0-4.6  hook: frame 0 = window on peach, Claude panel streaming code, "4:40 pm" in 200 px type on the ground left. Typing ticks.
2. 4.6-8.2  warn: camera pushes to the status bar (2.3x); "78%" rolls to "81%" on "number", box turns amber on "amber". Roll + low tone.
3. 8.2-11.2 reveal: the usage item lifts off the bar (carry across), the Hoppy icon + "Hoppy" wordmark land on "Hoppy". Pop.
4. 11.2-17.2 hover: cursor in, hover card morphs out of the item on "Hover"; 3 account cards stagger on "account"; bars fill on "Five hours"/"week"; reset labels on "resets".
5. 17.2-22.2 switch: cursor clicks Switch on Personal on "click"; account item flips to "Claude · Personal", usage rolls to "5h 6% · wk 22%" green; chat stays. Click + hop chime.
6. 22.2-30.0 voice: cursor clicks Voice on "Voice"; item turns red "Listening 0:01"; Bangla speaker (2nd voice) 26.0-28.5 with a live waveform; Bangla words appear on the ground.
7. 30.0-35.6 write: Bangla sentence carried into the Claude input on "writes"; on "translates" it scrambles into "Add a dark mode toggle to the login page." Shimmer.
8. 35.6-39.3 review: cursor presses Enter on "Enter"; Claude replies, two green diff lines appear in the editor. Click + success.
9. 39.3-43.3 claim: camera pulls back; ground type "See your limit." then "Speak your language." (accent word coral).
10. 43.3-52.7 cta: Extensions view slides over the editor; "Hoppy" typed on "Search"; Install clicked on "Install"; status bar items pop in on "status bar"; end card: icon carried to centre, wordmark wipes in, "Free on the VS Code Marketplace", held 2.5 s. Riser → reveal.

BANNED: dark void ground; glow/particles/orbs; purple-blue gradients; glass cards on the ground; three cards in a row as a feature list; every element fading and sliding up; titles drifting after landing; the logo docked in a corner; confetti; music.

QA: 0.0 (thumbnail reads), 7.6 (amber 81%), 9.4 (Hoppy lands), 15.2 (card with bars), 18.6 (switch click), 24.6 (listening), 27.5 (Bangla on screen), 34.3 (English in input), 37.4 (diff), 41.8 (claim), 46.8 (install), 51.5 (end card).

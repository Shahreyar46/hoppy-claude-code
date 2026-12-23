# Changelog

## 1.2.5

- **Switching accounts no longer breaks the chat you are in**: Claude Code ties a chat to the sign-in it started on and will not continue it on another one by itself. Hoppy no longer tries: open chats stay on the account they started on, new chats use the account you switched to, and Hoppy says so after a switch, with a **New chat** button. To carry a chat over, send a message in its tab and choose Claude Code's **Continue in a copy**: Claude Code asks first, because the chat's history then goes to the other account (and that account's organization).
- **Tabs reopen after a restart**: the recent chats of the open project are copied into the current account, so a tab Claude Code reopens no longer fails on a missing chat file.
- The "Reload all tabs" button after a switch is gone.
- **Limit warnings at 95% and 98%**: when the Claude account in use reaches 95%, and again at 98%, of its 5-hour or weekly limit, Hoppy shows a notice with **Switch account** and **Save progress**. Save progress puts a request in the Claude chat box (not sent) asking Claude to write a progress tracker, so the task can continue after the reset. Also in the Command Palette: *Hoppy: Save Progress for Later*. Setting: `hoppy.limitWarnings` (on).
- **Stop at the limit instead of using usage credits** (opt-in, Hoppy Settings → Accounts → Limits, or `hoppy.blockUsageCredits`): on an account with usage credits turned on, Hoppy pauses the chat that is replying when the 5-hour or weekly limit is used up and asks first. Credits are used only after **Use credits until reset**. Off (default): credits are used as before.
- Contributors: Shahreyar Shimul, sabbirsam.

## 1.2.4

- **Adding an account no longer touches your other accounts**: a user reported that after adding a second Claude account, the Main account showed the same login (two entries, one account) and asked to sign in again. Adding an account now signs in through a terminal bound only to the new account's folder (`claude auth login`), and Hoppy switches to it only after the login is saved. Every account stays signed in, as before.
- **Email check on sign-in**: give the account's email when you add it; Hoppy fills it on the sign-in page and warns if the browser signed in with a different claude.ai account.
- **Same login in two accounts**: Hoppy now notices when two accounts hold the same Claude login, tells you once, and offers to sign in again to the right one.
- Switching to an account that is not signed in opens the same safe sign-in instead of an empty Claude tab.
- Cancelling **Add account** no longer leaves an empty "needs login" entry behind.

## 1.2.3

- **Usage credits**: if an account has Claude usage credits (extra usage) turned on, the hover card and the Hoppy Usage sidebar now show how much of the monthly credit limit is spent, for example "Usage credits $23.30 of $500.00 this month". It never marks the account as at its limit.
- **Switching accounts is more reliable**: Claude Code waits one second before it restarts on a new account, and a tab opened in that moment kept the old account. Hoppy now waits for that before opening the new tab.
- **Correct usage % after a switch or a reset**: Hoppy fetches the new account's exact numbers right away, and a 5-hour or weekly window that has reset shows 0% instead of the old value.
- **Remove account** now writes each step to the Hoppy log (View > Output > Hoppy), so a problem can be traced.
- **New videos**: the 2-minute overview, the 1.2 video and a 30-second usage + voice video are linked in the Get Started guide, More > Video guides and the README.

## 1.2.2

- Name: **Hoppy - Usage Tracker, Multi-Account Switcher & Voice to Text for Claude Code**. Hoppy's own name comes first; "for Claude Code" only says what it works with. Hoppy is independent and not affiliated with or endorsed by Anthropic.
- **Rate Hoppy** in the More menu, and one polite request after a few days of real use (never repeated if you say no).
- Search keywords: claude limit, claude code usage.

## 1.2.1

- **New name**: Hoppy - Claude Usage Tracker, Multi-Account Switcher, Voice to Text & Free AI Models, so it is clear what Hoppy does. The extension ID is unchanged, so updates and settings carry over.
- Clearer description and Marketplace page: feature overview and a FAQ (usage limits, multiple accounts, keeping chat context, continuing on free AI models, voice in any language).

## 1.2.0

**See your limits, talk to Claude.**

- **Usage in the status bar**: exact 5-hour and weekly % for the current Claude account (same numbers as `/usage`, read-only from Anthropic). Yellow at 80%, red at 95%; background and font color settings.
- **Usage hover and Hoppy Usage view**: every account as a card with bars, reset times, tokens and email; Other AI with the top models used this week; **Switch** links.
- **Voice to text**: **Voice** button and `Ctrl+Alt+Shift+V`. No key needed for English, Hindi and 18 more languages (Claude Code dictation). Bangla and translation via Gemini or Groq with your own key. Text goes into the Claude chat box without sending.
- **Translate while you speak**: choose the language to write in (15 languages).
- **Remove an account**: with a confirmation that shows the folder, size and chats; the folder goes to the Recycle Bin and Hoppy forgets its name, color, pins and limits.
- **26 providers** and a **Custom** OpenAI-compatible endpoint; Kilo, LLM7 and Pollinations behind a "community" switch.
- **Model catalog**: ranked models with free limits; Claude models never offered as Other AI.
- **What's new** page: Hoppy menu → More → What's new.
- Status bar hovers no longer blink while open.

## 1.1.1

- **Video guides**: the getting started guide now opens with a short "Watch how it works" step, and **More → Video guides** opens the 2-minute overview or the full tutorial on YouTube.
- README shows both videos.
- **No more black window**: on Windows, Other AI no longer opens a `node.exe` console window that comes back when closed. Hoppy now runs claude-code-router hidden in the background, and replaces an already running visible one once.

## 1.1.0

**Never stuck.**

- **Limit radar**: when a Claude account hits its session or weekly limit, Hoppy offers to continue the same chat on another account or Other AI in one click. The chat opens directly in a new tab, no `/resume` step.
- Accounts at their limit show when they reset, sink to the bottom of the menu, and turn the status bar orange until then.
- **Usage**: tokens used per account (last 5 hours, today, this week) in the menu and Settings, read from local chat files. Copied chats are not counted twice.
- **Hand-over summary**: a chat too long for the Other AI model can continue as a short summary (goal, files changed, latest messages).
- **Check models** in Backups: one tiny test request per model shows which work right now; **Put working first** reorders the chain.
- **New providers**: Groq, Cerebras, Mistral and NVIDIA NIM, with live model lists.
- **Account is back**: when a limit resets, Hoppy says so and offers to switch back.
- **Always continue**: after your first hop, choose to continue automatically next time (another account or Other AI), with Switch back and Ask me next time on the notice.
- **One account per project**: pin a project to an account; its window switches back to it whenever you return.
- **Export / Import settings** (never keys or logins) to move your setup to another PC or a teammate.
- Getting started guide updated for the new limit flow.
- **Ctrl+Alt+H** flips back to the previous account or model.
- Status bar color per account.
- Redesigned Settings: connected services on top and inline Connect for the rest, a clear "Claude panel uses" switcher, a limit banner with the way out, account details behind Edit.
- Fix: background refreshes no longer discard unsaved changes in Models and Backups.
- Fix: NVIDIA key check now really verifies the key (its model list is public).
- Fix: continuing a chat on another account or Other AI now opens it in a new tab there. Before, Claude Code could refocus the old tab, which kept running on the old account.
- Fix: the limit question is asked once per chat that hits a limit (and again only if you keep trying); an older notice no longer hides it.
- Fix: an account that answers again after a limit notice is no longer shown as limited; notices copied from another account are ignored.
- Fix: chats started in the VS Code panel show their first message in "Continue a chat" (not "(no preview)").
- Fix: account names show correctly when CLAUDE_CONFIG_DIR ends with a slash.
- New: Hoppy log in View → Output → Hoppy, explaining limit decisions.
- README: Marketplace install steps.
- Clearer model check results: "daily free limit reached" and "model not found" are reported as such; turned-off backups are not checked.

## 1.0.1

- Added the source code repository, homepage and issue tracker links: https://github.com/Shahreyar46/hoppy-claude-code

## 1.0.0

First release of Hoppy for Claude Code.

- Switch the Claude panel between your Claude accounts and other AI models from the status bar. A new Claude tab opens on your choice, no window reload.
- Shared chat history: this project's chats follow you to every account, so `/resume` picks up where you stopped.
- Continue any chat on another account or model when you hit a limit.
- Add and rename Claude accounts; each keeps its own login.
- Settings page: accounts, API keys (OpenRouter, Gemini, DeepSeek, GLM) with live checks, model picker (free and paid), backup models.
- Backup models take over automatically when a model is busy, out of quota or can't read screenshots.
- Guided setup with no terminal: installs the local helper in the background.
- 5-step getting started guide.
- `/second-opinion` skill: ask other models from inside a Claude chat.

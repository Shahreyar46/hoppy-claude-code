import * as path from 'path';
import * as vscode from 'vscode';
import { endProcess, inThisWindow, liveSessions } from './liveSessions';
import { log } from './log';
import { cachedQuota, ClaudeQuota, fetchQuota, QuotaWindow } from './quota';
import { currentTarget, describe, sameDir } from './targets';

/**
 * Two guards around the current Claude account's plan limits, both from the exact 5-hour and weekly %
 * Hoppy already reads (hoppy.claudeQuota):
 *
 * 1. Warnings (hoppy.limitWarnings, on by default): a notice at 95% and again at 98% of the 5-hour or the
 *    weekly limit, with one click to switch account or to ask Claude to save the task in a progress tracker.
 * 2. Usage credits stop (hoppy.blockUsageCredits, off by default): on an account with usage credits turned on,
 *    Claude Code keeps working past the limit and spends credits. With this on, Hoppy pauses the chat that is
 *    replying when a limit is used up and asks first; credits are used only after "Use credits until reset".
 *    Off: nothing changes, credits are used as before.
 */

const WARN_AT = [98, 95];
const TICK_MS = 60000;
const ENFORCE_MS = 2000;
const NUDGE_EVERY_MS = 30000;
const GRACE_MS = 5 * 60000;

export const PROGRESS_PROMPT = [
    'We are close to the usage limit. Before anything else, save this task so it can continue after the limit resets:',
    '- Write or update a progress tracker file (use the tracker this project already has, otherwise PROGRESS.md in the project root).',
    '- Include: the goal, what is done, what is left as ordered next steps, files changed, decisions made, and anything needed to pick it up again.',
    'Then stop and wait. Do not start new work.',
].join('\n');

type WindowName = 'h5' | 'week';
const NAMES: Record<WindowName, string> = { h5: '5-hour', week: 'weekly' };

function when(ms?: number): string {
    if (!ms) {
        return '';
    }
    const at = new Date(ms);
    const time = at.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    return at.toDateString() === new Date().toDateString() ? time : `${at.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })} ${time}`;
}

function money(n: number, currency: string): string {
    try {
        return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(n);
    } catch {
        return `${n.toFixed(2)} ${currency}`;
    }
}

const dirKey = (dir: string) => path.normalize(dir).replace(/[\\/]+$/, '').toLowerCase();

/** Puts text into the Claude chat box without sending it (the same way Voice does). */
export async function pasteIntoClaude(text: string): Promise<boolean> {
    const commands = await vscode.commands.getCommands(true);
    await vscode.env.clipboard.writeText(text);
    if (!commands.includes('claude-vscode.focus')) {
        return false;
    }
    await vscode.commands.executeCommand('claude-vscode.focus');
    await new Promise((r) => setTimeout(r, 350));
    await vscode.commands.executeCommand('editor.action.clipboardPasteAction');
    return true;
}

export class LimitGuard implements vscode.Disposable {
    private timer: NodeJS.Timeout | undefined;
    private enforcer: NodeJS.Timeout | undefined;
    private blocked: { dir: string; key: string; label: string; which: string; resetsAt?: number } | undefined;
    private asking = false;
    private lastNudge = 0;
    /** "Save progress" from the credits question: credits for a few minutes, so Claude can write the tracker. */
    private grace: { key: string; until: number } | undefined;

    constructor(
        private readonly state: vscode.Memento,
        private readonly switchAccount: () => Thenable<unknown>,
    ) {}

    start(): void {
        this.timer = setInterval(() => void this.tick(), TICK_MS);
        setTimeout(() => void this.tick(), 5000);
    }

    /** Near a limit, refresh the current account's numbers every minute instead of every 3 minutes. */
    private async tick(): Promise<void> {
        const t = currentTarget();
        if (t.kind !== 'claude' || !vscode.workspace.getConfiguration('hoppy').get<boolean>('claudeQuota', true)) {
            return this.clearBlock();
        }
        const q = cachedQuota(t.dir);
        const top = Math.max(q?.h5?.used ?? 0, q?.week?.used ?? 0);
        if (top >= 90 || this.blocked) {
            await fetchQuota(t.dir, true);
        }
        await this.check();
    }

    /** Looks at the current account's latest numbers. Safe to call often. */
    async check(): Promise<void> {
        const t = currentTarget();
        if (t.kind !== 'claude') {
            return this.clearBlock();
        }
        const q = cachedQuota(t.dir);
        if (!q) {
            return;
        }
        await this.warn(t.dir, describe(t), q);
        await this.guardCredits(t.dir, describe(t), q);
    }

    private async warn(dir: string, label: string, q: ClaudeQuota): Promise<void> {
        const cfg = vscode.workspace.getConfiguration('hoppy');
        if (!cfg.get<boolean>('limitWarnings', true) || !vscode.window.state.focused) {
            // Not focused: leave it for the window the user is looking at.
            return;
        }
        const shown = this.state.get<string[]>('hoppy.limitWarned') || [];
        for (const name of ['h5', 'week'] as WindowName[]) {
            const w: QuotaWindow | undefined = q[name];
            if (!w || w.used >= 100) {
                continue;
            }
            const lvl = WARN_AT.find((l) => w.used >= l);
            if (!lvl) {
                continue;
            }
            const base = `${dirKey(dir)}|${name}|${w.resetsAt ?? ''}`;
            // 98% after 95% shows again; 95% never shows after 98% did.
            if (WARN_AT.filter((l) => l >= lvl).some((l) => shown.includes(`${base}|${l}`))) {
                continue;
            }
            await this.state.update('hoppy.limitWarned', [...shown, `${base}|${lvl}`].slice(-60));
            log(`limit warning: ${label} at ${w.used}% of its ${NAMES[name]} limit`);
            const credits = q.credits && !q.credits.capped ? ' Usage credits are on for this account, so it will keep working on credits after the limit.' : '';
            const blockNote = q.credits && cfg.get<boolean>('blockUsageCredits', false) ? ' Hoppy will pause and ask before any credits are used.' : credits;
            const sw = 'Switch account';
            const save = 'Save progress';
            const pick = await vscode.window.showWarningMessage(
                `${label} has used ${Math.round(w.used)}% of its ${NAMES[name]} limit${w.resetsAt ? ` (resets ${when(w.resetsAt)})` : ''}. Switch to another account, or save this task in a progress tracker so you can continue after the reset.${blockNote}`,
                sw,
                save,
            );
            if (pick === sw) {
                await this.switchAccount();
            } else if (pick === save) {
                await this.saveProgress();
            }
            return;
        }
    }

    async saveProgress(): Promise<void> {
        const ok = await pasteIntoClaude(PROGRESS_PROMPT);
        vscode.window.showInformationMessage(
            ok ? 'A "save progress" request is in the Claude chat box. Review it and press Enter.' : 'The "save progress" request is on your clipboard. Paste it into the Claude chat and send it.',
        );
    }

    private async guardCredits(dir: string, label: string, q: ClaudeQuota): Promise<void> {
        if (!vscode.workspace.getConfiguration('hoppy').get<boolean>('blockUsageCredits', false)) {
            return this.clearBlock();
        }
        const out = (['h5', 'week'] as WindowName[]).filter((n) => (q[n]?.used ?? 0) >= 100);
        // No credits, or the monthly credit limit is used up: Claude Code stops by itself.
        if (!out.length || !q.credits || q.credits.capped) {
            return this.clearBlock();
        }
        const resetsAt = Math.max(...out.map((n) => q[n]?.resetsAt ?? 0)) || undefined;
        const key = `${dirKey(dir)}|${resetsAt ?? ''}`;
        const approved = this.state.get<string[]>('hoppy.creditsApproved') || [];
        if (approved.includes(key) || (this.grace?.key === key && Date.now() < this.grace.until)) {
            return this.clearBlock();
        }
        const which = out.map((n) => NAMES[n]).join(' and ');
        if (this.blocked?.key !== key) {
            this.blocked = { dir, key, label, which, resetsAt };
            log(`credits stop: ${label} used up its ${which} limit; pausing chats instead of spending usage credits`);
            this.startEnforcing();
            await this.pauseBusy();
            const spent = `${money(q.credits.used, q.credits.currency)}${q.credits.limit ? ` of ${money(q.credits.limit, q.credits.currency)}` : ''} used this month`;
            await this.ask(
                `${label} reached its ${which} limit. Continuing now spends usage credits (${spent}). Hoppy paused the running chat; your work so far is kept in it.`,
                true,
            );
        }
    }

    /** Ends the claude process of every chat that is replying on the blocked account: that is what spends credits. */
    private async pauseBusy(): Promise<number> {
        const b = this.blocked;
        if (!b) {
            return 0;
        }
        let paused = 0;
        for (const s of liveSessions().filter((x) => inThisWindow(x) && sameDir(x.dir, b.dir) && x.status !== undefined && x.status !== 'idle')) {
            if (await endProcess(s.pid)) {
                paused++;
                log(`credits stop: paused chat ${s.sessionId} (pid ${s.pid}) on ${b.label}`);
            }
        }
        return paused;
    }

    private startEnforcing(): void {
        if (this.enforcer) {
            return;
        }
        // A message sent while paused starts a new process on the same account: pause it again right away.
        this.enforcer = setInterval(async () => {
            if (!this.blocked) {
                return;
            }
            const n = await this.pauseBusy();
            if (n && Date.now() - this.lastNudge > NUDGE_EVERY_MS && !this.asking) {
                this.lastNudge = Date.now();
                await this.ask(`Paused: ${this.blocked.label} is at its ${this.blocked.which} limit and Hoppy is set not to spend usage credits.`, false);
            }
        }, ENFORCE_MS);
    }

    private async ask(text: string, modal: boolean): Promise<void> {
        const b = this.blocked;
        if (!b || this.asking) {
            return;
        }
        this.asking = true;
        try {
            const use = 'Use credits until reset';
            const sw = 'Switch account';
            const save = 'Save progress';
            const detail = `${b.resetsAt ? `The limit resets ${when(b.resetsAt)}. ` : ''}Choose "Use credits until reset" to keep working on credits, switch to another account, or close this to stay paused. "Save progress" asks Claude to write a progress tracker; credits are allowed for 5 minutes for that reply, then Hoppy pauses again.`;
            const pick = modal ? await vscode.window.showWarningMessage(text, { modal: true, detail }, use, sw, save) : await vscode.window.showWarningMessage(text, use, sw);
            if (pick === use) {
                const approved = this.state.get<string[]>('hoppy.creditsApproved') || [];
                await this.state.update('hoppy.creditsApproved', [...approved, b.key].slice(-30));
                log(`credits stop: user allowed usage credits on ${b.label} until the reset`);
                this.clearBlock();
                vscode.window.showInformationMessage(`${b.label} can use credits until the limit resets. Send your message again to continue.`);
            } else if (pick === sw) {
                await this.switchAccount();
            } else if (pick === save) {
                // One reply on credits to write the tracker, then paused again.
                this.grace = { key: b.key, until: Date.now() + GRACE_MS };
                log(`credits stop: ${b.label} may use credits for ${GRACE_MS / 60000} minutes to save progress`);
                this.clearBlock();
                await this.saveProgress();
            }
        } finally {
            this.asking = false;
        }
    }

    private clearBlock(): void {
        this.blocked = undefined;
        if (this.enforcer) {
            clearInterval(this.enforcer);
            this.enforcer = undefined;
        }
    }

    dispose(): void {
        this.clearBlock();
        if (this.timer) {
            clearInterval(this.timer);
        }
    }
}

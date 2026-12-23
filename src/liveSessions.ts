import { execFile } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import * as vscode from 'vscode';
import { chatFromFile, copyChat } from './chats';
import { log } from './log';
import { listTargets, sameDir, Target } from './targets';

/**
 * Open Claude chats of this window, read from Claude Code's per-process files.
 *
 * Hoppy used to move open chats to a new account by ending their process and copying the chat under the
 * same session id. Claude Code now ties a session to the sign-in it started on and refuses that (it asks
 * the user to "Continue in a copy"), so Hoppy no longer moves chats; it only counts them.
 *
 * Claude Code reads CLAUDE_CONFIG_DIR only when it starts a claude process. A chat that is already open
 * keeps its process, so after a switch it still runs on the previous account. And when VS Code restarts,
 * Claude Code reopens those chats by session id in the NEW account folder, where the chat file does not
 * exist yet: the tabs show errors until they are closed (the "restart twice" bug).
 *
 * Claude Code writes one file per running process to <account>/sessions/<pid>.json with its session id,
 * folder and busy/idle status.
 */

export interface LiveSession {
    pid: number;
    sessionId: string;
    cwd: string;
    /** 'busy' while Claude is replying; 'idle' between turns. Missing in old Claude Code builds. */
    status?: string;
    /** Account folder the process runs on (where its pid file and chat file are). */
    dir: string;
}

function readJson(file: string): any {
    try {
        return JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch {
        return undefined;
    }
}

function isAlive(pid: number): boolean {
    try {
        process.kill(pid, 0);
        return true;
    } catch (err: any) {
        return err?.code === 'EPERM';
    }
}

/** Claude processes started by the VS Code extension, across every account folder Hoppy knows. */
export function liveSessions(): LiveSession[] {
    const out: LiveSession[] = [];
    for (const t of listTargets()) {
        const dir = path.join(t.dir, 'sessions');
        let names: string[];
        try {
            names = fs.readdirSync(dir).filter((n) => /^\d+\.json$/.test(n));
        } catch {
            continue;
        }
        for (const name of names) {
            const s = readJson(path.join(dir, name));
            if (!s || typeof s.pid !== 'number' || typeof s.sessionId !== 'string' || s.entrypoint !== 'claude-vscode') {
                continue;
            }
            if (!isAlive(s.pid)) {
                continue;
            }
            out.push({ pid: s.pid, sessionId: s.sessionId, cwd: String(s.cwd || ''), status: typeof s.status === 'string' ? s.status : undefined, dir: t.dir });
        }
    }
    return out;
}

function under(child: string, parent: string): boolean {
    const norm = (p: string) => path.normalize(p).replace(/[\\/]+$/, '').toLowerCase();
    const c = norm(child);
    const p = norm(parent);
    return c === p || c.startsWith(p + path.sep);
}

/**
 * Sessions this window owns: chats in one of its folders, plus Claude Code's warm-up processes (started in
 * its own storage folder before a chat opens). A new chat could pick up a warm-up process started on the
 * previous account, so those are ended too; they hold no conversation.
 */
export function inThisWindow(s: LiveSession): boolean {
    if (/[\\/]anthropic\.claude-code[\\/]/i.test(s.cwd)) {
        return true;
    }
    return (vscode.workspace.workspaceFolders || []).some((f) => under(s.cwd, f.uri.fsPath));
}

/** The chat file of a session: in the folder of the account it runs on first, else the newest copy anywhere. */
export function transcriptOf(sessionId: string, preferDir?: string): { file: string; source: Target } | undefined {
    const targets = listTargets();
    const ordered = preferDir ? [...targets.filter((t) => sameDir(t.dir, preferDir)), ...targets.filter((t) => !sameDir(t.dir, preferDir))] : targets;
    let best: { file: string; source: Target; mtime: number } | undefined;
    for (const t of ordered) {
        const projects = path.join(t.dir, 'projects');
        let folders: string[];
        try {
            folders = fs.readdirSync(projects);
        } catch {
            continue;
        }
        for (const folder of folders) {
            const file = path.join(projects, folder, `${sessionId}.jsonl`);
            let mtime: number;
            try {
                mtime = fs.statSync(file).mtimeMs;
            } catch {
                continue;
            }
            if (preferDir && sameDir(t.dir, preferDir)) {
                return { file, source: t };
            }
            if (!best || mtime > best.mtime) {
                best = { file, source: t, mtime };
            }
        }
    }
    return best && { file: best.file, source: best.source };
}

/** Ends a claude process and its children (MCP servers, shells). Checks the name first: pids get reused. */
export function endProcess(pid: number): Promise<boolean> {
    return new Promise((resolve) => {
        if (process.platform !== 'win32') {
            try {
                process.kill(pid, 'SIGTERM');
                resolve(true);
            } catch {
                resolve(false);
            }
            return;
        }
        execFile('tasklist', ['/FI', `PID eq ${pid}`, '/FO', 'CSV', '/NH'], { windowsHide: true }, (err, stdout) => {
            if (err || !/claude/i.test(stdout)) {
                resolve(false);
                return;
            }
            execFile('taskkill', ['/PID', String(pid), '/T', '/F'], { windowsHide: true }, (killErr) => resolve(!killErr));
        });
    });
}

/**
 * Chats of this window's folders changed in the last two days that the account lacks or has older: copied
 * in, so tabs Claude Code reopens after a restart resume instead of failing. Returns how many were copied.
 */
export function carryRecentChats(dest: Target, maxAgeMs = 2 * 24 * 60 * 60 * 1000): number {
    const keys = (vscode.workspace.workspaceFolders || []).map((f) => f.uri.fsPath.replace(/[^A-Za-z0-9]/g, '-').toLowerCase());
    if (!keys.length) {
        return 0;
    }
    const since = Date.now() - maxAgeMs;
    const newest = new Map<string, { file: string; source: Target; mtime: number; folder: string }>();
    for (const t of listTargets()) {
        if (sameDir(t.dir, dest.dir)) {
            continue;
        }
        const projects = path.join(t.dir, 'projects');
        let folders: string[];
        try {
            folders = fs.readdirSync(projects).filter((f) => keys.includes(f.toLowerCase()));
        } catch {
            continue;
        }
        for (const folder of folders) {
            for (const name of fs.readdirSync(path.join(projects, folder)).filter((n) => n.endsWith('.jsonl'))) {
                const file = path.join(projects, folder, name);
                const st = fs.statSync(file);
                if (st.mtimeMs < since || st.size === 0) {
                    continue;
                }
                const seen = newest.get(name);
                if (!seen || st.mtimeMs > seen.mtime) {
                    newest.set(name, { file, source: t, mtime: st.mtimeMs, folder });
                }
            }
        }
    }
    let copied = 0;
    for (const [name, c] of newest) {
        try {
            const existing = path.join(dest.dir, 'projects', c.folder, name);
            if (fs.existsSync(existing) && fs.statSync(existing).mtimeMs >= c.mtime) {
                continue;
            }
            const chat = chatFromFile(c.file, c.source);
            if (chat) {
                copyChat(chat, dest);
                copied++;
            }
        } catch (err) {
            log(`copy chat ${name}: ${String(err)}`);
        }
    }
    return copied;
}

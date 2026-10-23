# claude-code-mods-gbvdm — instructions for the agent

Public marketplace of Claude Code mods by `guilhermebvdm`. One plugin so far: `plugins/painel-sessao` (session panel). Read `CONTRIBUTING.md` for the process and `plugins/painel-sessao/.diagramas.md` for the logic of the panel.

## Where things are

| Folder | Branch | Role |
|---|---|---|
| `C:\Repos\claude-code-mods-gbvdm-dev` | `dev` | Where changes are written. No session loads it |
| `C:\Repos\claude-code-mods-gbvdm` | `main` | What every session of the author loads: `CLAUDE_CODE_PLUGIN_DIRS` in `~/.claude/settings.json` points to its `plugins/painel-sessao` |
| `github.com/guilhermebvdm/claude-code-mods-gbvdm` | `main` | The public marketplace `gbvdm-mods` |

## Process

1. Write the change in the `dev` worktree. Add a line under `## Unreleased` in `CHANGELOG.md`.
2. Gate 1: `node scripts/check.mjs` passes. A fix comes with a test that fails without it (introduce the defect in a scratch copy and run the tests).
3. In `C:\Repos\claude-code-mods-gbvdm`: `git merge --ff-only dev`. The author checks the change on screen in his sessions.
4. Gate 2, only when the author asks to publish: `node scripts/release.mjs patch|minor|major`, then `git push origin main --follow-tags`. Every push needs the author's approval. Without a new `version`, people who installed receive nothing.

Commits of this repository are signed `guilhermebvdm` with the GitHub noreply address (local git config). Code, comments and commit messages in English; talk to the author in Brazilian Portuguese.

## Facts checked the hard way

- `claude plugin test` runs a plugin's tests; options reach a test only through `test(name, { options }, body)` and only if `userConfig` in `plugin.json` declares them.
- The Desktop app replaces every element of a pane at each redraw and keeps what was typed in an `Input` only when the drawn `value` is the same as before, or absent.
- A plugin loaded through `CLAUDE_CODE_PLUGIN_DIRS` and the same plugin installed from the marketplace have the same name: with both, the installed one does not load.
- Test an install without touching the real config: `CLAUDE_CONFIG_DIR=<scratch folder>` and `unset CLAUDE_CODE_PLUGIN_DIRS` before `claude plugin marketplace add` / `install`.

## Open items (update this list)

- Not checked: whether a session already open reloads the panel by itself when `main` changes (on 2026-10-13 it did not within 40 seconds). New sessions load the current `main`.
- Not checked: the panel opening in a session of someone who installed from the marketplace (version 0.2.0 was shared on 2026-10-14).
- Not checked on screen (written 2026-10-23): the ports of the session in the band, the top of the panel and the "Sessões" tab; whether a click on `localhost:3000` in the desktop app opens the browser; whether `$.process.run` (the `netstat -an` of the ports) runs in a session of the desktop app.
- Not checked on screen (written 2026-10-23): the app's fields of several lines (`Input` with `rows`) in the desktop app for the prompts and the notes: whether a new line is typed with Shift+Enter, whether what is typed survives a redraw of the pane, ✎ putting a line of the notes in the field, the order of the "Notas" section. Not covered by any test: the `ui.fault` hook that turns the terminal's boxes into fields (the test kit cannot raise that event).
- Not checked (written 2026-10-23): `CLAUDE_CODE_PLUGIN_DIR_WATCH=1`, set in the `env` of `~/.claude/settings.json`, makes a session of the desktop app opened after it reload the panel when `main` changes.
- Old copies kept as a way back, unused: `~/.claude/mods/painel-sessao` (0.1.0) and `~/.claude/mods-arquivo/`. Delete only when the author says so.
- The author's decision pending: remove from his global `CLAUDE.md` the rule of the time line, which the panel's `answerLine` already writes.

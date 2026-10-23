# Changelog

What changed in each version of `painel-sessao`. People who installed the plugin receive a new version only when its number changes.

## Unreleased

- The desktop app and VS Code write the next prompts and the notes in the app's own field of several lines (Claude Code 2.1.301 or later; older versions keep the field of one row with "Nova linha"). The terminal writes them in the wide box of several lines (Enter notes or writes, Ctrl+Shift+Enter breaks the line). The button "Testar caixa larga de várias linhas" is gone. A line of the notes is changed in the field: ✎ puts it there and Enter replaces it.
- In "Minhas últimas mensagens", the time of each message is shown in orange in the desktop app and VS Code, without the ↗ button: the desktop app does not let a mod scroll its conversation. The terminal keeps the button.
- Text that Claude writes between two pairs of asterisks (`**like this**`) in the steps, decisions, points and terms is shown in bold, without the asterisks. The panel's tool tells Claude to write bold that way.
- In the "Notas" section, your own notes come first, then the important points, then the terms.
- Ports of the session: the local addresses (such as `localhost:3000`) that the session's commands, background tasks and browser tools name are shown at the top of the panel, in the band above the prompt and under each session in the "Sessões" tab, so each browser can be matched to its session. Once a minute the panel checks which of them are listening and marks each one open or closed.

## 0.2.0 (2026-10-09)

First public version.

- The panel in Portuguese (Brazil) or English: option `language`.
- Times in the zone of the option `timeZone`, or of the system when it is empty.
- Options `openOnStart` and `answerLine` turn off the pane opening at session start and the line under each answer.
- Auto-send: a prompt that does not enter is sent again; it waits for the app's survey; it turns itself off after 3 failures and says why.
- Queued prompts and lines of the notes can be moved up and down.
- Copy buttons for messages and for the whole panel.
- A call of Claude that turns auto-send on asks for permission.

// The local addresses a session opens in a browser: read in the text of the session's tools, and checked against
// the ports the machine is listening on. No text here is shown to the user.

import type { Port } from '../types'

// How many ports a session keeps, the one seen last first
export const PORTS_KEPT = 6

// The hosts that name this machine. A host after "@" or after "//" of a scheme other than http is the address
// of a database or a cache ("postgresql://postgres@127.0.0.1:54322"), not of a page: the look-behind leaves it.
const LOCAL = /(?<![\w@/.:-])(?:(https?):\/\/)?(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1?\]|[a-z0-9-]+\.localhost):(\d{2,5})\b/gi
// The ports a command publishes without a host: `docker run -p 8080:80`, `vite --port 5173`, `PORT=3000 npm start`
const PUBLISHED = /(?:(?:^|\s)-p\s+(?:[\d.]+:)?(\d{2,5}):\d{2,5}\b|--port[=\s]+(\d{2,5})\b|\bPORT=(\d{2,5})\b)/g

// The tools whose command and whose output tell the ports of the session: the shells, the reading of a task that
// runs in the background, and the browsers that open a page. The text of any other tool (a file read, a search)
// names addresses of configuration, not of a server the session runs.
const SHELLS = /^(Bash|PowerShell|BashOutput|TaskOutput)$/
const BROWSERS = /(preview_start|navigate|navigate_page|new_page|tabs_create)$/
const LISTS_PORTS = /\b(netstat|Get-NetTCPConnection|lsof|ss\s+-\w*l)/i

function valid(port: number): boolean {
  return port >= 80 && port <= 65535
}

// The address the user types in the browser for a port seen with a host that only a server listens on
function shown(host: string, port: number, scheme: string | undefined): string {
  const name = host === '0.0.0.0' || host === '[::]' || host === '127.0.0.1' || host === '[::1]' ? 'localhost' : host.toLowerCase()

  return (scheme === 'https' ? 'https' : 'http') + '://' + name + ':' + port
}

// The addresses in a text, each port once, in the order they appear
export function portsIn(text: string, isCommand: boolean): { port: number; url: string }[] {
  const found = new Map<number, string>()
  for (const m of text.matchAll(LOCAL)) {
    const port = Number(m[3])
    if (valid(port) && !found.has(port)) found.set(port, shown(m[2] ?? 'localhost', port, m[1]))
  }
  // A command's own flags name the port it opens; the same words in an output are often help text
  if (isCommand) {
    for (const m of text.matchAll(PUBLISHED)) {
      const port = Number(m[1] ?? m[2] ?? m[3])
      if (valid(port) && !found.has(port)) found.set(port, 'http://localhost:' + port)
    }
  }

  return [...found].map(([port, url]) => ({ port, url }))
}

// The texts of one tool call that are read for ports: the command or address it was given, and what it answered
export function textsOf(tool: string, input: Record<string, unknown>, output: string | undefined): { text: string; isCommand: boolean }[] {
  const given = [input.command, input.url, input.name].filter((one): one is string => typeof one === 'string')
  if (SHELLS.test(tool)) {
    // A command that lists the ports of the whole machine names every server of every session
    const listsAll = given.some(text => LISTS_PORTS.test(text))
    const answered = output === undefined || listsAll ? [] : [{ text: output, isCommand: false }]

    return [...given.map(text => ({ text, isCommand: true })), ...answered]
  }
  // The output of a background task, read from the file it writes to
  if (tool === 'Read' && typeof input.file_path === 'string' && /[\\/]tasks[\\/][^\\/]+\.output$/.test(input.file_path)) {
    return output === undefined ? [] : [{ text: output, isCommand: false }]
  }
  if (BROWSERS.test(tool)) {
    return [...given.map(text => ({ text, isCommand: false })), ...(output === undefined ? [] : [{ text: output, isCommand: false }])]
  }

  return []
}

// The ports seen added to the ones the session had, the one seen last first. A port seen again keeps its state
// until the next check.
export function withPorts(kept: readonly Port[], seen: readonly { port: number; url: string }[], at: number): Port[] {
  if (seen.length === 0) return [...kept]
  const fresh = seen.map(one => ({ ...(kept.find(old => old.port === one.port) ?? {}), port: one.port, url: one.url, seenAt: at }))
  const ports = new Set(seen.map(one => one.port))

  return [...fresh, ...kept.filter(old => !ports.has(old.port))].slice(0, PORTS_KEPT)
}

// The ports a `netstat -an` lists as listening for TCP, on Windows, macOS and Linux. Windows writes the state in
// the system's language, but a listening port there always has 0.0.0.0:0 or [::]:0 as its foreign address.
export function listeningIn(netstat: string): Set<number> {
  const ports = new Set<number>()
  for (const line of netstat.split(/\r?\n/)) {
    const words = line.trim().split(/\s+/)
    if (!/^tcp/i.test(words[0] ?? '')) continue
    if (!/LISTEN/i.test(line) && !words.some(word => word === '0.0.0.0:0' || word === '[::]:0')) continue
    // The local address is the first word that ends with a port: "0.0.0.0:3000", "[::1]:5173", "*.3000"
    const local = words.slice(1).find(word => /[.:]\d+$/.test(word))
    const port = Number(/[.:](\d+)$/.exec(local ?? '')?.[1])
    if (Number.isInteger(port) && port > 0) ports.add(port)
  }

  return ports
}

// The ports with the state the last check gave them; `null` when no check could run, and the state stays unknown
export function checked(ports: readonly Port[], open: Set<number> | null): Port[] {
  if (open === null) return [...ports]

  return ports.map(one => ({ ...one, isOpen: open.has(one.port) }))
}

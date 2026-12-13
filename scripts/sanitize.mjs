// Usage: node scripts/sanitize.mjs   (reads _raw/<id>.json, writes workflows/<slug>/workflow.json + meta.json)
// Raw exports never leave _raw/ (gitignored). Output is scanned; the script exits 1 if anything suspicious remains.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { scan } from './lib-scan.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const featured = JSON.parse(fs.readFileSync(path.join(root, 'featured.json'), 'utf8'))

const ID_KEYS = new Set(['documentId', 'sheetName', 'chatId', 'fileId', 'folderId', 'driveId', 'calendar', 'labelIds'])
const RULES = [
  [/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, 'you@example.com'],
  [/https?:\/\/(?:docs|drive|drive-thirdparty)\.google(?:usercontent)?\.com\/[^\s"'\\)<]*/g, 'https://docs.google.com/<YOUR_FILE_URL>'],
  [/https?:\/\/[\w.-]+\.vercel\.app/g, 'https://<your-preview>.vercel.app'],
  [/https?:\/\/(?:192\.168|10\.\d+|172\.(?:1[6-9]|2\d|3[01])|100\.\d+)\.[\d.]+/g, 'http://<YOUR_LLM_HOST>'],
  [/https?:\/\/[\w.-]+\.ts\.net/g, 'http://<YOUR_HOST>'],
  [/\b(?:192\.168|10\.\d+|100\.\d+)\.\d+\.\d+/g, '<YOUR_LAN_IP>'],
  [/\b(?:[0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}\b/g, '<YOUR_MAC_ADDRESS>'],
  [/Bearer\s+[A-Za-z0-9._~+/=-]{12,}/g, 'Bearer <YOUR_API_KEY>'],
  [/nvapi-[\w-]+/g, '<YOUR_API_KEY>'],
]

function scrubString(s) {
  for (const [re, to] of RULES) s = s.replace(re, to)
  return s
}

function scrub(v, key) {
  if (typeof v === 'string') return ID_KEYS.has(key) ? '<YOUR_ID>' : scrubString(v)
  if (Array.isArray(v)) return v.map((x) => scrub(x, key))
  if (v && typeof v === 'object') {
    // n8n resource locator: {__rl, value, mode, cachedResultName, cachedResultUrl}
    if (v.__rl) return { __rl: true, mode: v.mode === 'list' ? 'id' : v.mode, value: '<YOUR_ID>' }
    const out = {}
    for (const [k, x] of Object.entries(v)) out[k] = scrub(x, k)
    return out
  }
  return v
}

function cleanNode(n) {
  const node = { ...n }
  delete node.webhookId
  if (node.credentials) {
    node.credentials = Object.fromEntries(
      Object.keys(node.credentials).map((t) => [t, { name: `<YOUR ${t} CREDENTIAL>` }]),
    )
  }
  node.parameters = scrub(node.parameters)
  if (node.type === 'n8n-nodes-base.webhook' && node.parameters.path) node.parameters.path = 'your-webhook-path'
  if (node.type === 'n8n-nodes-base.telegram' || node.type === 'n8n-nodes-base.telegramTool') {
    if (node.parameters.chatId) node.parameters.chatId = '<YOUR_CHAT_ID>'
  }
  if (node.type === 'n8n-nodes-base.telegramTrigger') {
    // Published template is owner-only by default; avoids an open bot anyone can drive.
    node.parameters.additionalFields = { ...node.parameters.additionalFields, chatIds: '<YOUR_CHAT_ID>', userIds: '<YOUR_USER_ID>' }
  }
  return node
}

function sanitize(w) {
  return {
    name: w.name,
    nodes: w.nodes.map(cleanNode),
    connections: w.connections,
    active: false,
    settings: { executionOrder: w.settings?.executionOrder ?? 'v1' },
    meta: { templateCredsSetupCompleted: false },
  }
}

let failed = false
for (const f of featured) {
  const raw = JSON.parse(fs.readFileSync(path.join(root, '_raw', `${f.id}.json`), 'utf8'))
  const clean = sanitize(raw)
  const issues = scan(JSON.stringify(clean))
  const dir = path.join(root, 'workflows', f.slug)
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'workflow.json'), JSON.stringify(clean, null, 2) + '\n')
  const { id, ...meta } = f
  fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify({ ...meta, nodeCount: clean.nodes.filter((n) => !n.type.includes('stickyNote')).length }, null, 2) + '\n')
  console.log(`${issues.length ? 'FAIL' : 'ok  '} ${f.slug}`)
  for (const i of issues) console.log('   -', i)
  if (issues.length) failed = true
}
process.exit(failed ? 1 : 0)

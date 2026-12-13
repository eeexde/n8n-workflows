// Generates workflows/<slug>/README.md (with a Mermaid flow diagram built from connections) and the root README.md.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SITE = 'https://edrianpasaylo.com'
const slugs = JSON.parse(fs.readFileSync(path.join(root, 'featured.json'), 'utf8')).map((f) => f.slug)
const esc = (s) => s.replace(/"/g, "'").replace(/[\[\](){}<>|]/g, ' ').trim()

function mermaid(wf) {
  const real = wf.nodes.filter((n) => !n.type.includes('stickyNote'))
  const id = new Map(real.map((n, i) => [n.name, `n${i}`]))
  const lines = ['flowchart LR']
  for (const n of real) lines.push(`  ${id.get(n.name)}["${esc(n.name)}"]`)
  for (const [from, outs] of Object.entries(wf.connections)) {
    for (const [kind, groups] of Object.entries(outs)) {
      for (const g of groups || []) for (const c of g || []) {
        if (!id.has(from) || !id.has(c.node)) continue
        lines.push(`  ${id.get(from)} ${kind === 'main' ? '-->' : '-.->'} ${id.get(c.node)}`)
      }
    }
  }
  return lines.join('\n')
}

const rows = []
for (const slug of slugs) {
  const dir = path.join(root, 'workflows', slug)
  const wf = JSON.parse(fs.readFileSync(path.join(dir, 'workflow.json'), 'utf8'))
  const meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'))
  const creds = [...new Set(wf.nodes.flatMap((n) => Object.keys(n.credentials || {})))]
  const hasShot = fs.existsSync(path.join(dir, 'screenshot.png'))
  const md = `# ${meta.title}

${meta.summary}

- **Trigger:** ${meta.trigger}
- **Stack:** ${meta.stack.join(', ')}
- **Nodes:** ${meta.nodeCount}
- **Case study:** ${SITE}/automations/#${slug}
${hasShot ? '\n![Workflow canvas](screenshot.png)\n' : ''}
## Flow

Solid arrows are the main data flow. Dotted arrows connect AI sub-nodes (model, memory, tools) to their agent.

\`\`\`mermaid
${mermaid(wf)}
\`\`\`

## Notes

${meta.notes.map((n) => `- ${n}`).join('\n')}

## Credentials you need

${creds.length ? creds.map((c) => `- \`${c}\``).join('\n') : '- None'}

## Setup

1. In n8n: **Workflows -> Import from file**, choose [\`workflow.json\`](workflow.json) (or copy the file contents and paste onto the canvas).
2. Open each node that shows a credential warning and select your own credential.
3. Replace every \`<YOUR_...>\` placeholder (IDs, chat id, hosts, API key) with your own value.
4. Webhook nodes use \`your-webhook-path\`; set a path of your choice.
5. Run once manually before activating.

${creds.includes('telegramApi') ? '> **Security:** Telegram triggers in this export are restricted to your own chat/user id (`chatIds`/`userIds`). Keep that restriction, otherwise anyone who finds the bot can trigger the workflow.\n>\n' : ''}> This export is sanitized: credentials, IDs, hosts, emails and pinned data were removed. It is imported inactive.
`
  fs.writeFileSync(path.join(dir, 'README.md'), md)
  rows.push(`| [${meta.title}](workflows/${slug}) | ${meta.trigger} | ${meta.stack.slice(1).join(', ')} |`)
}

fs.writeFileSync(path.join(root, 'README.md'), `# n8n workflows

Sanitized exports of the n8n workflows I run in production, with a README and flow diagram for each. Interactive previews and write-ups are on ${SITE}/automations/.

| Workflow | Trigger | Built with |
| --- | --- | --- |
${rows.join('\n')}

## Use one

1. Open \`workflows/<name>/workflow.json\`, copy it, and paste onto an n8n canvas (or use **Import from file**).
2. Attach your own credentials and fill the \`<YOUR_...>\` placeholders. Each workflow README lists what it needs.

## About these exports

Credentials, IDs, hostnames, emails, pinned data and webhook paths are stripped by \`scripts/sanitize.mjs\`, which fails if anything secret-looking remains. Workflows run on a self-hosted n8n with local LLMs (LM Studio) and import as inactive.

## Layout

\`\`\`
workflows/<slug>/workflow.json   importable workflow
workflows/<slug>/meta.json       title, summary, stack (feeds the portfolio site)
workflows/<slug>/README.md       generated
featured.json                    which workflows are published
scripts/sanitize.mjs             raw export -> sanitized workflow (+ secret scan)
scripts/build-readmes.mjs        READMEs and diagrams
\`\`\`

Refresh: \`n8n export:workflow --all --separate --output=_raw && node scripts/sanitize.mjs && node scripts/build-readmes.mjs\`

MIT licensed.
`)
console.log('readmes ok')

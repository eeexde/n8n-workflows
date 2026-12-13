// Returns a list of leftover-secret findings in a JSON string. Used by sanitize.mjs and sync-n8n.mjs in the portfolio.
export function scan(text) {
  const issues = []
  const add = (label, re) => {
    const hits = [...new Set(text.match(re) || [])]
    for (const h of hits) issues.push(`${label}: ${h.slice(0, 40)}`)
  }
  for (const e of text.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g) || []) if (!/@example\.com$/.test(e)) issues.push(`email: ${e}`)
  add('private IP', /\b(?:192\.168|10\.\d+|100\.\d+)\.\d+\.\d+/g)
  add('tailscale host', /[\w-]+\.ts\.net/g)
  add('bearer token', /Bearer\s+(?!<YOUR)[A-Za-z0-9._~+/=-]{8,}/g)
  add('known key prefix', /(?:sk-[A-Za-z0-9_-]{16,}|nvapi-[\w-]+|AIza[\w-]{20,}|ghp_\w+|xox[bp]-[\w-]+|AgACAg[\w-]+)/g)
  add('google file id url', /(?:docs|drive)\.google\.com\/(?:spreadsheets\/d|file\/d|drive\/folders)\/(?!<)[\w-]{15,}/g)
  for (const t of text.match(/"[A-Za-z0-9_-]{32,}"/g) || [])
    if (!/^"[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}"$/.test(t)) issues.push(`long token-like string: ${t.slice(0, 40)}`)
  add('MAC address', /\b(?:[0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}\b/g)
  add('credential id', /"credentials":\s*\{[^}]*"id":\s*"[^"<]/g)
  return issues
}

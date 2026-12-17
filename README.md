# n8n workflows

Sanitized exports of the n8n workflows I run in production, with a README and flow diagram for each. Interactive previews and write-ups are on https://edrianpasaylo.com/automations/.

| Workflow | Trigger | Built with |
| --- | --- | --- |
| [JobMatch: AI job scraper and scorer](workflows/jobmatch) | Schedule (hourly) | Local LLM (LM Studio), Telegram, Google Sheets, HTTP/HTML parsing |
| [Portfolio chat: RAG agent behind a webhook](workflows/portfolio-chat) | Webhook | Local LLM (LM Studio), Embeddings + vector store, Webhooks |
| [RAG ingest: build the portfolio knowledge base](workflows/rag-ingest) | Folder change / Manual / n8n start | Embeddings, In-memory vector store |
| [Receipt tracker: Telegram photo to Google Sheet](workflows/receipt-tracker) | Telegram message | Telegram, Vision LLM, Google Drive, Google Sheets |
| [Email to calendar: dates from Gmail into Google Calendar](workflows/email-to-calendar) | Gmail (new message) | Gmail, Local LLM (LM Studio), Google Calendar |
| [Portfolio lead form: validated intake webhook](workflows/portfolio-lead-form) | Webhook | Webhooks |
| [Portfolio lead actions: log, notify, auto-reply](workflows/portfolio-lead-actions) | Called by another workflow | Google Sheets, Gmail, Telegram |

## Use one

1. Open `workflows/<name>/workflow.json`, copy it, and paste onto an n8n canvas (or use **Import from file**).
2. Attach your own credentials and fill the `<YOUR_...>` placeholders. Each workflow README lists what it needs.

## About these exports

Credentials, IDs, hostnames, emails, pinned data and webhook paths are stripped by `scripts/sanitize.mjs`, which fails if anything secret-looking remains. Workflows run on a self-hosted n8n with local LLMs (LM Studio) and import as inactive.

## Layout

```
workflows/<slug>/workflow.json   importable workflow
workflows/<slug>/meta.json       title, summary, stack (feeds the portfolio site)
workflows/<slug>/README.md       generated
featured.json                    which workflows are published
scripts/sanitize.mjs             raw export -> sanitized workflow (+ secret scan)
scripts/build-readmes.mjs        READMEs and diagrams
```

Refresh: `n8n export:workflow --all --separate --output=_raw && node scripts/sanitize.mjs && node scripts/build-readmes.mjs`

MIT licensed.

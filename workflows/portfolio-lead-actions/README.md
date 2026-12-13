# Portfolio lead actions: log, notify, auto-reply

Called by the lead form workflow. Logs the lead to Google Sheets, emails me, optionally auto-replies to the lead, pings Telegram, and alerts if a step fails.

- **Trigger:** Called by another workflow
- **Stack:** n8n, Google Sheets, Gmail, Telegram
- **Nodes:** 7
- **Case study:** https://edrianpasaylo.com/automations/#portfolio-lead-actions

![Workflow canvas](screenshot.png)

## Flow

Solid arrows are the main data flow. Dotted arrows connect AI sub-nodes (model, memory, tools) to their agent.

```mermaid
flowchart LR
  n0["Lead In"]
  n1["Log to Sheet"]
  n2["Email Me"]
  n3["Send Auto-reply?"]
  n4["Auto-reply Lead"]
  n5["Telegram Ping"]
  n6["Alert: Step Failed"]
  n0 --> n1
  n0 --> n2
  n0 --> n3
  n0 --> n5
  n3 --> n4
  n1 --> n6
  n2 --> n6
  n4 --> n6
  n5 --> n6
```

## Notes

- Pairs with portfolio-lead-form.

## Credentials you need

- `googleSheetsOAuth2Api`
- `gmailOAuth2`
- `telegramApi`

## Setup

1. In n8n: **Workflows -> Import from file**, choose [`workflow.json`](workflow.json) (or copy the file contents and paste onto the canvas).
2. Open each node that shows a credential warning and select your own credential.
3. Replace every `<YOUR_...>` placeholder (IDs, chat id, hosts, API key) with your own value.
4. Webhook nodes use `your-webhook-path`; set a path of your choice.
5. Run once manually before activating.

> **Security:** Telegram triggers in this export are restricted to your own chat/user id (`chatIds`/`userIds`). Keep that restriction, otherwise anyone who finds the bot can trigger the workflow.
>
> This export is sanitized: credentials, IDs, hosts, emails and pinned data were removed. It is imported inactive.

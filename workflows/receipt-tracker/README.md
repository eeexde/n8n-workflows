# Receipt tracker: Telegram photo to Google Sheet

Send a receipt photo to a Telegram bot. A vision model extracts the fields, the image is filed in Google Drive, a row is appended to a sheet, and the bot confirms.

- **Trigger:** Telegram message
- **Stack:** n8n, Telegram, Vision LLM, Google Drive, Google Sheets
- **Nodes:** 15
- **Case study:** https://edrianpasaylo.com/automations/#receipt-tracker

![Workflow canvas](screenshot.png)

## Flow

Solid arrows are the main data flow. Dotted arrows connect AI sub-nodes (model, memory, tools) to their agent.

```mermaid
flowchart LR
  n0["Get a file"]
  n1["Date & Time"]
  n2["Upload file"]
  n3["Share file"]
  n4["Append row in sheet"]
  n5["Send a text message"]
  n6["OpenAI Chat Model"]
  n7["Telegram Trigger"]
  n8["HTTP Request"]
  n9["Edit Fields"]
  n10["Get row s  in sheet"]
  n11["Send a text message2"]
  n12["Switch"]
  n13["Limit"]
  n14["Limit1"]
  n0 --> n1
  n1 --> n2
  n2 --> n3
  n3 --> n8
  n4 --> n5
  n7 --> n0
  n8 --> n9
  n9 --> n14
  n9 --> n8
  n10 --> n12
  n12 --> n4
  n12 --> n13
  n13 --> n11
  n14 --> n10
```

## Notes

- Needs a vision-capable model/API; the original uses an OpenAI-compatible endpoint.
- The Drive "Share file" node makes each receipt image readable by anyone with the link so the vision API can fetch it. Prefer sending the image bytes base64-encoded to the model, or keep the link private, if receipts are sensitive.

## Credentials you need

- `telegramApi`
- `googleDriveOAuth2Api`
- `googleSheetsOAuth2Api`
- `openAiApi`
- `httpBearerAuth`

## Setup

1. In n8n: **Workflows -> Import from file**, choose [`workflow.json`](workflow.json) (or copy the file contents and paste onto the canvas).
2. Open each node that shows a credential warning and select your own credential.
3. Replace every `<YOUR_...>` placeholder (IDs, chat id, hosts, API key) with your own value.
4. Webhook nodes use `your-webhook-path`; set a path of your choice.
5. Run once manually before activating.

> **Security:** Telegram triggers in this export are restricted to your own chat/user id (`chatIds`/`userIds`). Keep that restriction, otherwise anyone who finds the bot can trigger the workflow.
>
> This export is sanitized: credentials, IDs, hosts, emails and pinned data were removed. It is imported inactive.

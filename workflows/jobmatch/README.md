# JobMatch: AI job scraper and scorer

Hourly scrape of a job board, LLM scoring of each posting against my profile, Telegram alerts for strong matches, everything logged to Google Sheets.

- **Trigger:** Schedule (hourly)
- **Stack:** n8n, Local LLM (LM Studio), Telegram, Google Sheets, HTTP/HTML parsing
- **Nodes:** 28
- **Case study:** https://edrianpasaylo.com/automations/#jobmatch

![Workflow canvas](screenshot.png)

## Flow

Solid arrows are the main data flow. Dotted arrows connect AI sub-nodes (model, memory, tools) to their agent.

```mermaid
flowchart LR
  n0["OpenAI Chat Model1"]
  n1["AI Agent1"]
  n2["Wait 5s1"]
  n3["Wake Desktop1"]
  n4["Retry?1"]
  n5["Is Up?1"]
  n6["Desktop Up?1"]
  n7["Job Description Parser1"]
  n8["Get row s  in sheet1"]
  n9["Getting link1"]
  n10["HTML5"]
  n11["Split Out1"]
  n12["HTML1"]
  n13["Schedule Trigger1"]
  n14["Telegram: Match"]
  n15["Strong Match?"]
  n16["Append Scored"]
  n17["Structured Output Parser"]
  n18["Restore Jobs"]
  n19["Alert: Desktop Offline"]
  n20["Aggregate Jobs"]
  n21["Append Skipped"]
  n22["Keyword Match?"]
  n23["OK 200?"]
  n24["Fetch Job Page"]
  n25["Dedupe"]
  n26["Fetch Job List"]
  n27["Build Job1"]
  n0 -.-> n1
  n2 --> n6
  n3 --> n2
  n4 --> n3
  n4 --> n19
  n5 --> n18
  n5 --> n4
  n6 --> n5
  n7 --> n27
  n8 --> n25
  n9 --> n8
  n10 --> n9
  n11 --> n10
  n12 --> n11
  n13 --> n26
  n1 --> n16
  n15 --> n14
  n16 --> n15
  n17 -.-> n1
  n18 --> n1
  n20 --> n6
  n22 --> n20
  n22 --> n21
  n23 --> n7
  n24 --> n23
  n25 --> n24
  n26 --> n12
  n27 --> n22
```

## Notes

- Wakes the home desktop (Wake-on-LAN) when the local LLM host is offline, retries, and sends an alert if it stays down.
- Dedupes against jobs already in the sheet, so each posting is scored once.

## Credentials you need

- `openAiApi`
- `googleSheetsOAuth2Api`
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

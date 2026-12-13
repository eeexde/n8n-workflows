# JobMatch: AI job scraper and scorer

Hourly scrape of a job board, LLM scoring of each posting against my profile, Telegram alerts for strong matches, everything logged to Google Sheets.

- **Trigger:** Schedule (hourly)
- **Stack:** n8n, Local LLM (LM Studio), Telegram, Google Sheets, HTTP/HTML parsing
- **Nodes:** 48
- **Case study:** https://edrianpasaylo.com/automations/#jobmatch

![Workflow canvas](screenshot.png)

## Flow

Solid arrows are the main data flow. Dotted arrows connect AI sub-nodes (model, memory, tools) to their agent.

```mermaid
flowchart LR
  n0["Schedule Trigger"]
  n1["HTTP Request"]
  n2["HTML"]
  n3["Getting link"]
  n4["AI Agent"]
  n5["Send a text message in Telegram"]
  n6["HTTP Request5"]
  n7["Job Description Parser"]
  n8["HTML4"]
  n9["Split Out"]
  n10["If"]
  n11["OpenAI Chat Model"]
  n12["Get row s  in sheet"]
  n13["Code in JavaScript"]
  n14["Append row in sheet"]
  n15["Desktop Up?"]
  n16["Is Up?"]
  n17["Retry?"]
  n18["Wake Desktop"]
  n19["Wait 5s"]
  n20["OpenAI Chat Model1"]
  n21["AI Agent1"]
  n22["Wait 5s1"]
  n23["Wake Desktop1"]
  n24["Retry?1"]
  n25["Is Up?1"]
  n26["Desktop Up?1"]
  n27["Job Description Parser1"]
  n28["Get row s  in sheet1"]
  n29["Getting link1"]
  n30["HTML5"]
  n31["Split Out1"]
  n32["HTML1"]
  n33["Schedule Trigger1"]
  n34["Telegram: Match"]
  n35["Strong Match?"]
  n36["Append Scored"]
  n37["Structured Output Parser"]
  n38["Restore Jobs"]
  n39["Alert: Desktop Offline"]
  n40["Aggregate Jobs"]
  n41["Append Skipped"]
  n42["Keyword Match?"]
  n43["OK 200?"]
  n44["Fetch Job Page"]
  n45["Dedupe"]
  n46["Fetch Job List"]
  n47["Build Job1"]
  n0 --> n15
  n1 --> n2
  n2 --> n9
  n3 --> n12
  n5 -.-> n4
  n6 --> n10
  n7 --> n14
  n8 --> n3
  n9 --> n8
  n10 --> n7
  n11 -.-> n4
  n12 --> n13
  n13 --> n6
  n14 --> n4
  n15 --> n16
  n16 --> n1
  n16 --> n17
  n17 --> n18
  n18 --> n19
  n19 --> n15
  n20 -.-> n21
  n22 --> n26
  n23 --> n22
  n24 --> n23
  n24 --> n39
  n25 --> n38
  n25 --> n24
  n26 --> n25
  n27 --> n47
  n28 --> n45
  n29 --> n28
  n30 --> n29
  n31 --> n30
  n32 --> n31
  n33 --> n46
  n21 --> n36
  n35 --> n34
  n36 --> n35
  n37 -.-> n21
  n38 --> n21
  n40 --> n26
  n42 --> n40
  n42 --> n41
  n43 --> n27
  n44 --> n43
  n45 --> n44
  n46 --> n32
  n47 --> n42
```

## Notes

- Wakes the home desktop (Wake-on-LAN) when the local LLM host is offline, retries, and sends an alert if it stays down.
- Dedupes against jobs already in the sheet, so each posting is scored once.

## Credentials you need

- `telegramApi`
- `openAiApi`
- `googleSheetsOAuth2Api`

## Setup

1. In n8n: **Workflows -> Import from file**, choose [`workflow.json`](workflow.json) (or copy the file contents and paste onto the canvas).
2. Open each node that shows a credential warning and select your own credential.
3. Replace every `<YOUR_...>` placeholder (IDs, chat id, hosts, API key) with your own value.
4. Webhook nodes use `your-webhook-path`; set a path of your choice.
5. Run once manually before activating.

> **Security:** Telegram triggers in this export are restricted to your own chat/user id (`chatIds`/`userIds`). Keep that restriction, otherwise anyone who finds the bot can trigger the workflow.
>
> This export is sanitized: credentials, IDs, hosts, emails and pinned data were removed. It is imported inactive.

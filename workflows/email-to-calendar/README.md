# Email to calendar: dates from Gmail into Google Calendar

New email arrives, an LLM extracts any dated events, duplicates already on the calendar are skipped, the rest are created.

- **Trigger:** Gmail (new message)
- **Stack:** n8n, Gmail, Local LLM (LM Studio), Google Calendar
- **Nodes:** 10
- **Case study:** https://edrianpasaylo.com/automations/#email-to-calendar

![Workflow canvas](screenshot.png)

## Flow

Solid arrows are the main data flow. Dotted arrows connect AI sub-nodes (model, memory, tools) to their agent.

```mermaid
flowchart LR
  n0["Gmail Trigger"]
  n1["Prep Email"]
  n2["Extract Dates"]
  n3["gpt-oss-20b  Eh Desktop"]
  n4["Parse Events"]
  n5["Loop Over Items"]
  n6["Find Existing Event"]
  n7["Check Duplicate"]
  n8["Already Scheduled?"]
  n9["Create Event"]
  n0 --> n1
  n1 --> n2
  n3 -.-> n2
  n2 --> n4
  n4 --> n5
  n5 --> n6
  n6 --> n7
  n7 --> n8
  n8 --> n5
  n8 --> n9
  n9 --> n5
```

## Notes

- I run two copies, one per Gmail account. This export is the personal one.

## Credentials you need

- `gmailOAuth2`
- `openAiApi`
- `googleCalendarOAuth2Api`

## Setup

1. In n8n: **Workflows -> Import from file**, choose [`workflow.json`](workflow.json) (or copy the file contents and paste onto the canvas).
2. Open each node that shows a credential warning and select your own credential.
3. Replace every `<YOUR_...>` placeholder (IDs, chat id, hosts, API key) with your own value.
4. Webhook nodes use `your-webhook-path`; set a path of your choice.
5. Run once manually before activating.

> This export is sanitized: credentials, IDs, hosts, emails and pinned data were removed. It is imported inactive.

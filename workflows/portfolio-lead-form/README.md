# Portfolio lead form: validated intake webhook

Receives the contact form from my site, validates and rejects junk, replies immediately, and hands valid leads to the actions workflow.

- **Trigger:** Webhook
- **Stack:** n8n, Webhooks
- **Nodes:** 6
- **Case study:** https://edrianpasaylo.com/automations/#portfolio-lead-form

![Workflow canvas](screenshot.png)

## Flow

Solid arrows are the main data flow. Dotted arrows connect AI sub-nodes (model, memory, tools) to their agent.

```mermaid
flowchart LR
  n0["Lead Webhook"]
  n1["Validate"]
  n2["Is Valid Lead?"]
  n3["Respond OK"]
  n4["Respond Rejected"]
  n5["Run Lead Actions"]
  n0 --> n1
  n1 --> n2
  n2 --> n3
  n2 --> n4
  n3 --> n5
```

## Notes

- Pairs with portfolio-lead-actions.

## Credentials you need

- None

## Setup

1. In n8n: **Workflows -> Import from file**, choose [`workflow.json`](workflow.json) (or copy the file contents and paste onto the canvas).
2. Open each node that shows a credential warning and select your own credential.
3. Replace every `<YOUR_...>` placeholder (IDs, chat id, hosts, API key) with your own value.
4. Webhook nodes use `your-webhook-path`; set a path of your choice.
5. Run once manually before activating.

> This export is sanitized: credentials, IDs, hosts, emails and pinned data were removed. It is imported inactive.

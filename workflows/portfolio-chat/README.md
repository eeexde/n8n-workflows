# Portfolio chat: RAG agent behind a webhook

The chat widget on my portfolio. A gate validates origin and input, an AI agent answers from a vector store of my own content, and a status endpoint reports if the model host is up.

- **Trigger:** Webhook
- **Stack:** n8n, Local LLM (LM Studio), Embeddings + vector store, Webhooks
- **Nodes:** 16
- **Case study:** https://edrianpasaylo.com/automations/#portfolio-chat

![Workflow canvas](screenshot.png)

## Flow

Solid arrows are the main data flow. Dotted arrows connect AI sub-nodes (model, memory, tools) to their agent.

```mermaid
flowchart LR
  n0["Desktop Up?"]
  n1["Is Up?"]
  n2["Retry?"]
  n3["Wake Desktop"]
  n4["Wait 5s"]
  n5["Respond Offline"]
  n6["Chat In1"]
  n7["Chat Gate2"]
  n8["Is OK?2"]
  n9["AI Agent2"]
  n10["OpenAI Chat Model2"]
  n11["Simple Memory2"]
  n12["Query Data Tool2"]
  n13["Embeddings OpenAI2"]
  n14["Respond Reply2"]
  n15["Respond Rejected2"]
  n0 --> n1
  n1 --> n9
  n1 --> n2
  n2 --> n3
  n2 --> n5
  n3 --> n4
  n4 --> n0
  n6 --> n7
  n7 --> n8
  n8 --> n0
  n8 --> n15
  n9 --> n14
  n9 --> n5
  n10 -.-> n9
  n11 -.-> n9
  n12 -.-> n9
  n13 -.-> n12
```

## Notes

- Rejects bad origins and oversized input before any model call.
- Wakes the LLM host on demand when offline.

## Credentials you need

- `openAiApi`

## Setup

1. In n8n: **Workflows -> Import from file**, choose [`workflow.json`](workflow.json) (or copy the file contents and paste onto the canvas).
2. Open each node that shows a credential warning and select your own credential.
3. Replace every `<YOUR_...>` placeholder (IDs, chat id, hosts, API key) with your own value.
4. Webhook nodes use `your-webhook-path`; set a path of your choice.
5. Run once manually before activating.

> This export is sanitized: credentials, IDs, hosts, emails and pinned data were removed. It is imported inactive.

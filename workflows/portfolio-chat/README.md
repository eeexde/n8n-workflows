# Portfolio chat: RAG agent behind a webhook

The chat widget on my portfolio. A gate validates origin and input, an AI agent answers from a vector store of my own content, and a status endpoint reports if the model host is up.

- **Trigger:** Webhook
- **Stack:** n8n, Local LLM (LM Studio), Embeddings + vector store, Webhooks
- **Nodes:** 37
- **Case study:** https://edrianpasaylo.com/automations/#portfolio-chat

![Workflow canvas](screenshot.png)

## Flow

Solid arrows are the main data flow. Dotted arrows connect AI sub-nodes (model, memory, tools) to their agent.

```mermaid
flowchart LR
  n0["Embeddings OpenAI"]
  n1["Query Data Tool"]
  n2["AI Agent"]
  n3["OpenAI Chat Model"]
  n4["Simple Memory"]
  n5["Chat Gate"]
  n6["Is OK?"]
  n7["Respond Reply"]
  n8["Respond Rejected"]
  n9["Chat Status"]
  n10["Respond Status"]
  n11["Embeddings OpenAI1"]
  n12["Query Data Tool1"]
  n13["AI Agent1"]
  n14["OpenAI Chat Model1"]
  n15["Simple Memory1"]
  n16["Chat Gate1"]
  n17["Is OK?1"]
  n18["Respond Reply1"]
  n19["Respond Rejected1"]
  n20["Code in JavaScript"]
  n21["Desktop Up?"]
  n22["Is Up?"]
  n23["Retry?"]
  n24["Wake Desktop"]
  n25["Wait 5s"]
  n26["Respond Offline"]
  n27["Chat In1"]
  n28["Chat Gate2"]
  n29["Is OK?2"]
  n30["AI Agent2"]
  n31["OpenAI Chat Model2"]
  n32["Simple Memory2"]
  n33["Query Data Tool2"]
  n34["Embeddings OpenAI2"]
  n35["Respond Reply2"]
  n36["Respond Rejected2"]
  n0 -.-> n1
  n1 -.-> n2
  n3 -.-> n2
  n4 -.-> n2
  n5 --> n6
  n6 --> n2
  n6 --> n8
  n2 --> n7
  n9 --> n10
  n11 -.-> n12
  n12 -.-> n13
  n13 --> n18
  n14 -.-> n13
  n14 --> n20
  n15 -.-> n13
  n16 --> n17
  n17 --> n13
  n17 --> n19
  n20 --> n16
  n21 --> n22
  n22 --> n30
  n22 --> n23
  n23 --> n24
  n23 --> n26
  n24 --> n25
  n25 --> n21
  n27 --> n28
  n28 --> n29
  n29 --> n21
  n29 --> n36
  n30 --> n35
  n30 --> n26
  n31 -.-> n30
  n32 -.-> n30
  n33 -.-> n30
  n34 -.-> n33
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

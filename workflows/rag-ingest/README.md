# RAG ingest: build the portfolio knowledge base

Reads my content files from disk, chunks and embeds them, and loads the vector store the chat agent queries.

- **Trigger:** Manual / n8n start
- **Stack:** n8n, Embeddings, In-memory vector store
- **Nodes:** 6
- **Case study:** https://edrianpasaylo.com/automations/#rag-ingest

![Workflow canvas](screenshot.png)

## Flow

Solid arrows are the main data flow. Dotted arrows connect AI sub-nodes (model, memory, tools) to their agent.

```mermaid
flowchart LR
  n0["n8n Trigger"]
  n1["When clicking ‘Execute workflow’"]
  n2["Read/Write Files from Disk1"]
  n3["Simple Vector Store"]
  n4["Embeddings OpenAI"]
  n5["Default Data Loader"]
  n0 --> n2
  n1 --> n2
  n2 --> n3
  n4 -.-> n3
  n5 -.-> n3
```

## Notes

- Companion to portfolio-chat. Run it after content changes.

## Credentials you need

- `openAiApi`

## Setup

1. In n8n: **Workflows -> Import from file**, choose [`workflow.json`](workflow.json) (or copy the file contents and paste onto the canvas).
2. Open each node that shows a credential warning and select your own credential.
3. Replace every `<YOUR_...>` placeholder (IDs, chat id, hosts, API key) with your own value.
4. Webhook nodes use `your-webhook-path`; set a path of your choice.
5. Run once manually before activating.

> This export is sanitized: credentials, IDs, hosts, emails and pinned data were removed. It is imported inactive.

# AI and data engineering projects

Seven tools that solve everyday data problems, plus a Databricks job that turns news into Instagram posts.

**Live site:** https://abhishek-portfolio.abhishekchauhan.workers.dev
**Try the tools:** https://abhishek-portfolio.abhishekchauhan.workers.dev/lab

| Project | What it does | Try it |
|---|---|---|
| LLM gateway | Support inbox that hides personal details and falls back when a model fails | [Open](https://abhishek-portfolio.abhishekchauhan.workers.dev/lab#gateway) |
| RAG pipeline | Reads a contract, answers with the exact clause and flags missing points | [Open](https://abhishek-portfolio.abhishekchauhan.workers.dev/lab#rag) |
| Agent orchestration | Finds where a sales change came from in a CSV | [Open](https://abhishek-portfolio.abhishekchauhan.workers.dev/lab#agents) |
| Data quality agent | Finds bad rows and writes PySpark checks | [Open](https://abhishek-portfolio.abhishekchauhan.workers.dev/lab#quality) |
| Data model generator | Turns one wide sheet into fact and dimension tables with SQL | [Open](https://abhishek-portfolio.abhishekchauhan.workers.dev/lab#model) |
| ETL pipeline generator | Turns plain English into a PySpark job and an Airflow schedule | [Open](https://abhishek-portfolio.abhishekchauhan.workers.dev/lab#etl) |
| News to post | Turns current headlines into an Instagram image and caption | [Open](https://abhishek-portfolio.abhishekchauhan.workers.dev/lab#social) |

## How it works

```mermaid
flowchart LR
  B[Browser tools] -->|prompt| W[Cloudflare Worker]
  W --> M1[Main model]
  W --> M2[Backup model]
  W --> N[News feeds]
  B -->|if AI is unavailable| R[Built-in rules and search]
```

- Files are read in the browser. Only the text or figures needed for an answer go to the AI model.
- Search combines BM25 keywords with word vectors, using weighted reciprocal rank fusion.
- In the sales tool, a checker compares every number in an AI answer with the data and rejects
  the draft if one does not match.
- For pipelines, the AI only chooses steps from a fixed list. Templates write the code.

## Folders

- [`portfolio-site`](portfolio-site): the site, the seven tools and the Worker (JavaScript, no framework)
- [`instagram-news-agent`](instagram-news-agent): scheduled Databricks job (Python, Delta tables, Asset Bundle)

The tools are in `portfolio-site/public/lab.html`, and the server is in `portfolio-site/src/worker.js`.

## Run the tests

    cd portfolio-site && npm test
    cd instagram-news-agent && pip install feedparser "pillow>=10.1" requests pytest && pytest

## Status

The site is live. The Databricks job has unit tests but has not been run on a workspace yet.

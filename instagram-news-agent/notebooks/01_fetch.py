# Databricks notebook source
import os
import sys

sys.path.insert(0, os.path.abspath("../src"))
from news_agent import core

for name in ("catalog", "schema", "feeds", "llm_endpoint", "bucket", "secret_scope", "auto_publish"):
    dbutils.widgets.text(name, "")
arg = dbutils.widgets.get
db = f"`{arg('catalog')}`.`{arg('schema')}`"

# COMMAND ----------
# Read every feed and keep only stories we have not seen.
import requests

spark.sql(f"CREATE SCHEMA IF NOT EXISTS {db}")
spark.sql(f"""CREATE TABLE IF NOT EXISTS {db}.stories (
  story_id STRING, title STRING, summary STRING, link STRING, source STRING,
  published_at TIMESTAMP, fetched_at TIMESTAMP)""")
spark.sql(f"""CREATE TABLE IF NOT EXISTS {db}.posts (
  story_id STRING, headline STRING, caption STRING, image_key STRING, link STRING,
  status STRING, note STRING, media_id STRING, created_at TIMESTAMP, updated_at TIMESTAMP)""")

rows, failed = {}, []
feeds = [f.strip() for f in arg("feeds").split(",") if f.strip()]
for url in feeds:
    try:
        reply = requests.get(url, timeout=30, headers={"User-Agent": "instagram-news-agent"})
        reply.raise_for_status()
        rows.update({r["story_id"]: r for r in core.parse_feed(reply.content, url)})
    except Exception as error:
        failed.append(f"{url}: {error}")
print(f"{len(rows)} stories from {len(feeds) - len(failed)} of {len(feeds)} feeds")
print("\n".join(failed))
if not rows:
    raise RuntimeError("No stories could be read from any feed")

schema = "story_id STRING, title STRING, summary STRING, link STRING, source STRING, published_at TIMESTAMP"
spark.createDataFrame(list(rows.values()), schema).createOrReplaceTempView("incoming")
spark.sql(f"""MERGE INTO {db}.stories t USING incoming s ON t.story_id = s.story_id
  WHEN NOT MATCHED THEN INSERT (story_id, title, summary, link, source, published_at, fetched_at)
  VALUES (s.story_id, s.title, s.summary, s.link, s.source, s.published_at, current_timestamp())""")

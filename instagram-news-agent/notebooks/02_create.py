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
# Choose a recent story, write the post, check it, draw it, save it.
from datetime import datetime, timezone

import boto3
from databricks_openai import DatabricksOpenAI

stories = [r.asDict() for r in spark.sql(f"""
  SELECT s.* FROM {db}.stories s LEFT ANTI JOIN {db}.posts p ON s.story_id = p.story_id
  WHERE coalesce(s.published_at, s.fetched_at) > current_timestamp() - INTERVAL 24 HOURS
    AND length(s.summary) >= 80
  ORDER BY coalesce(s.published_at, s.fetched_at) DESC LIMIT 20""").collect()]
if not stories:
    dbutils.notebook.exit("No new stories")

# COMMAND ----------
reply = DatabricksOpenAI().chat.completions.create(
    model=arg("llm_endpoint"),
    messages=[{"role": "user", "content": core.build_prompt(stories)}],
    max_tokens=1000,
)
post, story = core.parse_reply(reply.choices[0].message.content, stories)
issues = core.problems(post, story)
status = "rejected" if issues else "approved" if arg("auto_publish").lower() == "true" else "draft"

key = f"instagram/{datetime.now(timezone.utc):%Y/%m/%d}/{post['story_id'][:16]}.jpg"
boto3.client("s3").put_object(Bucket=arg("bucket"), Key=key, Body=core.draw_card(post), ContentType="image/jpeg")

row = [(post["story_id"], post["headline"], post["caption"], key, post["link"], status, "; ".join(issues))]
columns = "story_id STRING, headline STRING, caption STRING, image_key STRING, link STRING, status STRING, note STRING"
spark.createDataFrame(row, columns).createOrReplaceTempView("new_post")
spark.sql(f"""INSERT INTO {db}.posts
  SELECT *, CAST(NULL AS STRING), current_timestamp(), current_timestamp() FROM new_post""")
print(status, "|", post["headline"], "|", "; ".join(issues))

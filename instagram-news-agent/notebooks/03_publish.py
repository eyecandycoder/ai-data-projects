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
# Publish the oldest approved post. One post per run.
import boto3
import requests


def mark(story_id, status, note="", media_id=None):
    spark.sql(f"""UPDATE {db}.posts SET status = :status, note = :note, media_id = :media_id,
      updated_at = current_timestamp() WHERE story_id = :id""",
              args={"status": status, "note": note[:500], "media_id": media_id or "", "id": story_id})


waiting = spark.sql(f"""SELECT * FROM {db}.posts
  WHERE status = 'approved' AND created_at > current_timestamp() - INTERVAL 24 HOURS
  ORDER BY created_at LIMIT 1""").collect()
if not waiting:
    dbutils.notebook.exit("Nothing approved to publish")
post = waiting[0]

# COMMAND ----------
# Meta downloads the image itself, so it needs a link that works without signing in.
image_url = boto3.client("s3").generate_presigned_url(
    "get_object", Params={"Bucket": arg("bucket"), "Key": post["image_key"]}, ExpiresIn=3600)
secret = lambda name: dbutils.secrets.get(arg("secret_scope"), name)

mark(post["story_id"], "publishing")  # recorded first, so a crash can never post twice
try:
    media_id = core.publish(requests, secret("ig_user_id"), secret("ig_token"), image_url, post["caption"])
except core.PublishUnclear as error:
    mark(post["story_id"], "check_by_hand", str(error))
    raise
except Exception as error:
    mark(post["story_id"], "failed", str(error))
    raise
mark(post["story_id"], "published", media_id=media_id)
print("Published", media_id, post["headline"])

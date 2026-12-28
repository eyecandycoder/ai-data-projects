# Instagram news agent on Databricks

Reads news feeds, writes a post with an LLM, checks it, draws the image and publishes it to Instagram.

    fetch  ->  create (write, check, draw)  ->  publish

Every story and post is kept in Delta tables: `stories` and `posts`.

## What you need

1. An Instagram **professional** account, and a Meta app with `instagram_business_basic` and
   `instagram_business_content_publish`. Create an access token for the account.
2. A Databricks workspace on AWS with Unity Catalog, serverless jobs and a chat model you can call.
3. An S3 bucket. The job must be able to write to it with `boto3` and create signed links. Meta
   downloads the image from that link.
4. Feeds whose terms allow this use.

## Set up

    databricks secrets create-scope instagram
    databricks secrets put-secret instagram ig_user_id
    databricks secrets put-secret instagram ig_token

    databricks bundle deploy -t prod \
      --var="feeds=https://example.com/rss" \
      --var="llm_endpoint=YOUR_MODEL" \
      --var="bucket=YOUR_BUCKET"
    databricks bundle run -t prod instagram_news_agent

## Approve, then automate

The job starts paused, and posts are saved as drafts. Look at a few first:

    SELECT headline, caption, status, note FROM main.news_agent.posts ORDER BY created_at DESC;
    UPDATE main.news_agent.posts SET status = 'approved' WHERE story_id = '...';

When you are happy with them, deploy again with `--var="auto_publish=true"` and unpause the schedule
(9 am and 6 pm India time). From then on it posts without asking.

## What stops a bad post

- Numbers that are not in the source story
- Sensitive topics, listed in `BLOCKED` in `src/news_agent/core.py`
- Stories with too little detail
- Posting the same story twice. If the connection drops while publishing, the post is marked
  `check_by_hand` and is not sent again.

These checks do not catch every mistake. An LLM can still misread a story.

## Good to know

- Access tokens expire. Renew `ig_token` before it does, or publishing will fail.
- Instagram limits how many posts an account can publish through the API in 24 hours.
- The built-in image font covers Latin letters. Add a font file for Hindi.

## Tests

    pip install feedparser "pillow>=10.1" requests pytest
    pytest

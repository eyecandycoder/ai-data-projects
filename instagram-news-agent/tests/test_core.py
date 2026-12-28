import io
import sys
from pathlib import Path

import pytest
from PIL import Image

sys.path.insert(0, str(Path(__file__).parents[1] / "src"))
from news_agent import core

FEED = b"""<?xml version="1.0"?><rss version="2.0"><channel><title>Test Paper</title>
<item><title>Metro opens 12 new stations</title><link>https://example.com/a</link>
<description>&lt;p&gt;The city opened 12 stations on Monday, adding 18.5 km to the network after 1,200 days of work.&lt;/p&gt;</description>
<pubDate>Mon, 02 Jun 2025 09:00:00 GMT</pubDate></item>
<item><title>Bad link</title><link>javascript:alert(1)</link></item></channel></rss>"""


def make(**change):
    stories = core.parse_feed(FEED, "https://example.com/rss")
    data = {"headline": "Metro grows by 12 stations", "caption": "The city opened 12 stations.", "points": ["18.5 km added"]} | change
    import json
    return core.parse_reply("Here you go: " + json.dumps({"index": 0, "hashtags": ["metro!"], **data}), stories)


def test_feed_is_cleaned_and_bad_links_dropped():
    rows = core.parse_feed(FEED, "x")
    assert len(rows) == 1 and rows[0]["source"] == "Test Paper" and "<p>" not in rows[0]["summary"]


def test_good_post_passes():
    post, story = make()
    assert core.problems(post, story) == []
    assert post["caption"].endswith("Source: Test Paper\n\n#metro")


def test_invented_number_and_sensitive_topic_are_rejected():
    assert "99" in core.problems(*make(caption="Used by 99 people."))[0]
    assert "sensitive" in core.problems(*make(caption="Two were killed."))[0]


def test_unknown_story_is_refused():
    with pytest.raises(ValueError):
        core.parse_reply('{"index": 5}', core.parse_feed(FEED, "x"))


def test_card_is_a_portrait_jpeg():
    img = Image.open(io.BytesIO(core.draw_card(make()[0])))
    assert (img.format, img.size) == ("JPEG", (1080, 1350))


class Reply:
    def __init__(self, body, code=200):
        self.body, self.status_code = body, code

    def json(self):
        return self.body


class Http:
    def __init__(self, states, last=None):
        self.states, self.last, self.calls = list(states), last or Reply({"id": "media9"}), []

    def post(self, url, **kw):
        self.calls.append(url)
        assert "token" not in url and kw["headers"]["Authorization"] == "Bearer T"
        if url.endswith("media_publish"):
            if isinstance(self.last, Exception):
                raise self.last
            return self.last
        return Reply({"id": "box1"})

    def get(self, url, **kw):
        return Reply({"status_code": self.states.pop(0)})


def test_publish_waits_until_ready():
    http = Http(["IN_PROGRESS", "FINISHED"])
    assert core.publish(http, "7", "T", "https://i", "c", sleep=lambda s: None) == "media9"
    assert len(http.calls) == 2


def test_failed_image_is_never_published():
    http = Http(["ERROR"])
    with pytest.raises(RuntimeError):
        core.publish(http, "7", "T", "https://i", "c", sleep=lambda s: None)
    assert len(http.calls) == 1


def test_lost_connection_is_flagged_not_retried():
    with pytest.raises(core.PublishUnclear):
        core.publish(Http(["FINISHED"], TimeoutError()), "7", "T", "https://i", "c", sleep=lambda s: None)

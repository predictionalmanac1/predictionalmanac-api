const PUBLICATION_ID = "pub_a794693b-6eaf-4d98-a11d-932f9aa6b9f0";

exports.handler = async (event, context) => {
  const API_KEY = process.env.BEEHIIV_API_KEY;

  if (!API_KEY) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Missing BEEHIIV_API_KEY" }),
    };
  }

  const url =
    `https://api.beehiiv.com/v2/publications/${PUBLICATION_ID}/posts` +
    `?limit=1&status=confirmed&platform=web&order_by=publish_date&direction=desc`;

  try {
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        Accept: "application/json",
      },
    });

    if (!res.ok) {
      const text = await res.text();
      return {
        statusCode: 502,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: "Beehiiv API error", details: text }),
      };
    }

    const json = await res.json();
    const post = json.data && json.data[0];

    if (!post) {
      return {
        statusCode: 404,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: "No posts found" }),
      };
    }

    const payload = {
      title: post.title || "",
      subtitle:
        post.subtitle ||
        post.preview_text ||
        post.meta_default_description ||
        "",
      thumbnail_url: post.thumbnail_url || null,
      web_url: post.web_url || "",
      tag:
        post.content_tags && post.content_tags.length
          ? post.content_tags[0]
          : null,
    };

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
      body: JSON.stringify(payload),
    };
  } catch (e) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Server error" }),
    };
  }
};

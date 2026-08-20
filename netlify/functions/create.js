// מקבל כותרת + טקסט + קישור מקורי, שומר אותם תחת קוד קצר, ומחזיר את הקישור הקצר
const { getStore } = require("@netlify/blobs");

function randomId(length = 6) {
  const chars = "abcdefghijkmnpqrstuvwxyz23456789"; // בלי אותיות/ספרות שמבלבלות (0/O, 1/l)
  let id = "";
  for (let i = 0; i < length; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  let data;
  try {
    data = JSON.parse(event.body || "{}");
  } catch {
    return { statusCode: 400, body: "Invalid JSON" };
  }

  const { title, snippet, url } = data;
  if (!title || !url) {
    return { statusCode: 400, body: "חסר title או url" };
  }

  const store = getStore("nevo-share-cards");
  const id = randomId();

  await store.setJSON(id, {
    title: String(title).slice(0, 300),
    snippet: String(snippet || "").slice(0, 400),
    url: String(url),
    createdAt: new Date().toISOString(),
  });

  const siteUrl = process.env.URL || `https://${event.headers.host}`;
  const shortUrl = `${siteUrl}/c/${id}`;

  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ shortUrl }),
  };
};

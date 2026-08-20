// מציג עמוד HTML עם תגיות Open Graph (כותרת, תיאור, לוגו קבוע) לפי קוד קצר,
// ומפנה אחרי כמה שניות לקישור המקורי בנבו
const { getStore } = require("@netlify/blobs");

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

exports.handler = async (event) => {
  const id = event.path.split("/").pop();

  const store = getStore("nevo-share-cards");
  const record = await store.get(id, { type: "json" });

  if (!record) {
    return { statusCode: 404, body: "הקישור לא נמצא או פג תוקפו" };
  }

  const siteUrl = process.env.URL || `https://${event.headers.host}`;
  const logoUrl = `${siteUrl}/images/nevo-logo.png`;

  const title = escapeHtml(record.title);
  const description = escapeHtml(record.snippet);
  const originalUrl = escapeHtml(record.url);

  const html = `<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
  <meta charset="UTF-8">
  <title>${title}</title>

  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${logoUrl}">
  <meta property="og:type" content="article">
  <meta property="og:url" content="${originalUrl}">

  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="${logoUrl}">

  <meta http-equiv="refresh" content="2;url=${originalUrl}">
</head>
<body style="font-family: sans-serif; text-align: center; padding: 40px;">
  <img src="${logoUrl}" alt="נבו" style="max-width: 150px;">
  <h2>${title}</h2>
  <p>מעביר אותך לפסק הדין בנבו...</p>
  <p><a href="${originalUrl}">לחצו כאן אם לא הועברתם אוטומטית</a></p>
</body>
</html>`;

  return {
    statusCode: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
    body: html,
  };
};

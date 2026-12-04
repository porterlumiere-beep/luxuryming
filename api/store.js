export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();

  const GAS_URL = process.env.GAS_WEB_APP_URL;
  const API_SECRET = process.env.GAS_API_SECRET || "LUXURYMING_SECURE_2026";

  if (!GAS_URL) {
    return res.status(500).json({ status: "error", message: "Missing GAS_WEB_APP_URL" });
  }

  try {
    if (req.method === "GET") {
      const { action = "getProducts", key = "" } = req.query;
      const response = await fetch(`${GAS_URL}?action=${encodeURIComponent(action)}&key=${encodeURIComponent(key)}`);
      return res.status(200).json(await response.json());
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
      body.secret = API_SECRET;
      const response = await fetch(GAS_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      return res.status(200).json(await response.json());
    }

    return res.status(405).json({ status: "error", message: "Method Not Allowed" });
  } catch (error) {
    return res.status(500).json({ status: "error", message: error.message });
  }
}
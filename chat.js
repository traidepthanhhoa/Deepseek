export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  const key = process.env.NHUB_API_KEY;
  if (!key) return res.status(500).json({ error: "Chưa cấu hình NHUB_API_KEY trên Vercel." });
  try {
    const upstream = await fetch("https://api.nhubcode.io.vn/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${key}`
      },
      body: JSON.stringify({
        model: "deepseek-v4.1-flash-1214",
        messages: req.body?.messages || [],
        stream: false
      })
    });
    const data = await upstream.json();
    return res.status(upstream.status).json(data);
  } catch (e) {
    return res.status(502).json({ error: "Không kết nối được NHUBCODE API." });
  }
}
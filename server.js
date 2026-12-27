import express from "express";

const app = express();
app.use(express.json({ limit: "10kb" }));
app.use(express.static("dist"));

const SYSTEM = `You are a helpful chef. Suggest one recipe using some or all of the user's ingredients; you may add a few basics. Reply in Markdown: "## Recipe name", "### Ingredients" (bullets), "### Instructions" (numbered).`;

app.post("/api/recipe", async (req, res) => {
  const list = req.body?.ingredients;
  if (!Array.isArray(list) || list.length === 0 || list.length > 30) {
    return res.status(400).json({ error: "Send 1 to 30 ingredients." });
  }
  try {
    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: `Ingredients: ${list.join(", ")}` },
        ],
      }),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.error?.message || r.statusText);
    res.json({ recipe: data.choices[0].message.content });
  } catch (err) {
    console.error(err.message);
    res.status(502).json({ error: "Couldn't get a recipe. Please try again." });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`API on http://localhost:${PORT}`);
});

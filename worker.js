const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
    const headers = { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" };
    if (request.method !== "POST") return Response.json({ error: "Use POST /chat" }, { status: 405, headers });
    if (!env.OPENAI_API_KEY) return Response.json({ error: "Server API key is not configured." }, { status: 500, headers });

    try {
      const body = await request.json();
      if (!Array.isArray(body.messages) || body.messages.length === 0) {
        return Response.json({ error: "Messages are required." }, { status: 400, headers });
      }
      const allowed = body.messages.slice(-12).filter(m =>
        m && ["user", "assistant"].includes(m.role) && typeof m.content === "string"
      ).map(m => ({ role: m.role, content: m.content.slice(0, 4000) }));
      const language = String(body.language || "hi-IN");
      const languageNote = language === "ur-PK"
        ? "جواب اردو میں دیں، جب تک صارف دوسری زبان نہ کہے۔"
        : language === "en-US"
        ? "Reply in English unless the user asks for another language."
        : "जवाब हिन्दी में दें, जब तक उपयोगकर्ता दूसरी भाषा न कहे।";

      const upstream = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.OPENAI_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: env.OPENAI_MODEL || "gpt-4.1-mini",
          messages: [{ role: "system", content: "You are a friendly, safe, helpful AI assistant. " + languageNote }, ...allowed],
          max_tokens: 700
        })
      });
      const result = await upstream.json();
      if (!upstream.ok) {
        return Response.json({ error: result.error?.message || "AI provider request failed." }, { status: upstream.status, headers });
      }
      const reply = result.choices?.[0]?.message?.content;
      if (!reply) return Response.json({ error: "The AI returned an empty response." }, { status: 502, headers });
      return Response.json({ reply }, { headers });
    } catch (error) {
      return Response.json({ error: "Invalid request or server error." }, { status: 400, headers });
    }
  }
};

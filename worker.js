
export default {
  async fetch(request, env) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    const json = (data, status = 200) =>
      new Response(JSON.stringify(data), {
        status,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      });

    if (request.method === "GET") {
      return json({
        app: "bhai",
        status: "online",
        message: "Your AI platform is ready."
      });
    }

    if (request.method !== "POST") {
      return json({ error: "Method not allowed" }, 405);
    }

    if (!env.GEMINI_API_KEY) {
      return json({ error: "Gemini API secret is missing." }, 500);
    }

    try {
      const body = await request.json();
      const prompt = body.message;

      if (!prompt || typeof prompt !== "string") {
        return json({ error: "Please enter a message." }, 400);
      }

      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": env.GEMINI_API_KEY,
          },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [{ text: prompt }]
              }
            ]
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        return json({
          error: "Gemini request failed.",
          details: result.error?.message || "Provider error"
        }, response.status);
      }

      const answer =
        result.candidates?.[0]?.content?.parts
          ?.map(part => part.text || "")
          .join("") || "No response generated.";

      return json({
        app: "bhai",
        provider: "Google Gemini",
        answer
      });

    } catch (error) {
      return json({
        error: "Request could not be completed.",
        details: error.message
      }, 500);
    }
  }
};


export default {
  async fetch(request, env) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    const json = (data, status = 200) =>
      new Response(JSON.stringify(data), {
        status,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store",
        },
      });

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders,
      });
    }

    const url = new URL(request.url);

    if (
      request.method === "GET" &&
      (url.pathname === "/" || url.pathname === "/health")
    ) {
      return json({
        app: "bhai",
        status: "online",
        message: "bhai AI backend is ready.",
        provider: "Google Gemini",
      });
    }

    if (url.pathname !== "/chat") {
      return json({ error: "Endpoint not found" }, 404);
    }

    if (request.method !== "POST") {
      return json({ error: "Use POST for chat requests" }, 405);
    }

    if (!env.GEMINI_API_KEY) {
      return json({
        error: "Gemini API key is not configured",
      }, 500);
    }

    try {
      const rawBody = await request.text();

      if (rawBody.length > 20000) {
        return json({ error: "Request is too large" }, 413);
      }

      let body;

      try {
        body = JSON.parse(rawBody);
      } catch {
        return json({ error: "Invalid JSON request" }, 400);
      }

      const model = env.GEMINI_MODEL || "gemini-3.8-flash";

      let messages = [];

      if (
        typeof body.message === "string" &&
        body.message.trim()
      ) {
        messages = [{
          role: "user",
          content: body.message.trim(),
        }];
      } else if (Array.isArray(body.messages)) {
        messages = body.messages.slice(-12);
      } else {
        return json({
          error: "Send a message or messages array",
        }, 400);
      }

      const contents = [];

      for (const item of messages) {
        if (!item || typeof item.content !== "string") {
          continue;
        }

        const text = item.content.trim();

        if (!text) continue;

        const role =
          item.role === "assistant" || item.role === "model"
            ? "model"
            : item.role === "user"
              ? "user"
              : null;

        if (!role) continue;

        contents.push({
          role,
          parts: [{
            text: text.slice(0, 8000),
          }],
        });
      }

      if (
        !contents.length ||
        contents[contents.length - 1].role !== "user"
      ) {
        return json({
          error: "A user message is required",
        }, 400);
      }

      const geminiBody = {
        contents,
        generationConfig: {
          maxOutputTokens: 1024,
        },
      };

      if (
        typeof body.systemInstruction === "string" &&
        body.systemInstruction.trim()
      ) {
        geminiBody.systemInstruction = {
          parts: [{
            text: body.systemInstruction.slice(0, 3000),
          }],
        };
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => {
        controller.abort();
      }, 25000);

      let response;

      try {
        response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": env.GEMINI_API_KEY,
            },
            body: JSON.stringify(geminiBody),
            signal: controller.signal,
          }
        );
      } catch (error) {
        if (error.name === "AbortError") {
          return json({
            error: "Gemini timed out",
            details: "The AI provider did not respond within 25 seconds. Please try again.",
            provider: "Google Gemini",
          }, 504);
        }

        return json({
          error: "Could not connect to Gemini",
          details: error.message,
        }, 502);
      } finally {
        clearTimeout(timeout);
      }

      const resultText = await response.text();

      let result;

      try {
        result = JSON.parse(resultText);
      } catch {
        return json({
          error: "Gemini returned an invalid response",
        }, 502);
      }

      if (!response.ok) {
        return json({
          error: "Gemini API request failed",
          details: result.error?.message || "Unknown provider error",
          providerStatus: response.status,
        }, response.status === 429 ? 429 : 502);
      }

      const answer = (
        result.candidates?.[0]?.content?.parts || []
      )
        .map(part => part.text || "")
        .join("")
        .trim();

      if (!answer) {
        return json({
          error: "Gemini returned no text",
          finishReason:
            result.candidates?.[0]?.finishReason || "UNKNOWN",
        }, 502);
      }

      return json({
        app: "bhai",
        status: "success",
        provider: "Google Gemini",
        model,
        reply: answer,
      });

    } catch (error) {
      return json({
        error: "Unable to process your request",
        details: error.message,
      }, 500);
    }
  },
};

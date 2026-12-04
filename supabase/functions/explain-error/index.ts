import type {} from "../_shared/ai-gateway/models.d.ts";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { streamResponse, GatewayError } from "npm:@lovable.dev/ai-gateway@0.1.21";
import { z } from "npm:zod@3";

const Body = z.object({
  errorText: z.string().trim().min(1).max(8000),
  context: z.string().max(2000).optional(),
});

const INSTRUCTIONS = `You help non-technical users of a browser-based video playlist app.
The app downloads .ts video segments in the browser and stitches them into one MP4.
The user pastes an error from the browser console (often a fetch, network or CORS error).
Explain in plain, friendly language, with no jargon:
1. What went wrong (one or two sentences).
2. Why it probably happened.
3. What they can try next (short bullet list).
Be honest: a site that blocks cross-origin downloads cannot be fixed from the browser.
Keep it under 180 words.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten().fieldErrors }, { status: 400, headers: corsHeaders });
  }
  const { errorText, context } = parsed.data;
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions: INSTRUCTIONS,
      input: `Error:\n${errorText}${context ? `\n\nWhat the user was doing:\n${context}` : ""}`,
    });
    const enc = new TextEncoder();
    const body = new ReadableStream({
      async start(controller) {
        try {
          for await (const ev of stream) {
            if (ev.type === "response.output_text.delta") controller.enqueue(enc.encode(ev.delta));
          }
        } catch (e) {
          console.error("stream error", e);
          controller.enqueue(enc.encode("\n\n[The explanation was cut off. Please try again.]"));
        }
        controller.close();
      },
    });
    return new Response(body, { headers: { ...corsHeaders, "Content-Type": "text/plain; charset=utf-8" } });
  } catch (e) {
    console.error("explain-error failed", e);
    const status = e instanceof GatewayError && e.httpStatus === 402 ? 402 : e instanceof GatewayError && e.httpStatus === 429 ? 429 : 500;
    const msg = status === 402 ? "AI credits are used up." : status === 429 ? "Too many requests, try again shortly." : "Could not get an explanation.";
    return Response.json({ error: msg }, { status, headers: corsHeaders });
  }
});

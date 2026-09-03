import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { imageBase64, useExternalModel } = await req.json();
    if (!imageBase64) {
      return new Response(JSON.stringify({ error: "No image provided" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Try external ML model first if configured and requested
    const EXTERNAL_ML_ENDPOINT = Deno.env.get("EXTERNAL_ML_ENDPOINT");
    if (useExternalModel && EXTERNAL_ML_ENDPOINT) {
      try {
        const EXTERNAL_ML_API_KEY = Deno.env.get("EXTERNAL_ML_API_KEY");
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (EXTERNAL_ML_API_KEY) headers["Authorization"] = `Bearer ${EXTERNAL_ML_API_KEY}`;

        const mlResponse = await fetch(EXTERNAL_ML_ENDPOINT, {
          method: "POST",
          headers,
          body: JSON.stringify({ image: imageBase64 }),
        });

        if (mlResponse.ok) {
          const mlResult = await mlResponse.json();
          // Normalize external model output to our format
          return new Response(JSON.stringify({
            overallPollution: mlResult.overallPollution || mlResult.overall_pollution || "Unknown",
            overallScore: mlResult.overallScore || mlResult.overall_score || 0,
            detections: (mlResult.detections || mlResult.predictions || []).map((d: any) => ({
              type: d.type || d.class || d.label || "Unknown",
              confidence: d.confidence || d.score || 0,
              severity: d.severity || (d.confidence > 0.8 ? "high" : d.confidence > 0.5 ? "moderate" : "low"),
              description: d.description || `Detected ${d.type || d.class || "pollution"} with ${((d.confidence || d.score || 0) * 100).toFixed(1)}% confidence`,
            })),
            summary: mlResult.summary || "Analysis completed using external ML model",
            recommendations: mlResult.recommendations || [],
            modelUsed: "external",
          }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        console.error("External ML model failed, falling back to AI:", mlResponse.status);
      } catch (e) {
        console.error("External ML model error, falling back:", e);
      }
    }

    // No Lovable key is used in this deployment. If an external model endpoint is configured and requested,
    // it will run above. Otherwise return a mock pollution analysis response here.
    return new Response(JSON.stringify({
      overallPollution: "Moderate",
      overallScore: 56,
      detections: [
        {
          type: "Plastic Waste",
          confidence: 0.82,
          severity: "moderate",
          description: "Visible plastic debris and bottles detected in the water.",
        },
        {
          type: "Algal Bloom",
          confidence: 0.61,
          severity: "low",
          description: "Signs of mild algal discoloration along the shoreline.",
        },
      ],
      summary: "Mock pollution analysis provided because no Lovable API key is available.",
      recommendations: [
        "Remove plastic debris from the water.",
        "Monitor the algal bloom and avoid swimming near the affected area.",
      ],
      modelUsed: "mock-analysis",
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("analyze-water error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

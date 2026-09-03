import "https://deno.land/x/cors/mod.ts";

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' } });
  }

  try {
    const { imageBase64, latitude, longitude } = await req.json();

    // Placeholder response - replace with actual ML model call
    const result = {
      hasOilSpill: Math.random() > 0.5,
      overallConfidence: Math.random() * 0.5 + 0.5,
      severity: ['minor', 'moderate', 'major', 'critical'][Math.floor(Math.random() * 4)],
      spillArea: Math.random() * 100,
      detections: [],
      modelUsed: 'YOLO-v8-Oil-Spill',
      recommendations: {
        recommendations: ['Deploy booms', 'Notify authorities', 'Prepare cleanup equipment'],
        contact_authorities: ['Coast Guard: 1-800-424-8802', 'EPA Emergency: 1-866-992-3276'],
        emergency_procedures: ['Evacuate area', 'Activate emergency protocol', 'Deploy containment']
      },
      timestamp: new Date().toISOString()
    };

    return new Response(JSON.stringify(result), {
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
    });
  }
});
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// WQI calculation based on weather parameters
function calculateWQI(temp: number, humidity: number, rainfall: number, windSpeed: number): number {
  // Higher rainfall increases turbidity → worse quality
  // Higher temp increases bacterial growth → worse quality
  // Higher wind improves oxygenation → better quality
  let score = 75; // baseline

  // Temperature penalty (ideal 15-25°C)
  if (temp > 30) score -= (temp - 30) * 2;
  else if (temp < 10) score -= (10 - temp) * 1.5;

  // Rainfall effect (moderate is ok, heavy is bad)
  if (rainfall > 50) score -= (rainfall - 50) * 0.5;
  else if (rainfall > 20) score -= (rainfall - 20) * 0.2;

  // Humidity (high humidity + high temp = worse)
  if (humidity > 80 && temp > 28) score -= 10;

  // Wind benefit
  score += Math.min(windSpeed * 0.5, 10);

  return Math.max(0, Math.min(100, Math.round(score)));
}

function assessFloodRisk(rainfall: number, temp: number): string {
  if (rainfall > 100) return "critical";
  if (rainfall > 60) return "high";
  if (rainfall > 30) return "moderate";
  return "low";
}

function calculateContaminationRisk(rainfall: number, temp: number, windSpeed: number): number {
  // Heavy rain causes runoff → higher contamination
  // High temp → more bacterial/chemical reactions
  let risk = 20;
  risk += Math.min(rainfall * 0.4, 40);
  if (temp > 30) risk += 15;
  if (windSpeed > 15) risk += 5; // wind can spread surface pollutants
  return Math.min(100, Math.round(risk));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const OPENWEATHER_API_KEY = Deno.env.get("OPENWEATHER_API_KEY");

    if (!OPENWEATHER_API_KEY) {
       throw new Error("OPENWEATHER_API_KEY is not configured");
      }
    const supabaseUrl = Deno.env.get("SUPABASE_URL") || Deno.env.get("VITE_SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const anonKey = Deno.env.get("VITE_SUPABASE_PUBLISHABLE_KEY");
    const supabaseKey = serviceRoleKey || anonKey!;
    const canPersist = Boolean(serviceRoleKey);
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { cityId } = await req.json();
    if (!cityId) {
      return new Response(JSON.stringify({ error: "cityId is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // if (!Deno.env.get("OPENWEATHER_API_KEY")) {
    //   console.warn("OPENWEATHER_API_KEY not configured; using provided default OpenWeather API key.");
    // }

    if (!serviceRoleKey) {
      console.warn("SUPABASE_SERVICE_ROLE_KEY not configured; forecast persistence will be skipped.");
    }

    // Get city coordinates
    const { data: city, error: cityError } = await supabase
      .from("cities")
      .select("lat, lng, name")
      .eq("id", cityId)
      .single();

    if (cityError || !city) {
      return new Response(JSON.stringify({ error: "City not found." }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch 5-day forecast from OpenWeather
    const weatherUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${city.lat}&lon=${city.lng}&appid=${OPENWEATHER_API_KEY}&units=metric`;
    const weatherRes = await fetch(weatherUrl);
    if (!weatherRes.ok) {
      const errText = await weatherRes.text();
      throw new Error(`OpenWeather API error [${weatherRes.status}]: ${errText}`);
    }

    const weatherData = await weatherRes.json();
    const forecasts = weatherData.list || [];

    // Process each 3-hour forecast into our format
    const processedForecasts = forecasts.map((f: any) => {
      const temp = f.main.temp;
      const humidity = f.main.humidity;
      const rainfall = f.rain?.["3h"] || 0;
      const windSpeed = f.wind.speed;

      const wqi = calculateWQI(temp, humidity, rainfall, windSpeed);
      const floodRisk = assessFloodRisk(rainfall, temp);
      const contaminationRisk = calculateContaminationRisk(rainfall, temp, windSpeed);

      return {
        city_id: cityId,
        forecast_date: f.dt_txt,
        temperature: temp,
        humidity,
        rainfall,
        wind_speed: windSpeed,
        wqi_score: wqi,
        flood_risk_level: floodRisk,
        contamination_risk: contaminationRisk,
      };
    });

    // Try to update persistence when service role access is available.
    let persisted = true;
    let persistenceError: string | null = null;

    if (canPersist) {
      try {
        const deleteResult = await supabase.from("weather_forecasts").delete().eq("city_id", cityId);
        if (deleteResult.error) throw deleteResult.error;

        if (processedForecasts.length > 0) {
          const { error: insertError } = await supabase
            .from("weather_forecasts")
            .insert(processedForecasts);
          if (insertError) throw insertError;
        }
      } catch (dbError: any) {
        persisted = false;
        persistenceError = dbError?.message ? String(dbError.message) : String(dbError);
        console.warn("weather_forecasts persistence failed:", persistenceError);
      }
    } else {
      persisted = false;
      persistenceError = "SUPABASE_SERVICE_ROLE_KEY not configured; persistence skipped.";
    }

    return new Response(JSON.stringify({ 
      city: city.name,
      forecasts: processedForecasts,
      count: processedForecasts.length,
      persisted,
      persistence_error: persistenceError,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("weather-predictions error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

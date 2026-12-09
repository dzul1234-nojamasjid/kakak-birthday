export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Handle /api/wishes requests securely using hidden Cloudflare secrets
    if (url.pathname === "/api/wishes") {
      if (!env.SUPABASE_URL || !env.SUPABASE_KEY) {
        return new Response(JSON.stringify({ error: "Server configuration missing" }), {
          status: 500,
          headers: { "Content-Type": "application/json" }
        });
      }

      if (request.method === "GET") {
        try {
          const response = await fetch(
            `${env.SUPABASE_URL}/rest/v1/wishes?select=id,name,message,created_at&order=created_at.desc&limit=50`,
            {
              headers: {
                apikey: env.SUPABASE_KEY,
                Authorization: `Bearer ${env.SUPABASE_KEY}`,
                "Content-Type": "application/json"
              }
            }
          );
          const data = await response.json();
          return new Response(JSON.stringify(data), {
            status: response.status,
            headers: { "Content-Type": "application/json" }
          });
        } catch (err) {
          return new Response(JSON.stringify({ error: "Failed to load wishes" }), {
            status: 500,
            headers: { "Content-Type": "application/json" }
          });
        }
      }

      if (request.method === "POST") {
        try {
          const body = await request.json();
          const name = (body.name || "").trim().slice(0, 60);
          const message = (body.message || "").trim().slice(0, 500);

          if (!name || !message) {
            return new Response(JSON.stringify({ error: "Name and wish are required" }), {
              status: 400,
              headers: { "Content-Type": "application/json" }
            });
          }

          const response = await fetch(`${env.SUPABASE_URL}/rest/v1/wishes`, {
            method: "POST",
            headers: {
              apikey: env.SUPABASE_KEY,
              Authorization: `Bearer ${env.SUPABASE_KEY}`,
              "Content-Type": "application/json",
              Prefer: "return=representation"
            },
            body: JSON.stringify({ name, message })
          });

          const data = await response.json();
          return new Response(JSON.stringify(data), {
            status: response.status,
            headers: { "Content-Type": "application/json" }
          });
        } catch (err) {
          return new Response(JSON.stringify({ error: "Failed to save wish" }), {
            status: 500,
            headers: { "Content-Type": "application/json" }
          });
        }
      }
    }

    // For all other requests (index.html, photo.jpg), serve your static files
    return env.ASSETS.fetch(request);
  }
};
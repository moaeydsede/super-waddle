/**
 * Cloudflare Worker Example (POST JSON {message})
 * Sends a OneSignal push to all subscribed users.
 *
 * ENV VARS (recommended):
 * - ONESIGNAL_APP_ID
 * - ONESIGNAL_REST_API_KEY
 */
export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response("", {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        },
      });
    }

    if (request.method !== "POST") return new Response("OK");

    const { message = "طلب جديد" } = await request.json().catch(() => ({}));

    const body = {
      app_id: env.ONESIGNAL_APP_ID,
      headings: { en: "Ordered" },
      contents: { en: message },
      included_segments: ["Subscribed Users"],
    };

    const res = await fetch("https://onesignal.com/api/v1/notifications", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Basic ${env.ONESIGNAL_REST_API_KEY}`,
      },
      body: JSON.stringify(body),
    });

    const txt = await res.text();
    return new Response(txt, {
      status: res.status,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
      },
    });
  },
};

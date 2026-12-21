export async function POST(request: Request) {
  const endpoint = process.env.NEWSLETTER_ENDPOINT;
  if (!endpoint) return new Response(null, { status: 503 });
  const email = (await request.json().catch(() => null))?.email;
  if (
    typeof email !== "string" ||
    email.length > 254 ||
    !/^\S+@\S+\.\S+$/.test(email)
  )
    return new Response(null, { status: 400 });
  const result = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
    signal: AbortSignal.timeout(5000),
  }).catch(() => null);
  return new Response(null, { status: result?.ok ? 202 : 502 });
}

// Called once a day by the Vercel cron job in vercel.json. Supabase pauses free
// projects with little database activity, so this sends a few small queries.
// It uses the public key, so row-level security hides every row.
export const dynamic = "force-dynamic"

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) {
    return Response.json({ ok: false, error: "Supabase is not configured" }, { status: 500 })
  }

  const statuses = await Promise.all(
    ["profiles", "sessions", "quizzes", "settings"].map(async (table) => {
      const res = await fetch(`${url}/rest/v1/${table}?select=*&limit=1`, {
        headers: { apikey: key },
        cache: "no-store",
      })
      return res.status
    }),
  )

  const ok = statuses.every((status) => status === 200)
  return Response.json({ ok, statuses }, { status: ok ? 200 : 500 })
}

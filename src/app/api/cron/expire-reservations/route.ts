import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json(
      { error: "Missing Supabase server environment variables." },
      { status: 500 }
    );
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  });

  // Uses your existing expiration RPC if present; fallback updates directly.
  const { data: rpcData, error: rpcError } = await supabase.rpc(
    "expire_overdue_task_reservations"
  );

  if (!rpcError) {
    return NextResponse.json({ ok: true, result: rpcData });
  }

  // Fallback if the RPC name differs or hasn't been created yet
  const nowIso = new Date().toISOString();
  const { data: expiredRows, error: updateError } = await supabase
    .from("vf_task_reservations")
    .update({ status: "expired" })
    .in("status", ["reserved", "active"])
    .lt("expires_at", nowIso)
    .select("id");

  if (updateError) {
    return NextResponse.json(
      { ok: false, error: updateError.message },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    expiredCount: expiredRows?.length ?? 0,
  });
}
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { createClient } from "@/lib/supabase/server";
import HelpSupportClient, {
  type SupportTicketItem,
} from "@/components/help/HelpSupportClient";

export const instant = false;

export default async function HelpPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let tickets: SupportTicketItem[] = [];

  if (user) {
    const { data } = await supabase
      .from("vf_support_tickets")
      .select("id, topic, subject, status, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(15);

    tickets = (data ?? []).map((t) => ({
      id: String(t.id),
      topic: t.topic || "General",
      subject: t.subject || "Support Ticket",
      status: t.status || "open",
      createdAt: t.created_at
        ? new Date(t.created_at).toLocaleDateString("en-US", {
            month: "short",
            day: "2-digit",
            year: "numeric",
          })
        : "—",
    }));
  }

  return (
    <div className="min-h-screen bg-black text-zinc-100">
      <Navbar />
      <main>
        <HelpSupportClient isSignedIn={Boolean(user)} tickets={tickets} />
      </main>
      <Footer />
    </div>
  );
}
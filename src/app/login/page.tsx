import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import UsernameLoginForm from "@/components/auth/UsernameLoginForm";

export const instant = false;

export default async function LoginPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#07020f] px-4 py-12">
      <UsernameLoginForm />
    </main>
  );
}
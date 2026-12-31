import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { ErpSidebar } from "@/components/layout/erp-sidebar";
import { ErpHeader } from "@/components/layout/erp-header";

export default async function ErpLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, is_active")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.is_active) {
    await supabase.auth.signOut({ scope: "local" });
    redirect("/login?error=inactive");
  }

  return (
    <div className="min-h-svh bg-muted/30">
      <ErpSidebar />

      <div className="md:pl-64">
        <ErpHeader fullName={profile.full_name ?? user.email ?? "Usuario"} />

        <main className="mx-auto w-full max-w-[1600px] p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

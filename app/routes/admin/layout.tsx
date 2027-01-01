import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { Session } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { Outlet } from "react-router";
import { supabase } from "../../lib/supabase/client";

const field = "w-full rounded border bg-transparent p-2";

export default function AdminLayout() {
  const [queryClient] = useState(() => new QueryClient());
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id;
  useEffect(() => {
    setIsAdmin(null);
    if (userId) supabase.rpc("is_admin").then(({ data }) => setIsAdmin(data === true));
    else queryClient.clear();
  }, [userId, queryClient]);

  async function login(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const { error } = await supabase.auth.signInWithPassword({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    setError(error?.message ?? "");
  }

  if (session === undefined) return <p className="p-8">Loading…</p>;
  if (!session)
    return (
      <form onSubmit={login} className="mx-auto mt-20 grid max-w-sm gap-4 p-4">
        <h1 className="font-serif text-3xl">Admin login</h1>
        <label>Email<input name="email" type="email" required className={field} /></label>
        <label>Password<input name="password" type="password" required className={field} /></label>
        <button className="rounded bg-brand py-3 text-on-brand">Log in</button>
        {error && <p role="alert" className="text-red-600">{error}</p>}
      </form>
    );

  return (
    <QueryClientProvider client={queryClient}>
      <header className="flex items-center gap-4 border-b px-[5vw] py-4">
        <span className="mr-auto font-serif text-2xl text-brand">Vivin Fashion admin</span>
        <a href="/admin">Designs</a>
        <a href="/admin/bookings">Bookings</a>
        <a href="/admin/settings">Settings</a>
        <a href="/">View site</a>
        <button onClick={() => supabase.auth.signOut()}>Log out</button>
      </header>
      <main className="px-[5vw] py-8">
        {isAdmin === null ? <p>Checking access…</p> : isAdmin ? <Outlet /> : <p>This account does not have admin access.</p>}
      </main>
    </QueryClientProvider>
  );
}

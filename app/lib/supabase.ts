import { createBrowserClient } from "@supabase/ssr";

// Cliente do Supabase para usar nas telas (navegador).
export function criarClienteNavegador() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );
}

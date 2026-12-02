import { createRootRoute, HeadContent, Link, Outlet } from "@tanstack/react-router";
import type { ReactElement } from "react";

export const Route = createRootRoute({
  component: RootLayout,
  notFoundComponent: NotFound,
});

function RootLayout(): ReactElement {
  return (
    <>
      <HeadContent />
      <Outlet />
    </>
  );
}

function NotFound(): ReactElement {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-ink px-4 text-center text-ivory">
      <h1 className="text-5xl text-gold">Pagina non trovata</h1>
      <Link to="/" className="underline underline-offset-4">
        Torna alla home
      </Link>
    </main>
  );
}

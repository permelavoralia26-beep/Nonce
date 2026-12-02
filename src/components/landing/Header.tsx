import { Menu, X } from "lucide-react";
import { useEffect, useState, type ReactElement } from "react";

import { siteConfig } from "@/lib/config";

export const navItems = [
  { href: "#eventi", label: "Eventi" },
  { href: "#chi-siamo", label: "Chi siamo" },
  { href: "#lo-spazio", label: "Lo spazio" },
  { href: "#contatti", label: "Contatti" },
] as const;

export function Header(): ReactElement {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === "Escape") setOpen(false);
    };
    const onResize = (): void => {
      if (window.innerWidth >= 768) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <header
      data-testid="site-header"
      className="fixed inset-x-0 top-0 z-50 border-b border-gold/20 bg-ink/90 text-ivory backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <a
          href="#top"
          className="font-display text-2xl font-semibold tracking-wide text-gold-light"
          onClick={() => setOpen(false)}
        >
          {siteConfig.name}
        </a>

        <nav aria-label="Menu principale" className="hidden md:block">
          <ul className="flex items-center gap-8 text-sm font-semibold tracking-wide">
            {navItems.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="py-2 transition-colors hover:text-gold-light">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          className="inline-flex size-11 items-center justify-center rounded-full hover:bg-ivory/10 md:hidden"
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? "Chiudi il menu" : "Apri il menu"}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      <nav
        id="menu-mobile"
        aria-label="Menu mobile"
        hidden={!open}
        className="border-t border-gold/20 bg-ink md:hidden"
      >
        <ul className="flex flex-col px-4 py-2">
          {navItems.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                onClick={() => setOpen(false)}
                className="block border-b border-ivory/10 py-4 font-display text-2xl last:border-0"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

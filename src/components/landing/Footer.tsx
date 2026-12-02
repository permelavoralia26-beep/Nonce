import type { ReactElement } from "react";

import { externalLinkProps, links, siteConfig } from "@/lib/config";

import { FacebookIcon, InstagramIcon, WhatsAppIcon } from "./icons";

export function Footer(): ReactElement {
  const social = [
    { href: links.facebook, label: "Facebook", Icon: FacebookIcon, testId: "footer-facebook" },
    { href: links.instagram, label: "Instagram", Icon: InstagramIcon, testId: "footer-instagram" },
    { href: links.whatsapp, label: "WhatsApp", Icon: WhatsAppIcon, testId: "footer-whatsapp" },
  ];

  return (
    <footer className="bg-ink-deep px-4 pt-14 pb-28 text-muted-dark sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 md:flex-row md:items-start md:justify-between">
        <div className="space-y-2">
          <p className="font-display text-3xl text-gold-light">{siteConfig.name}</p>
          <p>{siteConfig.address}</p>
          <p>Partita IVA: {siteConfig.vatNumber}</p>
        </div>
        <ul className="flex gap-3">
          {social.map(({ href, label, Icon, testId }) => (
            <li key={label}>
              <a
                {...externalLinkProps(href)}
                aria-label={label}
                data-testid={testId}
                className="inline-flex size-11 items-center justify-center rounded-full border border-gold/30 text-gold-light hover:bg-gold/10"
              >
                <Icon className="size-5" />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <p className="mx-auto mt-10 max-w-6xl border-t border-ivory/10 pt-6 text-sm">
        Sito dimostrativo · © {new Date().getFullYear()} {siteConfig.name}
      </p>
    </footer>
  );
}

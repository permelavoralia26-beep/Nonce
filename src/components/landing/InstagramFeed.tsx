import type { ReactElement } from "react";

import { Button } from "@/components/ui/button";
import { externalLinkProps, links } from "@/lib/config";

import { InstagramIcon } from "./icons";
import { SectionHeading } from "./SectionHeading";

export function InstagramFeed(): ReactElement {
  return (
    <section id="instagram" aria-labelledby="instagram-title" className="bg-ink px-4 py-20 text-ivory sm:px-6 md:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <SectionHeading id="instagram-title" eyebrow="Instagram" title="Dietro le quinte" tone="dark">
            <p>Foto e aggiornamenti dalle nostre serate.</p>
          </SectionHeading>
          <Button asChild variant="gold">
            <a {...externalLinkProps(links.instagram)} data-testid="instagram-link">
              <InstagramIcon />
              Seguici su Instagram
            </a>
          </Button>
        </div>

        <div
          data-testid="instagram-widget"
          className="mt-12 flex min-h-[320px] items-center justify-center rounded-2xl border border-dashed border-gold/40 p-6 text-center text-muted-dark"
        >
          {/* QUI IL CODICE DEL WIDGET */}
          <p>Qui comparirà il feed di Instagram.</p>
        </div>
      </div>
    </section>
  );
}

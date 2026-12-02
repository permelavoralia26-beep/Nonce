import { CalendarDays } from "lucide-react";
import { useState, type ReactElement } from "react";

import { Button } from "@/components/ui/button";
import { externalLinkProps, links } from "@/lib/config";

import { FacebookIcon } from "./icons";
import { SectionHeading } from "./SectionHeading";

export function Eventi(): ReactElement {
  const [loaded, setLoaded] = useState(false);

  return (
    <section id="eventi" aria-labelledby="eventi-title" className="bg-ivory px-4 py-20 sm:px-6 md:py-28">
      <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-[1fr_1.1fr] md:items-start">
        <div>
          <SectionHeading id="eventi-title" eyebrow="In programma" title="Prossimi eventi" tone="light">
            <p>
              Il calendario aggiornato lo pubblichiamo sulla nostra pagina Facebook: spettacoli,
              concerti e incontri. Lo trovi anche qui accanto.
            </p>
          </SectionHeading>
          <Button asChild variant="outlineDark" className="mt-8">
            <a {...externalLinkProps(links.facebook)} data-testid="facebook-events-link">
              <FacebookIcon />
              Tutti gli eventi su Facebook
            </a>
          </Button>
        </div>

        <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm">
          {loaded ? (
            <iframe
              data-testid="facebook-iframe"
              title="Eventi dalla pagina Facebook"
              src={links.facebookEventsPlugin}
              className="block h-[640px] w-full border-0"
              loading="lazy"
              allow="encrypted-media"
            />
          ) : (
            <div className="flex min-h-[360px] flex-col items-center justify-center gap-5 px-6 py-12 text-center">
              <CalendarDays className="size-10 text-bordeaux" aria-hidden="true" />
              <p className="max-w-sm text-muted-light">
                Per vedere qui gli eventi carichiamo un riquadro di Facebook.
              </p>
              <Button type="button" onClick={() => setLoaded(true)} data-testid="facebook-load">
                Mostra gli eventi
              </Button>
              <p className="text-sm text-muted-light">Caricando accetti i cookie di Facebook.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

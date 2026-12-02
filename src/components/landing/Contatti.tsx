import { Mail, MapPin, Phone } from "lucide-react";
import { useState, type ReactElement } from "react";

import { Button } from "@/components/ui/button";
import { externalLinkProps, links, siteConfig } from "@/lib/config";

import { WhatsAppIcon } from "./icons";
import { SectionHeading } from "./SectionHeading";

export function Contatti(): ReactElement {
  const [showMap, setShowMap] = useState(false);

  const rows = [
    { icon: MapPin, label: "Indirizzo", value: siteConfig.address, href: undefined },
    { icon: Phone, label: "Telefono", value: siteConfig.phone, href: links.phone },
    { icon: Mail, label: "Email", value: siteConfig.email, href: links.email },
  ];

  return (
    <section id="contatti" aria-labelledby="contatti-title" className="bg-ivory px-4 py-20 sm:px-6 md:py-28">
      <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-2">
        <div>
          <SectionHeading id="contatti-title" eyebrow="Contatti" title="Vieni a trovarci" tone="light">
            <p>Per informazioni e prenotazioni scrivici: ti rispondiamo appena possibile.</p>
          </SectionHeading>

          <dl className="mt-10 space-y-6">
            {rows.map(({ icon: Icon, label, value, href }) => (
              <div key={label} className="flex gap-4">
                <Icon className="mt-1 size-5 shrink-0 text-bordeaux" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-bold tracking-[0.2em] text-muted-light uppercase">{label}</dt>
                  <dd className="mt-1 text-lg">
                    {href ? (
                      <a href={href} className="underline decoration-bordeaux/40 underline-offset-4 hover:decoration-bordeaux">
                        {value}
                      </a>
                    ) : (
                      value
                    )}
                  </dd>
                </div>
              </div>
            ))}
          </dl>

          <Button asChild className="mt-10">
            <a {...externalLinkProps(links.whatsapp)} data-testid="contatti-whatsapp">
              <WhatsAppIcon />
              Scrivici su WhatsApp
            </a>
          </Button>
        </div>

        <div className="flex flex-col gap-4">
          <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white">
            {showMap ? (
              <iframe
                data-testid="map-iframe"
                title={`Mappa: ${siteConfig.address}`}
                src={links.mapEmbed}
                className="block h-[380px] w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <div className="flex h-[380px] flex-col items-center justify-center gap-5 px-6 text-center">
                <MapPin className="size-10 text-bordeaux" aria-hidden="true" />
                <p className="text-muted-light">{siteConfig.address}</p>
                <Button type="button" onClick={() => setShowMap(true)} data-testid="map-load">
                  Mostra mappa
                </Button>
                <p className="text-sm text-muted-light">Caricando accetti i cookie di Google.</p>
              </div>
            )}
          </div>
          <a
            {...externalLinkProps(links.mapOpen)}
            data-testid="map-open"
            className="self-start font-semibold text-bordeaux underline underline-offset-4"
          >
            Apri in Google Maps
          </a>
        </div>
      </div>
    </section>
  );
}

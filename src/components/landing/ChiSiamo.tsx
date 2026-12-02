import { Drama, Music, Users } from "lucide-react";
import type { ReactElement } from "react";

import { SectionHeading } from "./SectionHeading";

const pillars = [
  { icon: Drama, title: "Teatro", text: "Spettacoli, letture e prove aperte in uno spazio raccolto." },
  { icon: Music, title: "Musica", text: "Concerti e ascolti dal vivo, a pochi passi dal pubblico." },
  { icon: Users, title: "Incontri", text: "Presentazioni, laboratori e serate per conoscersi." },
] as const;

export function ChiSiamo(): ReactElement {
  return (
    <section id="chi-siamo" aria-labelledby="chi-siamo-title" className="bg-ink px-4 py-20 text-ivory sm:px-6 md:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionHeading id="chi-siamo-title" eyebrow="Chi siamo" title="Uno spazio culturale a Torino" tone="dark">
          <p>
            Non C'è è un luogo dedicato al teatro, alla musica e agli incontri. Un posto dove
            fermarsi, ascoltare e partecipare, aperto a chi ha voglia di scoprire qualcosa di nuovo.
          </p>
        </SectionHeading>

        <ul className="mt-14 grid gap-6 sm:grid-cols-3">
          {pillars.map(({ icon: Icon, title, text }) => (
            <li key={title} className="rounded-2xl border border-gold/25 p-6">
              <Icon className="size-8 text-gold-light" aria-hidden="true" />
              <h3 className="mt-4 text-3xl">{title}</h3>
              <p className="mt-2 text-muted-dark">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

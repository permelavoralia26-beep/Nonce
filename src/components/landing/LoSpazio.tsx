import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useState, type KeyboardEvent, type ReactElement } from "react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import bancone from "@/assets/gallery/bancone.svg";
import leggio from "@/assets/gallery/leggio.svg";
import palco from "@/assets/gallery/palco.svg";
import pianoforte from "@/assets/gallery/pianoforte.svg";
import platea from "@/assets/gallery/platea.svg";
import riflettore from "@/assets/gallery/riflettore.svg";

import { SectionHeading } from "./SectionHeading";

const images = [
  { src: palco, alt: "Illustrazione: il palco con il sipario rosso" },
  { src: platea, alt: "Illustrazione: le file di poltrone della platea" },
  { src: pianoforte, alt: "Illustrazione: un pianoforte a coda" },
  { src: riflettore, alt: "Illustrazione: un riflettore acceso sul palco" },
  { src: bancone, alt: "Illustrazione: il bancone del bar" },
  { src: leggio, alt: "Illustrazione: un leggio e un microfono" },
] as const;

export function LoSpazio(): ReactElement {
  const [index, setIndex] = useState<number | null>(null);
  const total = images.length;

  const go = useCallback(
    (step: number) => setIndex((current) => (current === null ? current : (current + step + total) % total)),
    [total],
  );

  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === "ArrowRight") go(1);
    if (event.key === "ArrowLeft") go(-1);
  };

  const current = index === null ? null : images[index];

  return (
    <section id="lo-spazio" aria-labelledby="lo-spazio-title" className="bg-ivory px-4 py-20 sm:px-6 md:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionHeading id="lo-spazio-title" eyebrow="Lo spazio" title="Un palco, una platea, un bar" tone="light">
          <p>Un ambiente raccolto pensato per stare vicini a chi è in scena. Tocca un'immagine per ingrandirla.</p>
        </SectionHeading>

        <ul className="mt-12 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
          {images.map((image, i) => (
            <li key={image.src}>
              <button
                type="button"
                data-testid="gallery-thumb"
                onClick={() => setIndex(i)}
                className="group block w-full overflow-hidden rounded-xl border border-ink/10"
                aria-label={`Ingrandisci: ${image.alt}`}
              >
                <img
                  src={image.src}
                  alt={image.alt}
                  width={800}
                  height={600}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted-light">Immagini di esempio</p>
      </div>

      <Dialog open={index !== null} onOpenChange={(open) => !open && setIndex(null)}>
        <DialogContent onKeyDown={onKeyDown} data-testid="gallery-dialog">
          <DialogTitle className="sr-only">Galleria dello spazio</DialogTitle>
          <DialogDescription className="sr-only">
            Usa le frecce per scorrere le immagini, Esc per chiudere.
          </DialogDescription>
          {current ? (
            <figure className="flex max-h-full w-full max-w-5xl flex-col items-center gap-3">
              <img
                src={current.src}
                alt={current.alt}
                className="max-h-[78svh] w-auto max-w-full rounded-lg object-contain"
              />
              <figcaption className="text-center text-sm text-muted-dark">
                {current.alt} · {(index ?? 0) + 1}/{total} · Immagine di esempio
              </figcaption>
            </figure>
          ) : null}
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Immagine precedente"
            className="absolute top-1/2 left-2 inline-flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-ivory/10 text-ivory hover:bg-ivory/20 sm:left-4"
          >
            <ChevronLeft className="size-7" />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Immagine successiva"
            className="absolute top-1/2 right-2 inline-flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-ivory/10 text-ivory hover:bg-ivory/20 sm:right-4"
          >
            <ChevronRight className="size-7" />
          </button>
        </DialogContent>
      </Dialog>
    </section>
  );
}

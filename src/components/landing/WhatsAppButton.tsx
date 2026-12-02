import type { ReactElement } from "react";

import { externalLinkProps, links } from "@/lib/config";

import { WhatsAppIcon } from "./icons";

export function WhatsAppButton(): ReactElement {
  return (
    <a
      {...externalLinkProps(links.whatsapp)}
      aria-label="Scrivici su WhatsApp"
      data-testid="whatsapp-float"
      className="fixed right-4 bottom-4 z-40 inline-flex size-14 items-center justify-center rounded-full bg-[#1f8f4e] text-white shadow-lg shadow-black/30 transition-transform hover:scale-105 sm:right-6 sm:bottom-6"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  );
}

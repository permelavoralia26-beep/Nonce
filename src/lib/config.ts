/**
 * DATI DEL LOCALE — unico posto da modificare.
 * Tutti i componenti leggono da qui. I valori qui sotto sono FINTI (demo).
 */
export const siteConfig = {
  /** Nome del locale */
  name: "Non C'è",
  /** Indirizzo completo (usato anche per la mappa) */
  address: "Via Esempio 1, Torino",
  /** Telefono, come lo vuoi mostrare */
  phone: "000 000 0000",
  /** Numero WhatsApp con prefisso internazionale, es. "+39 333 123 4567" */
  whatsapp: "000 000 0000",
  /** Messaggio precompilato per WhatsApp */
  whatsappMessage: "Ciao! Vorrei informazioni su Non C'è.",
  /** Email */
  email: "info@example.com",
  /** Link alla pagina Facebook, es. "https://www.facebook.com/nomepagina" */
  facebook: "#",
  /** Link al profilo Instagram, es. "https://www.instagram.com/nomeprofilo" */
  instagram: "#",
  /** Partita IVA */
  vatNumber: "da inserire",
} as const;

/* ---------- Link calcolati (non serve modificarli) ---------- */

const digits = (value: string): string => value.replace(/[^\d]/g, "");

export const links = {
  whatsapp: `https://wa.me/${digits(siteConfig.whatsapp)}?text=${encodeURIComponent(siteConfig.whatsappMessage)}`,
  phone: `tel:${siteConfig.phone.replace(/[^\d+]/g, "")}`,
  email: `mailto:${siteConfig.email}`,
  facebook: siteConfig.facebook,
  instagram: siteConfig.instagram,
  mapEmbed: `https://www.google.com/maps?q=${encodeURIComponent(siteConfig.address)}&output=embed`,
  mapOpen: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(siteConfig.address)}`,
  facebookEventsPlugin: `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(siteConfig.facebook)}&tabs=events&width=500&height=640&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=false`,
} as const;

/** Attributi per i link esterni: nuova scheda solo se è un indirizzo vero. */
export function externalLinkProps(href: string): {
  href: string;
  target?: string;
  rel?: string;
} {
  return /^https?:\/\//.test(href)
    ? { href, target: "_blank", rel: "noopener noreferrer" }
    : { href };
}

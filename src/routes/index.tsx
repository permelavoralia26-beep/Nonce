import { createFileRoute } from "@tanstack/react-router";
import type { ReactElement } from "react";

import { ChiSiamo } from "@/components/landing/ChiSiamo";
import { Contatti } from "@/components/landing/Contatti";
import { Eventi } from "@/components/landing/Eventi";
import { Footer } from "@/components/landing/Footer";
import { Header } from "@/components/landing/Header";
import { Hero } from "@/components/landing/Hero";
import { InstagramFeed } from "@/components/landing/InstagramFeed";
import { LoSpazio } from "@/components/landing/LoSpazio";
import { WhatsAppButton } from "@/components/landing/WhatsAppButton";

const title = "Non C'è — Spazio culturale e teatrale a Torino";
const description =
  "Non C'è è uno spazio culturale e teatrale a Torino: teatro, musica e incontri. Scopri i prossimi eventi e vieni a trovarci.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index(): ReactElement {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Eventi />
        <ChiSiamo />
        <LoSpazio />
        <InstagramFeed />
        <Contatti />
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}

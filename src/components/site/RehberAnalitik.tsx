"use client";

import type { ReactNode } from "react";
import { analiz } from "@/lib/analiz";

/**
 * Rehber kartı tıklamasını ölçer (course_guide_click): eğitim sayfasından
 * kaç kişinin yazılara geçtiği. Tek dinleyici kapsayıcıda; kartlar sunucu
 * bileşeni olarak kalıyor.
 */
export function RehberAnalitik({ egitimSlug, children }: { egitimSlug: string; children: ReactNode }) {
  return (
    <div
      onClickCapture={(e) => {
        const kart = (e.target as HTMLElement).closest?.("[data-rehber-slug]") as HTMLElement | null;
        if (!kart) return;
        analiz.egitim.rehberTikla({
          course_slug: egitimSlug,
          destination_post_slug: kart.dataset.rehberSlug || "",
          position: Number(kart.dataset.rehberPos) || 0,
        });
      }}
    >
      {children}
    </div>
  );
}

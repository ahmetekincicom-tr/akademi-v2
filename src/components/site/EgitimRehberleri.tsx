import Link from "next/link";
import { Icon } from "@/components/Icon";
import { SectionKicker } from "@/components/site/SectionKicker";
import { YaziKarti } from "@/components/blog/YaziKarti";
import { RehberAnalitik } from "@/components/site/RehberAnalitik";
import type { YaziOzet } from "@/lib/yazilar";

/**
 * Eğitim sayfasının en altında, footer'ın hemen üstünde: eğitimle ilgili
 * blog yazıları.
 *
 * İki işi var. Arama motoru için eğitim sayfasından yazılara bağlantı
 * kuruyor (yazılardan eğitime giden bağlantılar zaten vardı; bağ tek
 * yönlüydü). Ziyaretçi için de henüz kayda hazır olmayan kişiye "önce
 * öğren" diyebileceği bir yol açıyor.
 *
 * Kayıt akışının sonunda, ayrı bir bant olarak: kayıt düğmelerinin yanında
 * dursaydı asıl eylemle yarışırdı. Yazı yoksa bölüm hiç basılmıyor.
 */
export function EgitimRehberleri({
  egitimSlug,
  baslik,
  yazilar,
  tumu,
}: {
  egitimSlug: string;
  baslik: string;
  yazilar: YaziOzet[];
  /** "Tüm yazılar" bağlantısı: kategori arşivi. */
  tumu: { slug: string; ad: string } | null;
}) {
  if (yazilar.length === 0) return null;

  return (
    <section aria-labelledby="egitim-rehberleri" className="border-t border-ink/9 bg-[#F7F8FB]">
      <div className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div className="max-w-[680px]">
            <SectionKicker>Blog</SectionKicker>
            <h2
              id="egitim-rehberleri"
              className="mt-[18px] font-heading text-[28px] leading-[1.1] font-semibold tracking-[-0.03em] first-letter:uppercase sm:text-[34px]"
            >
              {baslik}
            </h2>
            <p className="mt-3 text-[16px] leading-[1.6] text-[#5C6273]">
              Eğitimde işlediğimiz konuları adım adım anlatan ücretsiz yazılar. Kayıt olmadan önce konuya göz atmak
              isterseniz buradan başlayabilirsiniz.
            </p>
          </div>
          {tumu && (
            <Link
              href={`/${tumu.slug}/`}
              className="group/tum inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-brand hover:text-ink"
            >
              Tüm {tumu.ad} yazıları
              <Icon name="arrowRight" size={16} className="transition-transform duration-200 group-hover/tum:translate-x-[3px]" />
            </Link>
          )}
        </div>

        <RehberAnalitik egitimSlug={egitimSlug}>
          <ul className="mt-10 grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {yazilar.map((yazi, i) => (
              <li
                key={yazi.slug}
                // Telefonda ilk üç kart: altı kart alt alta ekranlarca kaydırma
                // demek. Gizlenenler HTML'de duruyor; bağlantılar arama
                // motoruna yine görünüyor.
                className={`[&>a]:w-full ${i >= 3 ? "hidden sm:flex" : "flex"}`}
                data-rehber-slug={yazi.slug}
                data-rehber-pos={i + 1}
              >
                <YaziKarti yazi={yazi} baslik="h3" />
              </li>
            ))}
          </ul>
        </RehberAnalitik>
      </div>
    </section>
  );
}

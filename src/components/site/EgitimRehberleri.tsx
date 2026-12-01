import Link from "next/link";
import { Icon } from "@/components/Icon";
import { SectionKicker } from "@/components/site/SectionKicker";
import { BlogSimge } from "@/components/blog/BlogSimge";
import { RehberAnalitik } from "@/components/site/RehberAnalitik";
import { KAPAK_TON_RENKLERI, kapakGorunumu } from "@/lib/blog-kapak";
import { tarihIso, tarihUzun } from "@/lib/blog-meta";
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
 * SADE LİSTE, büyük kart değil: blog dizinindeki kapaklı kartlar burada
 * sayfanın sonunu ikinci bir sayfa gibi uzatıyordu. Küçük görsel + başlık +
 * tarih yeterli; bağlantının değeri başlık metninde.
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
      <div className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <div className="max-w-[620px]">
            <SectionKicker>Blog</SectionKicker>
            <h2
              id="egitim-rehberleri"
              className="mt-3 font-heading text-[24px] leading-[1.15] font-semibold tracking-[-0.025em] first-letter:uppercase sm:text-[28px]"
            >
              {baslik}
            </h2>
            <p className="mt-2 text-[15px] leading-[1.6] text-[#5C6273]">
              Eğitimde işlediğimiz konuları anlatan ücretsiz yazılar.
            </p>
          </div>
          {tumu && (
            <Link
              href={`/${tumu.slug}/`}
              className="group/tum inline-flex min-h-11 items-center gap-2 text-[14.5px] font-semibold text-brand hover:text-ink"
            >
              Tüm {tumu.ad} yazıları
              <Icon name="arrowRight" size={16} className="transition-transform duration-200 group-hover/tum:translate-x-[3px]" />
            </Link>
          )}
        </div>

        <RehberAnalitik egitimSlug={egitimSlug}>
          <ul className="mt-7 grid list-none grid-cols-1 gap-3 p-0 md:grid-cols-2 lg:grid-cols-3">
            {yazilar.map((yazi, i) => (
              <li key={yazi.slug} className="flex" data-rehber-slug={yazi.slug} data-rehber-pos={i + 1}>
                <RehberSatiri yazi={yazi} />
              </li>
            ))}
          </ul>
        </RehberAnalitik>
      </div>
    </section>
  );
}

function RehberSatiri({ yazi }: { yazi: YaziOzet }) {
  return (
    <Link
      href={`/${yazi.slug}/`}
      className="group flex w-full items-center gap-3.5 rounded-[12px] border border-ink/10 bg-white p-2.5 pr-4 transition hover:border-brand/45 hover:shadow-[0_10px_24px_rgba(10,13,24,0.07)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      <KucukKapak yazi={yazi} />
      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-2 text-[14.5px] leading-[1.35] font-semibold text-ink transition-colors group-hover:text-brand">
          {yazi.baslik}
        </h3>
        {yazi.yayinTarihi && (
          <time dateTime={tarihIso(yazi.yayinTarihi)} className="mt-1 block font-mono text-[11px] text-[#5C6273]">
            {tarihUzun(yazi.yayinTarihi)}
          </time>
        )}
      </div>
      <Icon
        name="arrowRight"
        size={15}
        className="flex-none text-[#9AA3B5] transition-transform duration-200 group-hover:translate-x-[2px] group-hover:text-brand"
      />
    </Link>
  );
}

/** 72×48 küçük görsel: kapak varsa kapak, yoksa yazının renk + simgesi. */
function KucukKapak({ yazi }: { yazi: YaziOzet }) {
  if (yazi.kapak) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- /dosya ve eski WordPress adresleri; next/image yapılandırmasının dışında
      <img
        src={yazi.kapak}
        alt=""
        loading="lazy"
        decoding="async"
        className="h-12 w-[72px] flex-none rounded-[8px] object-cover"
      />
    );
  }
  const g = kapakGorunumu(yazi.kategori?.slug, { ton: yazi.kapakTon, simge: yazi.kapakSimge });
  return (
    <span
      aria-hidden="true"
      className="flex h-12 w-[72px] flex-none items-center justify-center rounded-[8px] text-white"
      style={{ background: KAPAK_TON_RENKLERI[g.ton] }}
    >
      <BlogSimge ad={g.simge} boyut={20} cizgi={1.8} />
    </span>
  );
}

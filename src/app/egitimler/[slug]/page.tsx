import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicHeader } from "@/components/site/PublicHeader";
import { PublicFooter } from "@/components/site/PublicFooter";
import { FaqAccordion } from "@/components/site/FaqAccordion";
import { SectionKicker } from "@/components/site/SectionKicker";
import { CurriculumAccordion } from "@/components/site/CurriculumAccordion";
import { HeroDegerler } from "@/components/site/HeroDegerler";
import { KalinMetin } from "@/components/site/KalinMetin";
import { ProgramGoruntulendi } from "@/components/site/ProgramGoruntulendi";
import { Icon } from "@/components/Icon";
import {
  getCourseBySlug,
  basligiIkiSatir,
  basligiParcala,
  egitimTanitimCumlesi,
  type Course,
} from "@/lib/courses";
import { getSiteIcerik } from "@/lib/site-icerik";
import { getReferanslar, getYorumlar } from "@/lib/icerik";
import { ReferansBulutu } from "@/components/site/ReferansBulutu";
import { EgitimYorumlari } from "@/components/site/EgitimYorumlari";
import { WHATSAPP_NUMARALAR, egitimWhatsappMesaji } from "@/lib/iletisim";
import { WhatsAppBaglantisi } from "@/components/site/WhatsAppBaglantisi";
import { sayfaMeta, egitimSemasi, kirintiSemasi, sssSemasi } from "@/lib/seo";
import { EgitimRehberleri } from "@/components/site/EgitimRehberleri";
import { egitiminKategorileri, rehberBasligi } from "@/lib/blog-egitim";
import { getKategorilerinSonYazilari } from "@/lib/yazilar";

// Gerekçe: src/app/page.tsx
export const revalidate = 3600;

/** Eğitmen adının baş harfleri; portre alanı olmadığı için avatar yerine geçiyor. */
function basHarfler(ad: string) {
  return ad
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toLocaleUpperCase("tr") ?? "")
    .join("");
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) return { title: "Eğitim bulunamadı", robots: { index: false, follow: true } };

  return sayfaMeta({
    // Panelden yazılmışsa o; yoksa eğitimin kendi başlığı.
    baslik: course.seoBaslik || course.baslik,
    /*
      Açıklama arama sonucunda tıklanma kararını veren metin. Panelden
      yazılmışsa o kullanılıyor; yazılmadıysa kartlardaki kısa özet yerine
      kapsamı anlatan hero metnine düşülüyor.

      Buradaki .slice(0, 300) KALDIRILDI: 300 karakter Google'ın gösterdiğinin
      iki katıydı, üstelik kesme kelimenin ortasından yapılıyordu. Kısaltmayı
      artık sayfaMeta yapıyor — kelime sınırında ve üç noktayla.
    */
    aciklama: course.seoAciklama || egitimTanitimCumlesi(course),
    yol: `/egitimler/${course.slug}`,
    // "Çok yakında" sayfası ince (başlık + kısa açıklama); site haritasında
    // da yok. İçerik gelene kadar dizine girmesin, bağlantılar izlensin.
    indeksleme: !course.cokYakinda,
  });
}

/**
 * Bu eğitimin WhatsApp hazır mesajı.
 *
 * Sayfa çizilirken belirleniyor: eğitim nesnesi zaten elimizde, ayrıca bir
 * veritabanı sorgusu gerekmiyor. Eskiden metin tıklama anında sunucudan
 * sorulyordu ve o sorgu, kişiyi WhatsApp'a göndermeden önceki tek beklemeydi.
 */
function hazirMesaj(course: Course): string {
  return course.whatsappMesaji || egitimWhatsappMesaji(course.baslik);
}

/**
 * Henüz açılmamış programın sayfası.
 *
 * Sayfanın işi tek bir şeyi net söylemek: program var, tarihi henüz yok.
 * Boş müfredat ve boş SSS bölümleri basılmıyor — dolu görünmeye çalışan
 * yarım bir sayfa, sade bir sayfadan kötü.
 *
 * Çıkış kapısı bırakılıyor: buraya gelen kişi ilgilenen kişidir, elinde
 * yalnızca "geri dön" varsa kaybediliyor. WhatsApp bağlantısı ölçümlü
 * (yer="egitim-cok-yakinda") ki hangi programın haber listesine talep geldiği
 * görülebilsin.
 */
function CokYakindaSayfasi({ course }: { course: Course }) {
  const parca = basligiParcala(course.baslik, course.baslikVurgu);

  return (
    <div className="bg-white">
      <PublicHeader />

      <section className="relative overflow-hidden bg-ink text-white">
        <div
          className="bg-grid-dark absolute inset-0"
          style={{
            maskImage: "radial-gradient(120% 90% at 25% 15%, #000 30%, transparent 78%)",
            WebkitMaskImage: "radial-gradient(120% 90% at 25% 15%, #000 30%, transparent 78%)",
          }}
        />
        <div className="absolute -top-45 -right-25 h-[600px] w-[600px] rounded-full bg-brand opacity-18 blur-[120px]" />

        <div className="relative mx-auto max-w-[820px] px-5 py-24 text-center sm:px-8 sm:py-30">
          <span className="inline-flex items-center gap-[7px] rounded-full border border-white/18 bg-white/[0.06] px-[14px] py-[7px] font-mono text-[10.5px] tracking-[0.16em] text-white/75 uppercase">
            <Icon name="calendar" size={13} />
            Çok yakında
          </span>

          <h1 className="mt-6 font-heading text-[34px] leading-[1.08] font-semibold tracking-[-0.03em] sm:text-[46px]">
            {parca.once}
            {parca.vurgu && <span className="text-[#7FA0FF]">{parca.vurgu}</span>}
            {parca.sonra}
          </h1>

          <p className="mx-auto mt-5 max-w-[560px] text-[16px] leading-[1.65] text-white/70">
            Bu eğitimin detayları çok yakında burada olacak. Programın içeriği, süresi ve
            başlangıç tarihi hazırlanıyor.
          </p>

          {/*
            Açıklama yalnızca GERÇEKTEN yazılmışsa basılıyor.

            Henüz açılmamış bir programın alanları çoğu zaman yer tutucuyla
            dolu oluyor; testte bu sayfa tek harflik bir açıklamayı ("d")
            olduğu gibi ekrana bastı. Boş kontrolü yetmiyor, çünkü yer tutucu
            boş değil — bir cümle uzunluğu şartı gerekiyor.
          */}
          {egitimTanitimCumlesi(course) && (
            <p className="mx-auto mt-4 max-w-[560px] text-[15px] leading-[1.65] text-white/55">
              {egitimTanitimCumlesi(course)}
            </p>
          )}

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <WhatsAppBaglantisi
              numara={WHATSAPP_NUMARALAR[0].numara}
              mesaj={hazirMesaj(course)}
              yer="egitim-cok-yakinda"
              className="inline-flex h-[52px] w-full max-w-[320px] items-center justify-center gap-[9px] rounded-full bg-brand px-7 text-[15.5px] font-semibold text-white shadow-[0_10px_26px_-8px_rgba(28,86,243,0.7)] transition hover:bg-white hover:text-ink sm:w-auto"
            >
              <Icon name="whatsapp" size={17} />
              Açılınca haber ver
            </WhatsAppBaglantisi>
            <Link
              href="/egitimler"
              className="inline-flex h-[52px] w-full max-w-[320px] items-center justify-center gap-[7px] rounded-full border border-white/20 px-7 text-[15.5px] font-semibold text-white transition hover:border-white sm:w-auto"
            >
              Açık eğitimleri gör
              <Icon name="arrowRight" size={16} />
            </Link>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}

export default async function CourseDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) notFound();

  /*
    "Çok yakında" programlar artık 404 DEĞİL.

    Eskiden bu sayfa notFound() veriyordu. Taşımada bunun bedeli görüldü:
    eski WordPress adreslerinden bazıları bu programlara yönlendiriliyor ve
    yönlendirme doğru çalışsa bile hedef 404 verince zincirin tamamı çöpe
    gidiyordu — Google için "yönlendirme beni ölü sayfaya attı" demek.

    Ayrıca 404, adresi bilen bir ziyaretçiye de yanlış bilgi veriyordu:
    program yok değil, henüz açılmamış. Sayfa artık 200 dönüyor ve bunu
    açıkça söylüyor.

    Tam sayfa yerine sade bir sürüm basılıyor: müfredat, SSS, fiyat gibi
    bölümler bu programlarda henüz boş ve yarım dolu bir sayfa, hiç
    olmayandan kötü görünüyor.
  */
  if (course.cokYakinda) {
    return <CokYakindaSayfasi course={course} />;
  }

  // Referans logoları site geneli TEK kaynaktan (getReferanslar): panelden
  // güncellenince ana sayfa, referanslar sayfası ve buradaki şerit birlikte
  // değişiyor.
  const [icerik, referanslar, tumYorumlar, rehberler] = await Promise.all([
    getSiteIcerik(),
    getReferanslar(),
    getYorumlar(),
    // Footer'ın üstündeki rehberler bölümü: eğitimle eşleşen kategorilerin
    // en yeni yazıları (lib/blog-egitim eşlemesinin tersi).
    getKategorilerinSonYazilari(egitiminKategorileri(course.slug), 6),
  ]);
  const rehberKategorisi = rehberler.kategoriler[0] ?? null;

  // Yorumlar da site geneli tek kaynaktan (/yorumlar sayfasıyla aynı liste;
  // yayında olmayanları RLS zaten eliyor). Bu eğitime bağlanmış yorumlar
  // başa alınıyor — ziyaretçinin ilk okuduğu, baktığı programla ilgili olsun.
  // Sıralama kararlı: her iki grup kendi içinde paneldeki sırayı koruyor.
  const yorumlar = [
    ...tumYorumlar.filter((y) => y.courseId === course.id),
    ...tumYorumlar.filter((y) => y.courseId !== course.id),
  ].map((y) => ({ id: y.id, metin: y.metin, isim: y.isim, rol: y.rol }));

  // Hero başlığı eğitimin tam adı; vurgulanan kısım renkli yazılıyor.
  const parca = basligiParcala(course.baslik, course.baslikVurgu);
  // Dar ekranda ilk kelime kendi satırında; gerekçesi lib/courses.ts içinde.
  const ikiSatir = basligiIkiSatir(course.baslik);

  // Panelden gelen serbest metin: boş satır paragraf ayırıcı. Yalnızca
  // boşluktan oluşan satırlar da ayırıcı sayılıyor, aksi halde panele
  // yapıştırılan metinde görünmez bir boşluk paragrafları birleştiriyor.
  // Duyuru hem site genelinde açık olmalı hem de bu eğitimde gizlenmemiş.
  const duyuruGoster = icerik.kayitDuyurusuAktif && !course.duyuruGizli;

  const tanitimParagraflari = course.tanitimMetni
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  // Yapısal veri: eğitimi "Course" olarak işaretliyor ve arama sonucunda
  // kırıntı yolunu veriyor. İçerik bizim ürettiğimiz nesne.
  const semalar = [
    egitimSemasi({
      slug: course.slug,
      baslik: course.baslik,
      aciklama: egitimTanitimCumlesi(course),
      sure: course.sure,
      kapak: course.kapak,
    }),
    kirintiSemasi([
      { ad: "Ana sayfa", yol: "/" },
      { ad: "Eğitimler", yol: "/egitimler" },
      { ad: course.baslik, yol: `/egitimler/${course.slug}` },
    ]),
    // Sayfada gösterilen soru-cevapların aynısı; işaretlenmemiş bir SSS
    // bölümü arama sonucunda da yapay zekâ cevaplarında da görünmüyor.
    ...(course.sss.length > 0 ? [sssSemasi(course.sss)] : []),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(semalar) }}
      />
      <ProgramGoruntulendi baslik={course.baslik} />
    <div className="bg-white">
      <PublicHeader />

      <section className="relative overflow-hidden bg-ink text-white">
        <div
          className="bg-grid-dark absolute inset-0"
          style={{
            maskImage: "radial-gradient(120% 90% at 25% 15%, #000 30%, transparent 78%)",
            WebkitMaskImage: "radial-gradient(120% 90% at 25% 15%, #000 30%, transparent 78%)",
          }}
        />
        <div className="absolute -top-45 -right-25 h-[600px] w-[600px] rounded-full bg-brand opacity-18 blur-[120px]" />
        <div className="relative mx-auto max-w-[1240px] px-5 sm:px-8 pt-9 pb-22">
          {/*
            Kırıntı yolu dar ekranda TIKLANAMIYOR.

            Bu sayfa bir dönüşüm sayfası: telefonda ekranın en üstünde duran
            "Eğitimler" bağlantısı, henüz hiçbir şey okumamış ziyaretçiye
            sunulan bir çıkış kapısıydı. Buradan gidilecek tek yer WhatsApp
            düğmesi olmalı.

            Gizlemek yerine METİN olarak kalıyor. Gizlemek düşük ama sıfır
            olmayan bir risk: Google mobil sürümü tarıyor ve sayfadaki
            BreadcrumbList yapısal verisinin görünen içerikle örtüşmesini
            bekliyor. Tıklanamayan bir satır o beklentiyi karşılıyor ama
            kimseyi götürmüyor — konum bildiriyor, gezinme sunmuyor.

            Tek satır ve taşarsa üç noktayla kesiliyor: sarmalanan hâli "Ana /
            sayfa" diye kelime ortasından kırılıyordu. Punto ve opaklık da
            düşük; bu satırın okunması değil, orada olması gerekiyor.

            Yapısal veri (kirintiSemasi) DEĞİŞMİYOR: arama sonucundaki kırıntı
            oradan geliyor ve üç basamağın tamamını taşımaya devam ediyor.
          */}
          <nav aria-label="Kırıntı yolu">
            {/* Ortalı: hero'nun geri kalanı dar ekranda ortalanıyor ve tek
                başına sola yaslı bir satır hizadan kaçmış gibi duruyor. */}
            <div className="truncate text-center font-mono text-[10px] tracking-[0.08em] text-white/30 lg:hidden">
              Ana sayfa / Eğitimler / {course.baslik}
            </div>

            <div className="hidden items-center gap-[10px] font-mono text-[11px] tracking-[0.08em] whitespace-nowrap text-white/45 lg:flex">
              <Link href="/" className="text-white/45 hover:text-white">
                Ana sayfa
              </Link>
              <span>/</span>
              <Link href="/egitimler" className="text-white/45 hover:text-white">
                Eğitimler
              </Link>
              <span>/</span>
              {/* Kırıntı yolu da eğitimin tam adını gösteriyor: vurgu alanı
                  yalnızca renklendirme içindi ve zamanla addan kopabiliyor. */}
              <span className="text-white/80">{course.baslik}</span>
            </div>
          </nav>
          <div className="mt-10 grid grid-cols-1 items-start gap-16 lg:grid-cols-[1.15fr_0.85fr]">
            {/*
              Dar ve orta ekranda ORTALI, geniş ekranda sola yaslı.

              Mobilde hero tek sütuna iniyor ve sağdaki kapak görseli zaten
              gizli; sola yaslı bir metin bloğu ekranın sağında geniş bir
              boşluk bırakıyordu. Aynı düzen eğitimler ve kurumsal
              sayfalarında da böyle — bu, sola yaslı kalan son hero'ydu.

              Geniş ekranda ortalamak YANLIŞ olurdu: orada metin iki sütunlu
              düzenin sol yarısında ve ortalanınca yanındaki görselle
              arasındaki hizayı kaybediyor.
            */}
            <div className="animate-rise flex flex-col items-center text-center lg:items-start lg:text-left">
              {/*
                Duyuru ve rozet TEK SATIRDA, aynı geometride.

                Alt alta dururken iki ayrı sistem gibi okunuyorlardı: biri
                köşeli beyaz dikdörtgen, diğeri yuvarlak altın hap, farklı
                yükseklikte, farklı puntoda. Göz bunu "iki farklı yerden
                gelmiş iki öğe" diye çözüyordu.

                Ortaklaştırılan şey BİÇİM: ikisi de aynı yükseklikte, tam
                yuvarlak kenarlı, aynı puntoda hap. Ayrışan şey ise ANLAM ve
                onu taşıyan tek değişken renk — mavi ailesi zamana bağlı
                haberi, altın ailesi kalıcı niteliği anlatıyor.

                Hareket de hiyerarşi taşıyor: duyurunun çerçevesi dönüyor
                (yeni bir bilgi, dikkat istiyor), rozet duruyor (her zaman
                doğru olan bir şey). İkisi birden hareket etseydi ikisi de
                fark edilmezdi.

                Dar ekranda alt alta iniyorlar; iki hap yan yana sığmıyor ve
                sıkıştırılmış hâlleri satır kırıyor.
              */}
              {/*
                Kayıt duyurusu EĞİTİM BAZINDA kapatılabiliyor
                (course.duyuruGizli). Duyuru site geneli bir ayar ve her
                eğitimin sayfasında basılıyordu; oysa "Eylül ayı kayıtları
                başladı" gibi bir haber her program için geçerli olmuyor.
                Rozet site geneli kalıyor: o kalıcı bir nitelik anlatıyor.
              */}
              {((duyuruGoster && icerik.kayitDuyurusu) || (icerik.rozetAktif && icerik.rozetMetni)) && (
                <div className="mb-7 flex flex-col items-center gap-[9px] sm:flex-row sm:flex-wrap sm:justify-center sm:gap-[10px] lg:justify-start">
                  {duyuruGoster && icerik.kayitDuyurusu && (
                    <div
                      className={
                        icerik.duyuruStili === "koyu"
                          ? "duyuru-koyu max-w-full"
                          : "duyuru-parlak max-w-full rounded-full px-[17px] py-[10px] sm:px-[20px] sm:py-[12px]"
                      }
                    >
                      <span
                        className={
                          icerik.duyuruStili === "koyu"
                            ? ""
                            : "text-[14px] leading-none font-semibold tracking-[-0.01em] sm:text-[15px]"
                        }
                      >
                        {icerik.kayitDuyurusu}
                      </span>
                    </div>
                  )}

                  {icerik.rozetAktif && icerik.rozetMetni && (
                    <div className="inline-flex items-center gap-[8px] rounded-full border border-[#E7D3A1]/30 bg-[#E7D3A1]/[0.07] py-[10px] pr-[17px] pl-[13px] text-[14px] leading-none font-semibold whitespace-nowrap text-[#E7D3A1] sm:gap-[9px] sm:py-[12px] sm:pr-[20px] sm:pl-[16px] sm:text-[15px]">
                      <Icon name="odul" size={17} className="sm:hidden" />
                      <Icon name="odul" size={18} className="hidden sm:block" />
                      {icerik.rozetMetni}
                    </div>
                  )}
                </div>
              )}
              {/*
                Vurgu artık mavi değil beyaz. Hero zemini neredeyse siyah ve
                marka mavisi orada okunurluğu düşürüyordu: başlığın ortasındaki
                iki kelime geri çekiliyor, göz onları arka planla karıştırıyordu.
                Vurgu görevini punto ve konum zaten yapıyor.
              */}
              {/*
                Dar ekranda satır kırılması SERBEST DEĞİL.

                Serbest bırakıldığında punto büyüdükçe "Birebir Meta Ads" /
                "Eğitimi" gibi son satırda tek kelime bırakan kırılmalar
                çıkıyordu; ortalanmış bir başlıkta o tek kelime düşmüş gibi
                duruyor. İlk kelime kendi satırına alınınca hem sorun bitiyor
                hem de bir ritim kuruluyor: üstte yöntem, altta konu.

                Sabit kırılma yalnızca dar ekranda; geniş ekranda başlık iki
                sütunlu düzenin sol yarısında ve orada kendi akışına
                bırakılması daha doğru.
              */}
              <h1 className="font-heading text-[42px] leading-[1.06] font-semibold tracking-[-0.038em] text-balance sm:text-[46px] sm:leading-[1.05] sm:tracking-[-0.04em] lg:text-[56px] lg:leading-[1.04]">
                {ikiSatir ? (
                  <>
                    {/*
                      Punto en uzun satıra göre: iki satır da tek satırda
                      kalsın, kendi içinde yeniden kırılmasın. 0.48em ≈ bu
                      yazı tipinde bir karakterin genişliği; 40px yan boşluk.
                    */}
                    <span
                      className="sm:hidden"
                      style={{
                        fontSize: `clamp(24px, calc((100vw - 40px) / ${(
                          Math.max(ikiSatir.ilk.length, ikiSatir.kalan.length) * 0.48
                        ).toFixed(2)}), 42px)`,
                      }}
                    >
                      {ikiSatir.ilk}
                      <br />
                      {ikiSatir.kalan}
                    </span>
                    <span className="hidden sm:inline">
                      {parca.once}
                      {parca.vurgu}
                      {parca.sonra}
                    </span>
                  </>
                ) : (
                  <>
                    {parca.once}
                    {parca.vurgu}
                    {parca.sonra}
                  </>
                )}
              </h1>
              {/*
                19px hero başlığının hemen altında fazla iriydi: başlıkla
                yarışıyor, ikisi arasındaki hiyerarşi kayboluyordu. 16.5/17.5
                okunurluğu bozmadan başlığa alan bırakıyor.

                `**...**` ile işaretlenen yerler kalın basılıyor; metin panelden
                giriliyor ve satış cümlesinin bir yerini öne çıkarabilmek
                gerekiyor.
              */}
              {/*
                text-pretty: ortalanmış bir paragrafta son satırda tek kelime
                kalması en çok göze batan şey. Genişlik de daraltıldı — dar
                ekranda tam genişliğe yayılan ortalı metin, her satırı farklı
                uzunlukta bitirip tırtıklı bir blok üretiyordu.
              */}
              {/*
                Metin yoksa <p> HİÇ BASILMIYOR. Eskiden boş bir paragraf
                çiziliyordu: hero'nun altında sebepsiz bir boşluk kalıyor ve
                "yazı gelmedi mi" izlenimi veriyordu.
              */}
              {egitimTanitimCumlesi(course) && (
                <p className="mt-5 max-w-[400px] text-[14.5px] leading-[1.6] text-pretty text-white/60 sm:max-w-[560px] sm:text-[17.5px] sm:leading-[1.62] sm:text-white/65">
                  <KalinMetin metin={egitimTanitimCumlesi(course)} />
                </p>
              )}
              <HeroDegerler degerler={course.haplar} mesaj={hazirMesaj(course)} />
            </div>
            {/*
              Kapak görseli dar ekranda GİZLİ.

              Mobilde tek sütuna düşüp başlıkla eylem arasına giriyor, ekranın
              tamamına yakınını kaplıyor ve okuyucuyu asıl mesajdan uzaklaştırıyordu.
              Geniş ekranda yanda durduğu için aynı sorun yok.
            */}
            <div
              className={`relative hidden aspect-[4/3] items-end overflow-hidden rounded-2xl p-5 lg:flex ${
                course.kapak ? "bg-cover bg-center" : "placeholder-block-dark"
              }`}
              style={course.kapak ? { backgroundImage: `url(${course.kapak})` } : undefined}
            >
              {!course.kapak && (
                <span className="rounded-[7px] bg-ink/72 px-[11px] py-[7px] font-mono text-[11px] tracking-[0.08em] text-white/60">
                  program kapak görseli 4:3
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/*
        Kayan referans logoları — hero'nun hemen altında, TAM GENİŞLİK (ana
        sayfadakiyle aynı görünüm). Önceden sayfanın en sonundaydı, okuyucu
        oraya inmeden görmüyordu; güven işareti ilk ekranın hemen ardında daha
        işe yarıyor. İki sütunlu ızgaranın (müfredat + yapışkan kayıt kutusu)
        dışında: sütun içinde sıkışık görünüyordu.

        Veri getReferanslar() ile site geneli TEK kaynaktan: panelden
        güncellenince ana sayfa, referanslar sayfası ve buradaki şerit birlikte
        değişiyor. Liste boşsa ReferansBulutu null döndüğü için hiç basılmıyor.
      */}
      <ReferansBulutu referanslar={referanslar} />

      <div className="mx-auto grid max-w-[1240px] grid-cols-1 gap-16 px-5 sm:px-8 lg:grid-cols-[1fr_380px]">
        <main className="min-w-0 py-20 pb-24">
          {/*
            Hero'nun hemen altında serbest tanıtım metni.

            Önceden burada doğrudan kazanım maddeleri başlıyordu: sayfa,
            eğitimin ne olduğunu bir cümleyle bile anlatmadan madde listesine
            geçiyordu. Metin panelden giriliyor, boşsa bölüm hiç basılmıyor.
          */}
          {tanitimParagraflari.length > 0 && (
            <section className="mb-22 max-w-[720px]">
              {tanitimParagraflari.map((p, i) => (
                <p
                  key={i}
                  className="mt-[18px] text-[16.5px] leading-[1.75] text-[#3A3F4F] first:mt-0 sm:text-[17px]"
                >
                  <KalinMetin metin={p} kalinSinif="text-ink" />
                </p>
              ))}
            </section>
          )}

          <section id="mufredat">
            <CurriculumAccordion modules={course.modules} />
          </section>



          {/*
            Eğitmen bölümü YALNIZCA dar ekranda.

            Geniş ekranda aynı bilgi sağdaki yapışkan kutuda duruyor; ikisi
            birden açıkken sayfa aynı kişiyi iki kez tanıtıyordu. Mobilde yan
            sütun olmadığı için bölüm burada kalmak zorunda.
          */}
          <section id="egitmen" className="mt-22 lg:hidden">
            <div className="grid grid-cols-1 overflow-hidden rounded-[18px] border border-ink/11 md:grid-cols-[260px_1fr]">
              {icerik.egitmenGorsel ? (
                /*
                  Eğitmen portresi 1:1 (kare) — detay sayfasında eğitmen görseli
                  her yerde kare basılıyor (aşağıdaki yan kutuyla aynı oran).

                  Kare, `bg-cover` ile kırpma demek: yatay bir fotoğrafın yanları,
                  dikey bir fotoğrafın altı kırpılır. `bg-center` ile ortadan
                  kırpılıyor; yüz üste yakınsa kadraj dışında kalmaması için
                  gerekirse konum bg-top'a çekilebilir.

                  next/image değil: kaynak Supabase CDN'i, yapılandırma yükü
                  kazancından fazla.
                */
                <div
                  className="aspect-square bg-cover bg-center"
                  style={{ backgroundImage: `url(${icerik.egitmenGorsel})` }}
                  role="img"
                  aria-label={`${icerik.egitmenAd} portresi`}
                />
              ) : (
                <div className="placeholder-block flex aspect-square items-end p-4">
                  <span className="rounded-[5px] bg-white/90 px-2 py-[5px] font-mono text-[10px] text-[#656B7A]">
                    eğitmen portresi
                  </span>
                </div>
              )}
              <div className="p-6 sm:p-9">
                <div className="font-mono text-[10.5px] tracking-[0.16em] text-brand uppercase">Eğitmen</div>
                <h2 className="mt-[14px] font-heading text-[24px] leading-[1.12] font-semibold tracking-[-0.03em] sm:text-[30px]">
                  {icerik.egitmenAd}
                </h2>
                {icerik.egitmenUnvan && <div className="mt-2 text-[15px] text-[#5C6273]">{icerik.egitmenUnvan}</div>}
                {icerik.egitmenBiyografi && (
                  <p className="mt-5 max-w-[560px] text-[15.5px] leading-[1.68] whitespace-pre-line text-[#3A3F4F]">
                    <KalinMetin metin={icerik.egitmenBiyografi} kalinSinif="text-ink" />
                  </p>
                )}
                <Link href="/hakkimizda" className="group/hk mt-7 inline-flex items-center gap-[6px] text-[14.5px] font-semibold">
                  Hakkımızda sayfası
                  <Icon name="arrowRight" size={15} className="transition-transform duration-200 group-hover/hk:translate-x-[3px]" />
                </Link>
              </div>
            </div>
          </section>

          {/*
            Katılımcı yorumları eğitmen bölümünün HEMEN ARDINDA.

            Dar ekranda sıra müfredat → eğitmen → yorumlar; geniş ekranda
            eğitmen bölümü gizli olduğu için doğrudan müfredatın ardına
            düşüyor. Tek yerleşim iki düzeni de karşılıyor, iki kopya
            gerekmiyor. Ziyaretçi programı ve eğitmeni okuduktan hemen sonra,
            kazanımlara geçmeden, başkalarının deneyimini görüyor.
          */}
          <EgitimYorumlari yorumlar={yorumlar} />

          {/*
            Kazanımlar ve uygunluk TEK BİR BÖLÜMDE.

            İkisi ayrı ayrı dururken sayfada iki farklı dil vardı: biri açık
            bir ızgara, diğeri çerçeveli bir açılır kutu — üstelik ikisi de
            aynı soruyu, "bu program bana ne veriyor ve bana mı?", yanıtlıyor.
            Aynı çerçeve içinde iki satır olduklarında ilişkili oldukları
            görülüyor ve bölüm, müfredat akordiyonuyla aynı ritmi tutuyor.

            İkisi de açılır: `<details>` JavaScript'siz çalışıyor, tarayıcının
            kendi erişilebilirlik davranışını getiriyor ve bunun için istemci
            bileşeni yazmak gerekmiyor. Kazanımlar açık başlıyor — satın alma
            kararını taşıyan liste o; uygunluk listesi ikinci soru olduğu için
            kapalı duruyor.

            Bölüm eğitmen tanıtımından SONRA: vaadi, onu kimin verdiği
            bilinmeden okumak zayıf kalıyordu.
          */}
          <section id="kazanimlar" className="mt-22">
            <SectionKicker>Kazanımlar</SectionKicker>
            <h2 className="mt-[18px] mb-7 font-heading text-[28px] leading-[1.1] font-semibold tracking-[-0.03em] sm:text-[34px]">
              Bu program size ne katıyor?
            </h2>

            <div className="overflow-hidden rounded-2xl border border-ink/11">
              <details className="group border-b border-ink/9 bg-white last:border-b-0" open>
                <summary className="flex cursor-pointer list-none items-center gap-4 px-4 py-[18px] transition hover:bg-[#F5F8FF] sm:gap-[18px] sm:px-6 sm:py-[22px] [&::-webkit-details-marker]:hidden">
                  <h3 className="min-w-0 flex-1 font-heading text-[19px] leading-[1.2] font-semibold tracking-[-0.025em] sm:text-[23px]">
                    Hedeflenen Kazanımlar
                  </h3>
                  <span className="flex h-7 w-7 flex-none items-center justify-center rounded-[8px] bg-[#F2F4FA] text-brand">
                    <Icon
                      name="chevronDown"
                      size={15}
                      className="transition-transform duration-200 group-open:rotate-180"
                    />
                  </span>
                </summary>
                <div className="grid grid-cols-1 gap-x-7 gap-y-[14px] px-4 pb-5 sm:grid-cols-2 sm:px-6 sm:pb-[26px]">
                  {course.kazanimlar.map((k) => (
                    <div key={k} className="flex items-start gap-3 text-[15.5px] leading-[1.55] text-[#2B303D]">
                      <span className="mt-[2px] flex h-[18px] w-[18px] flex-none items-center justify-center rounded-[6px] bg-brand/12 text-[10px] font-bold text-brand">
                        ✓
                      </span>
                      <span>{k}</span>
                    </div>
                  ))}
                </div>
              </details>

              {/*
                "Bu program değil" sütunu kaldırıldı: satın alma kararının
                hemen öncesinde neden UYGUN OLMADIĞINI sayan bir liste vardı.
              */}
              <details id="kimler" className="group border-b border-ink/9 bg-white last:border-b-0">
                <summary className="flex cursor-pointer list-none items-center gap-4 px-4 py-[18px] transition hover:bg-[#F5F8FF] sm:gap-[18px] sm:px-6 sm:py-[22px] [&::-webkit-details-marker]:hidden">
                  <h3 className="min-w-0 flex-1 font-heading text-[19px] leading-[1.2] font-semibold tracking-[-0.025em] sm:text-[23px]">
                    Eğitime kimler katılmalı?
                  </h3>
                  <span className="flex h-7 w-7 flex-none items-center justify-center rounded-[8px] bg-[#F2F4FA] text-brand">
                    <Icon
                      name="chevronDown"
                      size={15}
                      className="transition-transform duration-200 group-open:rotate-180"
                    />
                  </span>
                </summary>
                <div className="flex flex-col gap-[13px] px-4 pb-5 sm:px-6 sm:pb-[26px]">
                  {course.uygun.map((u) => (
                    <div key={u} className="flex items-start gap-[11px] text-[15.5px] leading-[1.6] text-[#2B303D]">
                      <span className="mt-[3px] flex h-[17px] w-[17px] flex-none items-center justify-center rounded-[6px] bg-brand text-[10px] font-bold text-white">
                        ✓
                      </span>
                      <span>{u}</span>
                    </div>
                  ))}
                </div>
              </details>
            </div>
          </section>


          {/* Soru girilmediyse bölüm hiç basılmıyor: boş bir "Bu program
              hakkında" başlığı sayfada eksik iş gibi duruyordu. */}
          {course.sss.length > 0 && (
            <section id="sss" className="mt-22">
              <SectionKicker>SSS</SectionKicker>
              <h2 className="mt-[18px] mb-7 font-heading text-[28px] leading-[1.1] font-semibold tracking-[-0.03em] sm:text-[34px]">
                Bu program hakkında
              </h2>
              <FaqAccordion items={course.sss} />
            </section>
          )}
        </main>

        {/*
          Kayıt kutusu dar ekranda GİZLİ.

          Mobilde yan sütun diye bir şey yok: kutu tek sütuna düşüp SSS'nin
          altına, sayfanın en dibine iniyordu — yani kimsenin görmediği bir
          yere. Hero'daki "Eğitim Planı Oluştur" düğmesi mobildeki eylemi
          zaten karşılıyor.

          YAPIŞKAN DEĞİL, bilerek. `sticky` yalnızca içerik ekrandan kısaysa
          çalışıyor: sütun ekran boyunu aştığı anda tarayıcı üstünü sabitliyor
          ve alt kısım — burada eğitmen kutusunun tamamı — ancak sayfanın en
          dibine inildiğinde görünüyordu. Sütun normal akışta kaydığında
          eğitmen bilgisi metnin ortasında, okunduğu yerde çıkıyor.
        */}
        <aside id="katil" className="hidden pt-20 lg:block">
          <div className="overflow-hidden rounded-[18px] border border-ink/11 bg-white shadow-[0_26px_60px_rgba(10,13,24,0.1)]">
            <div className="bg-ink px-6 pt-[26px] pb-6 text-white">
              <div className="font-mono text-[10.5px] tracking-[0.14em] text-white/50 uppercase">Kişiye özel program</div>
              {/*
                Başlık artık eğitimin kendi adı. Önceki "Kapsam ve süre size
                göre kurulur" bir slogandı ve altındaki fiyat açıklamasıyla
                birlikte kutuyu bir fiyat kutusu gibi gösteriyordu; oysa kutu
                programın ne içerdiğini anlatıyor.
              */}
              <div className="mt-3 font-heading text-[26px] leading-[1.15] font-semibold tracking-[-0.025em]">
                {course.baslik}
              </div>
              {/*
                Kontenjan koyu başlığın içinde: kapsam listesinin bir satırı
                olsaydı "dahil olan haklar" arasında sayılırdı, oysa bu bir
                sınır — ve aciliyeti taşıyan bilgi o.
              */}
              {course.kontenjan && (
                <div className="mt-[18px] inline-flex items-center gap-[9px] rounded-full border border-white/15 bg-white/[0.07] py-[7px] pr-[15px] pl-[9px] text-[13.5px] font-semibold text-white/85">
                  <span className="flex h-[22px] w-[22px] flex-none items-center justify-center rounded-full bg-brand/35 text-[#BDD0FF]">
                    <Icon name="users" size={13} />
                  </span>
                  {course.kontenjan}
                </div>
              )}
            </div>
            <div className="px-6 pt-6 pb-[26px]">
              {/*
                Künye bilgileri (süre, format, yer, ödeme) değil, programa dahil
                olan haklar: kutu programı TARİF etmiyor, ne alındığını
                söylüyor. Liste eğitim özelinde panelden yazılıyor; boş
                bırakılırsa akademinin ortak listesi basılıyor.
              */}
              <div className="flex flex-col gap-[13px]">
                {course.kapsam.map((k) => (
                  <div key={k.ad} className="flex items-center gap-[11px] text-[14.5px] leading-[1.35]">
                    <span className="flex h-[30px] w-[30px] flex-none items-center justify-center rounded-[9px] bg-brand/10 text-brand">
                      <Icon name={k.ikon} size={15} />
                    </span>
                    <span className="font-medium text-ink">{k.ad}</span>
                  </div>
                ))}
              </div>

              {/*
                Ana eylem hero'daki düğmenin aynısı: sayfayı aşağı okuyan kişi
                yukarı dönmek zorunda kalmasın. Ölçülen uçtan gidiyor, kaynak
                farklı ki hangi düğmenin çalıştığı ayrışsın.
              */}
              {/* Doğrudan wa.me; gerekçesi WhatsAppBaglantisi'nde. */}
              <WhatsAppBaglantisi
                numara={WHATSAPP_NUMARALAR[0].numara}
                mesaj={hazirMesaj(course)}
                yer="egitim-yan-kutu"
                className="mt-6 flex h-13 items-center justify-center gap-[9px] rounded-[11px] bg-brand text-[15.5px] font-semibold text-white shadow-[0_12px_28px_rgba(28,86,243,0.32)] transition hover:bg-ink"
              >
                <Icon name="whatsapp" size={17} />
                Eğitim Planı Oluştur
              </WhatsAppBaglantisi>

              {/*
                İkincil talepler artık düğme değil bağlantı — mobildeki
                mantığın aynısı. Üç tam genişlikte düğme üst üste dizilince
                hepsi eşit ağırlıkta görünüyor ve asıl istenen tıklamayı
                zayıflatıyordu.

                İkisi de forma gidiyor, WhatsApp'a değil: planlama gerektiren,
                yazılı bilgi istenen taleplerdir (tarih, yer, kişi sayısı).
                Konu formda hazır seçili geliyor.
              */}
              <div className="mt-[18px] flex flex-col gap-[11px] border-t border-ink/9 pt-[18px]">
                <Link
                  href="/iletisim?konu=yuz-yuze"
                  className="group/yuz flex items-center gap-[8px] text-[14px] font-medium text-[#5C6273] transition-colors hover:text-ink"
                >
                  <Icon name="pin" size={15} />
                  Yüz yüze eğitim talebi oluştur
                  <Icon name="arrowRight" size={15} className="transition-transform duration-200 group-hover/yuz:translate-x-[3px]" />
                </Link>
                <Link
                  href="/iletisim?konu=kurumsal"
                  className="group/kurum flex items-center gap-[8px] text-[14px] font-medium text-[#5C6273] transition-colors hover:text-ink"
                >
                  <Icon name="users" size={15} />
                  Grup eğitimi &amp; kurumsal talep oluştur
                  <Icon name="arrowRight" size={15} className="transition-transform duration-200 group-hover/kurum:translate-x-[3px]" />
                </Link>
              </div>
            </div>
          </div>

          {/*
            "Emin değil misiniz?" kutusunun yerinde artık eğitmen kimliği var.
            O kutu üçüncü bir eylem öneriyordu; üst üste dört düğme, hiçbirini
            seçtirmiyor. Kararı zorlaştıran şey seçenek sayısıydı — eksik olan
            şey ise eğitimi kimin verdiğiydi.
          */}
          {/*
            Eğitmen kutusu: geniş ekranda eğitmeni tanıtan TEK yer. Aşağıdaki
            #egitmen bölümü bu genişlikte gizli — aynı kişiyi iki kez tanıtmak
            yerine bilgi, satın alma kararının verildiği yere taşındı.
          */}
          <div className="mt-4 overflow-hidden rounded-[14px] border border-ink/11">
            {icerik.egitmenGorsel ? (
              <div
                className="aspect-square bg-cover bg-center"
                style={{ backgroundImage: `url(${icerik.egitmenGorsel})` }}
              />
            ) : (
              // Portre yüklenmediyse yer tutucu değil baş harfler: boş bir
              // kutu eksik iş gibi duruyor, harfler bilinçli bir tasarım.
              <div className="flex aspect-square items-center justify-center bg-ink">
                <span className="font-heading text-[38px] font-semibold tracking-[-0.02em] text-white/85">
                  {basHarfler(icerik.egitmenAd)}
                </span>
              </div>
            )}
            <div className="p-5">
              <div className="font-mono text-[10px] tracking-[0.14em] text-brand uppercase">Eğitmen</div>
              <div className="mt-[10px] font-heading text-[19px] leading-[1.15] font-semibold tracking-[-0.025em]">
                {icerik.egitmenAd}
              </div>
              {icerik.egitmenUnvan && (
                <div className="mt-[5px] text-[13px] leading-[1.45] text-[#5C6273]">{icerik.egitmenUnvan}</div>
              )}
              {/*
                Biyografi TAM basılıyor. Önce beş satırla kırpılmıştı: sütun
                yapışkanken uzun bir metin kutuyu ekrandan taşırıyordu. Sütun
                artık yapışkan değil, dolayısıyla kırpmanın da gerekçesi kalmadı
                — yarıda kesilen bir tanıtım, tanıtmıyor.
              */}
              {icerik.egitmenBiyografi && (
                <p className="mt-3 text-[13.5px] leading-[1.65] whitespace-pre-line text-[#3A3F4F]">
                  <KalinMetin metin={icerik.egitmenBiyografi} kalinSinif="text-ink" />
                </p>
              )}
              {/* "5 yıl / 400+ / Ankara" satırları kaldırıldı: aynı bilgi
                  biyografinin içinde kendi cümlesiyle zaten geçiyor. */}
              <Link
                href="/hakkimizda"
                className="group/eh mt-4 inline-flex items-center gap-[6px] text-[13.5px] font-semibold text-brand hover:text-ink"
              >
                Eğitmen hakkında
                <Icon name="arrowRight" size={14} className="transition-transform duration-200 group-hover/eh:translate-x-[3px]" />
              </Link>
            </div>
          </div>
        </aside>
      </div>

      <EgitimRehberleri
        egitimSlug={course.slug}
        baslik={rehberKategorisi ? rehberBasligi(rehberKategorisi.slug, rehberKategorisi.ad) : "Konuyla ilgili yazılar"}
        yazilar={rehberler.yazilar}
        tumu={rehberKategorisi}
      />

      <PublicFooter />
    </div>
    </>
  );
}

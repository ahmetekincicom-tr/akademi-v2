import type { NextConfig } from "next";
import { YONLENDIRMELER } from "./src/lib/tasima";
import { ACIK_KOVALAR } from "./src/lib/depo";

/**
 * Güvenlik başlıkları.
 *
 * Tam bir CSP bilerek yok: ölçümleme (GTM/GA) satır içi script yüklüyor ve
 * nonce altyapısı kurmadan yazılacak bir CSP ya ölçümlemeyi kırar ya da
 * 'unsafe-inline' ile kendini geçersiz kılar. Buradakiler o tartışmaya
 * girmeden gerçek saldırıları kapatan, yan etkisi olmayan başlıklar.
 */
const GUVENLIK_BASLIKLARI = [
  // Tıklama hırsızlığı: panel görünmez bir iframe'e alınıp kullanıcıya
  // farkında olmadan tıklatılamasın. Uygulama siteyi iframe'e değil doğrudan
  // WKWebView'a yüklüyor, dolayısıyla bundan etkilenmiyor.
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Frame-Options", value: "DENY" },
  // Tarayıcı içerik türünü tahmin etmesin: yüklenen bir dosyanın script
  // olarak çalıştırılmasının önündeki en ucuz engel.
  { key: "X-Content-Type-Options", value: "nosniff" },
  /*
    HTTPS zorunlu — yönlendirmeyle değil, tarayıcının hafızasıyla.

    Vercel zaten HTTP'yi HTTPS'e çeviriyor ama o çevirme İLK isteğin şifresiz
    gitmesi demek: açık bir kablosuz ağda o tek istek yakalanıp sahte bir
    sayfaya çevrilebiliyor. Bu başlıktan sonra tarayıcı bu alan adına bir daha
    hiç HTTP denemiyor.

    Bir yıl (31536000) ve alt alan adları dahil. `preload` BİLEREK yok:
    listeye girmek kolay, çıkmak aylar sürüyor ve bir alt alan adının
    HTTPS'siz kaldığı gün geri dönüşü olmuyor.
  */
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  // Dış sitelere adresin tamamı gitmesin; şifre sıfırlama gibi belirteç
  // taşıyan adreslerde önemli.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Sayfanın hiç kullanmadığı donanım izinleri baştan kapalı.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

/**
 * WordPress'in hâlâ sunduğu içerik için kaynak adres.
 *
 * Blog yazıları, kategori arşivleri ve yeni projede karşılığı olmayan eski
 * sayfalar WordPress'te kalmaya devam ediyor. Bu değişken tanımlı değilse
 * fallback rewrite hiç kurulmuyor — yani ortam yanlış yapılandırıldığında
 * sessizce bozuk bir proxy kurmak yerine uygulama eskisi gibi davranıyor.
 *
 * Örnek: https://wp.ahmetekinciakademi.com
 */
const WORDPRESS_KAYNAK = process.env.WORDPRESS_KAYNAK?.replace(/\/$/, "");

/**
 * Supabase'in herkese açık nesne kökü; /dosya rewrite'ı buraya gidiyor.
 * Tanımlı değilse rewrite kurulmuyor ve istek route handler'a düşüyor.
 */
const DEPO_KOKU = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? `${process.env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/$/, "")}/storage/v1/object/public`
  : null;

/*
  /dosya → Supabase, FONKSİYON ÇALIŞTIRMADAN.

  Önceden her görsel isteği bir sunucu fonksiyonu açıp dosyayı Supabase'ten
  çekiyor ve akıtıyordu. Ölçüldü: sitenin en çok işlemci harcayan ucu buydu
  (bir haftada ~4.100 çağrı, fonksiyon işlemci süresinin ~%17'si). Dosyanın
  kendisine dokunan hiçbir iş yok; iş yalnızca adresi gizlemek.

  Dış rewrite aynı işi Vercel'in kenar sunucusunda yapıyor: tarayıcı yine
  bizim adresimizi görüyor, Supabase adresi yine istemciye ulaşmıyor, ama
  arada fonksiyon yok. Yanıt da CDN'de önbelleğe alınıyor (headers() içindeki
  x-vercel-enable-rewrite-caching ve CDN-Cache-Control).

  Kova başına ayrı kural: beyaz liste burada da geçerli. "/dosya/:kova/..."
  diye tek kural yazılsaydı adrese özel bir kovanın adını yazan, onu bu
  uçtan okumaya çalışabilirdi (Supabase özel kovayı public uçtan zaten
  vermiyor, ama ikinci bir kilit bedava).

  Listede olmayan kova route handler'a düşüyor ve orada 404 alıyor.
*/
const DOSYA_KURALLARI = DEPO_KOKU
  ? ACIK_KOVALAR.map((kova) => ({
      source: `/dosya/${kova}/:yol+`,
      destination: `${DEPO_KOKU}/${kova}/:yol+`,
    }))
  : [];


const nextConfig: NextConfig = {
  /*
    Adreslerin sonunda eğik çizgi.

    WordPress bütün adresleri "/hakkimizda/" biçiminde üretiyordu ve
    indekslenmiş 56 adresin tamamı böyle. Next'in varsayılanı ise sondaki
    çizgiyi atıp yönlendirme yapmak; o durumda Google'ın bildiği HER adres
    fazladan bir sıçrama yerdi. Açık bırakınca eski yapıyla birebir eşleşiyor.
  */
  trailingSlash: true,

  /*
    Yüklenen görseller Supabase Storage'ta duruyor ve next/image yabancı bir
    konaktan görsel işlemeyi izin verilmedikçe reddediyor. Bu izin olmadığı
    için bütün yüklü görseller düz <img> ile basılıyordu: boyutlandırma ve
    modern format dönüşümü devre dışıydı — telefonda 1200 piksellik bir kapak,
    300 piksellik kutuya olduğu gibi iniyordu.

    Konak adı NEXT_PUBLIC_SUPABASE_URL'den türetiliyor: elle yazılsaydı proje
    taşındığında sessizce bozulur, bütün görseller kaybolurdu.

    SVG bilerek açılmıyor (dangerouslyAllowSVG yok). SVG script taşıyabiliyor
    ve logolarımız SVG; onlar <img> ile basılmaya devam ediyor — vektör
    oldukları için zaten boyutlandırmadan bir şey kazanmıyorlar.
  */
  images: {
    remotePatterns: [
      ...(() => {
        const kok = process.env.NEXT_PUBLIC_SUPABASE_URL;
        if (!kok) return [];
        try {
          return [
            {
              protocol: "https" as const,
              hostname: new URL(kok).hostname,
              pathname: "/storage/v1/object/public/**",
            },
          ];
        } catch {
          return [];
        }
      })(),
      /*
        Sitenin kendi statik görselleri (public/egitim-gorsel, public/blog-gorsel),
        kayıtta TAM adresle tutulduğunda. Kapak alanı depo yolu ya da tam adres
        alıyor (lib/depo → depoUrl); tam adres verilen bir eğitim kapağı üye
        panelindeki next/image'a geldiğinde bu izin olmadan "yapılandırılmamış
        konak" hatasıyla paneli düşürürdü. Yalnızca bu iki klasör.
      */
      ...["ahmetekinciakademi.com", "panel.ahmetekinciakademi.com"].flatMap((hostname) =>
        ["/egitim-gorsel/**", "/blog-gorsel/**"].map((pathname) => ({
          protocol: "https" as const,
          hostname,
          pathname,
        })),
      ),
    ],
  },

  /*
    Eski WordPress adreslerinden yenilerine kalıcı yönlendirme.

    Liste ve gerekçesi src/lib/tasima.ts'te; orada testlerle korunuyor
    (zincir yok, çift kaynak yok, hedefler gerçek sayfalar).

    permanent: true → 308. Next 301 yerine 308 üretiyor; ikisi de "kalıcı" ve
    Google ikisini de aynı şekilde değerlendiriyor, farkı 308'in istek yöntemini
    koruması.

    HEDEFE EĞİK ÇİZGİ EKLENİYOR — zincir olmasın diye. trailingSlash açık
    olduğu için sitenin gerçek adresi "/egitimler/meta-ads-egitimi/". Hedefi
    çizgisiz yazınca Next önce buraya, sonra çizgili biçime yönlendiriyordu:
    eski adres → çizgisiz → çizgili, yani iki sıçrama. Ölçüldü ve düzeltildi;
    şimdi tek sıçrama.
  */
  async redirects() {
    return [
      ...YONLENDIRMELER.map(({ eski, yeni }) => ({
        source: eski,
        destination: yeni.endsWith("/") ? yeni : `${yeni}/`,
        permanent: true,
      })),
      /*
        Eski WordPress RSS akışı → yeni RSS. Gerçek bir karşılığı var
        (/blog/rss.xml), o yüzden 301. Hedef bir route handler; sondaki eğik
        çizgi EKLENMİYOR (dosya benzeri uç, çizgi eklenirse gereksiz sıçrama).
      */
      { source: "/feed", destination: "/blog/rss.xml", permanent: true },
    ];
  },

  /*
    WordPress'ten SADECE dosya ve altyapı kaldı — sayfalar taşındı (Faz 3).

    Blog yazıları (22) ve kategori arşivleri (4) artık kökte, bu uygulamada
    sunuluyor (app/(blog-posts)/[slug]). Karşılığı olmayan eski sayfalar 301
    (src/lib/tasima.ts) ya da 410 Gone (src/proxy.ts) dönüyor.

    Bu yüzden GENEL sayfa fallback'i KALDIRILDI: "bilmediğim her şey
    WordPress'in" kuralı artık yanlış — bilinmeyen bir yol WordPress'e
    sızdırılmak yerine bu uygulamada 404 dönmeli (yoksa taşınan içeriğin ikizi
    WordPress'ten servis edilir ve 404'ler maskelenir).

    Geriye kalan fallback yalnızca WordPress altyapısı:

      /wp-content/uploads/...png  → WordPress (görseller; taşınan yazılar bu
                                    adresleri MUTLAK olarak referanslıyor)
      /wp-admin, /wp-json, ...    → WordPress (yönetim ve REST; henüz WP'de)
      /...herhangi.uzanti         → WordPress (stil, script, robots dosyaları)

    Görsellerin bir gün nesne depolamaya/CDN'e taşınması planlı (yollar
    korunacak); o güne kadar bu fallback geçici köprü.
  */
  async rewrites() {
    if (!WORDPRESS_KAYNAK) return { beforeFiles: DOSYA_KURALLARI, afterFiles: [], fallback: [] };
    return {
      /*
        Elementor / UiCore tema düzenleyicisinin ÖNİZLEMESİ.

        Footer gibi tema parçaları hâlâ WordPress'te ve Elementor ile
        düzenleniyor. Düzenleyici, üzerinde çalıştığı parçayı bir iframe
        içinde önizliyor ve o iframe'in adresi çoğu zaman sitenin ana
        sayfası oluyor — yani artık BU UYGULAMANIN sunduğu bir adres.

        İki sorun birden çıkıyordu: uygulama sayfaları X-Frame-Options: DENY
        taşıdığı için tarayıcı çerçeveyi engelliyor (düzenleyici sonsuza
        kadar yükleniyor), engel kalksa bile çerçevede WordPress'in değil
        yeni sitenin sayfası görünürdü.

        "elementor-preview" parametresi taşıyan istek düzenleyicinin kendi
        önizlemesidir; olduğu gibi WordPress'e gidiyor. WordPress'e giden
        cevaplara Next kendi başlıklarını eklemediği için çerçeve engeli de
        kendiliğinden kalkıyor.

        Kapsam bilerek dar: yalnızca bu tek parametre. Normal ziyaretçi
        adreslerinde böyle bir parametre bulunmuyor, arama motorları da
        eklemiyor.
      */
      // /dosya kuralları WordPress tanımlı olsun olmasın kuruluyor.
      beforeFiles: [...DOSYA_KURALLARI, ...(WORDPRESS_KAYNAK
        ? [
            /*
              Kök ve alt sayfalar ayrı: tek kuralla yazınca kökte "//" ya da
              alt sayfada çizgisiz adres oluşuyordu. Çizgisiz adres WordPress'te
              kanonik yönlendirme tetikliyor ve önizleme çerçevesi kırılıyor.
            */
            {
              source: "/",
              has: [{ type: "query" as const, key: "elementor-preview" }],
              destination: `${WORDPRESS_KAYNAK}/`,
            },
            {
              source: "/:yol+",
              has: [{ type: "query" as const, key: "elementor-preview" }],
              destination: `${WORDPRESS_KAYNAK}/:yol+/`,
            },
          ]
        : [])],
      afterFiles: [],
      fallback: [
        /*
          Noktalı (uzantılı) yollar: görseller, stil, script, robots dosyaları.
          Olduğu gibi geçiyor — "/wp-content/.../gorsel.jpg/" diye bir dosya
          yok, çizgi eklenirse görseller kırılırdı. Taşınan yazılar görselleri
          MUTLAK adresle (…ahmetekinciakademi.com/wp-content/uploads/…png)
          referansladığı için bu kural onların da tek dayanağı.
        */
        { source: "/:dosya*\\.:uzanti", destination: `${WORDPRESS_KAYNAK}/:dosya*.:uzanti` },
        /*
          WordPress altyapısı (yönetim, REST, çekirdek dizinler). Genel sayfa
          fallback'i kaldırıldığı için bu yollar aksi halde 404 olurdu; oysa
          WordPress hâlâ görselleri barındırıyor ve panelden yönetiliyor.
          Sayfa DEĞİL altyapı oldukları için trailingSlash sıçraması sorun
          değil; WordPress kendi kanonikini yönetiyor.
        */
        { source: "/wp-admin/:yol*", destination: `${WORDPRESS_KAYNAK}/wp-admin/:yol*` },
        { source: "/wp-content/:yol*", destination: `${WORDPRESS_KAYNAK}/wp-content/:yol*` },
        { source: "/wp-includes/:yol*", destination: `${WORDPRESS_KAYNAK}/wp-includes/:yol*` },
        { source: "/wp-json/:yol*", destination: `${WORDPRESS_KAYNAK}/wp-json/:yol*` },
      ],
    };
  },

  async headers() {
    return [
      { source: "/:yol*", headers: GUVENLIK_BASLIKLARI },
      /*
        Yüklenen dosyalar artık BİZİM alan adımızdan çıkıyor (/dosya ucu).
        Supabase'ten servis edilirken ayrı bir kaynaktı; bugün adrese doğrudan
        gidilen bir SVG, içindeki script'i panelin kaynağında çalıştırabilirdi.

        default-src 'none' script-src'e de düşüyor, yani o script çalışmıyor.
        style-src açık: SVG'lerin kendi <style> bloğu var, kapatmak logoyu
        bozardı. Bu kural yalnızca dosyanın kendi adresine gidildiğinde
        geçerli; sayfadaki <img> zaten script çalıştırmıyor, görüntülemeye
        etkisi yok.

        Aynı anahtar iki kez veriliyor: sonraki kural öncekini eziyor, o
        yüzden frame-ancestors da burada tekrar yazılı.
      */
      {
        source: "/dosya/:yol*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'",
          },
          /*
            Dış rewrite yanıtı CDN'de tutulsun. Proje Nisan 2026'dan önce
            açıldığı için Vercel dış rewrite'ları varsayılan olarak
            önbelleğe almıyor; bu başlık o davranışı açıyor.

            Bir yıl güvenli: yüklemede dosya adının başına zaman damgası
            konuyor, aynı adres başka bir içerikle bir daha kullanılmıyor.
            Tarayıcı tarafı (Cache-Control) Supabase'in kendi başlığıyla
            kalıyor.
          */
          { key: "x-vercel-enable-rewrite-caching", value: "1" },
          { key: "CDN-Cache-Control", value: "max-age=31536000" },
        ],
      },
    ];
  },
};

export default nextConfig;

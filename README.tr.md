# ECMS

[English setup guide](README.md)

ECMS, Astro ve EmDash ile hazırlanmış bir yayın sitesi başlangıç paketidir. Mobil uyumlu ön yüz, taslak önizlemeli yazı düzenleyicisi, kategoriler, site içi arama, gezinme menüleri ve bileşen alanları içerir. Kurulum, yönetim paneli ve ön yüzün arayüzü İngilizce ve Türkçe kullanılabilir.

Astro ziyaretçi sayfalarını oluşturur, EmDash içerik yönetimini sağlar ve daisyUI arayüz bileşenlerini biçimlendirir. [Astro](https://astro.build/) · [EmDash](https://emdashcms.com/) · [daisyUI](https://daisyui.com/)

![ECMS ana sayfasında örnek kategori, menü ve Hello World yazısı](docs/screenshots/ecms-home-desktop.png)

[Mobil yazı](docs/screenshots/ecms-post-mobile.png) · [Kurulum özeti](docs/screenshots/setup-review-en-390.png) · [Mobil tablo](docs/screenshots/table-390.png)

## Yerel kurulum

1. Node.js 24 veya daha yeni bir sürüm kurun ve proje dizininde `npm ci` komutunu çalıştırın.
2. `.env.example` dosyasını `.env` adıyla kopyalayın ve `EMDASH_SITE_URL=http://localhost:4321` olarak ayarlayın.
3. `npm run cms:setup` ve ardından `npm start` komutunu çalıştırın. Kurulum komutu gerekli gizli anahtarları oluşturur ve uygulamayı derler.
4. Geçiş anahtarını destekleyen bir tarayıcıda `http://localhost:4321/_emdash/admin/` adresini açın. Varsayılan dil İngilizcedir. **Türkçe** seçeneğiyle dili değiştirebilirsiniz.
5. Site adını ve isterseniz kısa açıklamasını girin. **Bir örnek yazı ve kategorisi** seçeneği, yayımlanmış **Hello World** yazısını ve **Genel** kategorisini ekler. **Boş site** seçeneği sıfır yazı ve sıfır kategoriyle başlar.
6. Seçimlerinizi gözden geçirip **Onayla ve devam et** seçeneğini kullanın. Yönetici hesabınızı oluşturun ve geçiş anahtarınızı kaydedin. Kurulumdan sonra yönetim panelindeki **Sistem tanıtımı** ile içerik, menü, bileşen ve ayar ekranlarını keşfedebilirsiniz.

Geçiş anahtarını yerelde `http://localhost:4321`, üretimde kalıcı HTTPS alan adınız üzerinden kaydedin. [Geçiş anahtarı gereksinimleri](https://developer.chrome.com/docs/modern-web-guidance/guides/security/passkeys?hl=tr)

## Sitenizi düzenleyin

| Değişiklik | Yönetim panelindeki yeri |
| --- | --- |
| Site adı ve kısa açıklama | Ayarlar → Genel |
| Yazılar, taslaklar ve önizlemeler | Yazılar |
| Yazı kategorileri | Kategoriler |
| Üst, sol ve alt menü bağlantıları | Menüler |
| Üstbilgi, kenar çubuğu ve altbilgi bileşenleri | Bileşenler |

**Bileşenler** ekranında tema öğelerini tek tek gösterip gizleyebilir, bağlı menüleri ve site ayarlarını açabilir, arama etiketlerini, telif metnini ve yönetim bağlantısı etiketini değiştirebilirsiniz. Kenar çubuğuna ve altbilgiye yeni bileşenler de ekleyebilirsiniz.

Güncellemeden sonra yazı düzenleyicisinde **Önizleme** düğmesi görünmüyorsa **İçerik Türleri → Yazılar** ekranında **Taslaklar**, **Sürümler** ve **Önizleme** seçeneklerini etkinleştirin. Yeni kurulumlarda bu seçenekler açıktır.

Şablon `primary`, `sidebar` ve `footer` menülerini, `sidebar` ve `footer` bileşen alanlarını kullanır. Görünen adları yönetim panelinden değiştirebilirsiniz. Yeni bir bileşen alanının sitede görünmesi için alanı şablona ekleyin.

Yayın ekibinizin hazırladığı sorular ve yanıtlar için yazı düzenleyicisindeki **Soru ve cevap** bloğunu kullanın. Öne çıkarmak istediğiniz bir not için **Vurgu kutusu** bloğunu ekleyin. Ön yüz, soru ve cevapları sunucuda erişilebilir HTML olarak oluşturur. Okurlar JavaScript kapalıyken de içeriğe erişebilir.

### Okur yorumlarını açma

Yeni kurulumda yorumlar kapalıdır. Site yöneticisi **İçerik Türleri → Yazılar → Yorumlar** bölümünde **Yorumları etkinleştir** anahtarını açıp değişiklikleri kaydedebilir. Yorumların otomatik kapanmaması için süreyi **0** olarak ayarlayın. Bir yazı yeni yorumlara kapandığında daha önce onaylanan yorumlar görünmeye devam eder.

Her yorumu incelemek için **Tüm yorumlar onay gerektirir** seçeneğini seçip **Oturum açmış kullanıcıları otomatik onayla** seçeneğini kapatın. Gönderileri **Yorumlar** ekranından onaylayın ve sonucu ziyaretçi olarak yazı sayfasında kontrol edin. Form, sitenin kendi `/_emdash/api/comments/` uç noktasına gönderim yapar. Barındırma aracınızda bu yolu erişilebilir tutun ve sayfanın özel, depolanmayan önbellek başlıklarını koruyun. [EmDash koleksiyon ayarları](https://docs.emdashcms.com/concepts/collections/#collection-behavior)

## Yayına hazırlık

Derlemeden önce `EMDASH_SITE_URL` değerini `https://example.org` gibi sitenizin herkese açık HTTPS adresiyle değiştirin. Üretimde SQLite veritabanı ve medya dosyaları için `EMDASH_DATA_DIR` değişkenini kalıcı, yazılabilir bir dizine ayarlayın. Bu dizini yedekleyin ve `.env` dosyasının güvenli bir kopyasını saklayın. İlk kurulumda `npm run cms:setup` kullanın. Mevcut kurulumda site adresini veya veri dizinini değiştirirseniz `npm run build` ile yeniden derleyin ve `npm start` ile yeniden başlatın.

Mevcut bir EmDash sitesini taşımak için `npm run cms:setup -- --transfer` komutuyla boş bir veri dizini hazırlayın. Kurulumda **EmDash sitesini içe aktar** seçeneğini seçin ve yönetici hesabınızı oluşturun. Sonra `.emdash` paketini **Ayarlar → Aktarım** ekranından yükleyin.

Siteyi hazırlarken **Ayarlar → Genel → Site durumu** bölümünden **Hazırlık modu**nu kullanın. Bu modda ziyaretçiler sayfaları açabilir, `noindex` etiketi ise arama motorlarından bu sayfaları dizine eklememelerini ister. Hazır olduğunuzda **Yayına al** seçeneğini kullanın. Dizine eklenmesini istediğiniz sayfaların taranabildiğini ve doğru standart URL’leri (`canonical`) bildirdiğini kontrol edin.

## Google Arama ve üretken yapay zekâ

Google Search Console’a gerçek yayın alan adınızla bir **Alan adı mülkü** ekleyin ve verilen DNS kaydıyla sahipliği doğrulayın. Yayına geçtikten sonra o alan adındaki `/sitemap.xml` dosyasını gönderin ve yayımlanmış bir sayfayı URL Denetleme aracıyla kontrol edin. [Sahipliği doğrulama](https://support.google.com/webmasters/answer/9008080?hl=tr) · [Site haritası gönderme](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap?hl=tr)

Google’ın temel SEO yönergeleri AI Bakışı ve AI Modu için de geçerlidir. Özgün ve yararlı içerikler yayımlayın, site içi bağlantılarla içeriği kolay bulunur hâle getirin ve önemli bilgileri okunabilir metin olarak sunun. Sayfaların klasik veya yapay zekâ destekli sonuçlarda gösterilip gösterilmeyeceğine Google karar verir. [Google’ın üretken arama kılavuzu](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide?hl=tr)

Google, 7 Mayıs 2026’da SSS zengin sonuçlarını göstermeyi bıraktı. Google’ın `QAPage` kuralları, kullanıcıların tek bir soruya yanıt gönderebildiği sayfalar için geçerlidir. ECMS’in editör tarafından hazırlanan soru ve cevap bloğu, içeriği görünür HTML olarak sunar. Yapılandırılmış veri, sayfanın türüne göre oluşturulur. [SSS zengin sonuç duyurusu](https://developers.google.com/search/updates?hl=tr#deprecating-the-faq-rich-result-feature) · [QAPage kuralları](https://developers.google.com/search/docs/appearance/structured-data/qapage?hl=tr)

## Lisans

ECMS kodu MIT Lisansı ile yayımlanır. Yazı tipleri ve bağımlılıklar kendi lisanslarına tabidir. [MIT Lisansı](LICENSE) · [Üçüncü taraf bildirimleri](THIRD_PARTY_NOTICES.md)

import {useLingui} from '@lingui/react';
import {useRef, useState} from 'react';
import {starterLanguageLink} from '../lib/starter-language';
import './guide.css';

const admin = '/_emdash/admin';
const path = `${admin}/plugins/ecms-guide/intro`;
const destinations = {
  site: '/',
  newPost: `${admin}/content/posts/new`,
  posts: `${admin}/content/posts`,
  menus: `${admin}/menus`,
  widgets: `${admin}/widgets`,
  postType: `${admin}/content-types/posts`,
  comments: `${admin}/comments`,
  settings: `${admin}/settings`,
};

type Progress = number | 'done';
type GuideStep = {
  title: string;
  lead?: string;
  items?: [label: string, text: string][];
  links?: [label: string, url: string][];
  example?: [question: string, answer: string];
};

const tr = {
  title: 'ECMS başlangıç rehberi',
  subtitle: 'İlk yazınızı oluşturun, önizleyin ve sitenizi yayına hazırlayın.',
  previous: 'Geri', next: 'İleri', finish: 'Rehberi tamamla', skip: 'Şimdilik geç', done: 'Rehber tamamlandı',
  complete: 'Rehberi yönetim panelinden istediğiniz zaman yeniden açabilirsiniz.', panel: 'Yönetim paneline dön',
  open: 'Rehberi aç', language: 'Dil', position: (step: number, total: number) => `Adım ${step} / ${total}`,
  steps: [
    {
      title: 'Sitenizi görün',
      lead: 'Ana sayfayı ziyaretçi gözüyle açın. İlk yazınız yayımlandığında Yazılar listesinde görünür. Siteniz boşsa doğrudan yeni bir yazıyla başlayabilirsiniz.',
      links: [['Siteyi aç', destinations.site]],
    },
    {
      title: 'Yazı oluşturun ve blokları düzenleyin',
      lead: 'Yeni bir yazı açın, başlığını girin ve içerik alanına tıklayın. Boş bir satırda / yazıp blok adını arayın veya satırın yanındaki Blok ekle (+) düğmesini kullanın.',
      items: [
        ['Paragraf ve başlık', 'Metni Paragraf bloğuna yazın. Ana bölümler için Başlık 2, onların alt bölümleri için Başlık 3 kullanın.'],
        ['Listeler ve alıntı', 'Maddeler için madde işaretli listeyi, sıralı işlemler için numaralı listeyi seçin. Bir kaynaktan aldığınız sözleri Alıntı bloğuna ekleyin.'],
        ['Bağlantı', 'Bağlantı olacak metnin tamamını seçin. Araç çubuğunda Bağlantı ekle düğmesine basıp adresi girin.'],
        ['Düzenleme ve sıralama', 'Bir bloğun içine tıklayarak içeriğini değiştirin. Bloğu yanındaki tutamaçtan sürükleyin veya tutamaç menüsünde Yukarı taşı ya da Aşağı taşı seçeneğini kullanın.'],
      ],
      links: [['Yeni yazı aç', destinations.newPost], ['Yazılara git', destinations.posts]],
    },
    {
      title: 'Görsel ve galeri ekleyin',
      items: [
        ['Görsel', 'Görsel bloğunu seçip medya kitaplığından bir dosya seçin veya yeni bir görsel yükleyin.'],
        ['Alt metin', 'Bilgi taşıyan bir görselin ne anlattığını Alt metin alanına kısa ve açık yazın. Süsleme amaçlı bir görselin alt metnini boş bırakın.'],
        ['Galeri', 'Birden fazla görseli birlikte göstermek için Galeri bloğunu kullanın. Görselleri seçtikten sonra sıralarını ve varsa açıklamalarını kontrol edin.'],
      ],
    },
    {
      title: 'Tablo, kod ve gömülü içerik ekleyin',
      items: [
        ['Tablo', 'Satır ve sütun sayısını seçin. Verileri adlandırmak için ilk satırı başlık yapın. Önizlemeyi dar bir ekranda açıp geniş tablonun yatay kaydırmayla okunabildiğini kontrol edin.'],
        ['Kod Bloğu', 'Okura göstermek istediğiniz kodu yapıştırın ve varsa programlama dilini seçin. Kod örneği sayfada metin olarak görünür.'],
        ['Video ve Iframe', 'Bir video dosyası için Video bloğunu kullanın. YouTube veya Vimeo videosu gibi yerleştirmeye izin veren dış içerikler için Iframe bloğuna bağlantıyı ya da sağlayıcının iframe kodunu yapıştırın. Oynatmayı önizlemede kontrol edin.'],
      ],
    },
    {
      title: 'Soru ve cevap ya da vurgu kutusu ekleyin',
      lead: 'İçerik alanında / yazıp arayarak bu blokları ekleyin. Alanları doldurun ve sonucu önizleyin.',
      items: [
        ['Soru ve cevap', 'Soruyu kısa yazın ve hemen altına okurun aradığı cevabı girin. Başka bir soru için yeni bir blok ekleyin.'],
        ['Vurgu kutusu', 'Önemli bir notu, ipucunu veya uyarıyı öne çıkarmak için başlığı ve metni girin.'],
      ],
      example: ['Taslağı yayımlamadan kontrol edebilir miyim?', 'Evet. Yazıyı taslak olarak kaydedip Önizleme ile ziyaretçi görünümünü açabilirsiniz.'],
    },
    {
      title: 'Taslağı önizleyin ve yazıyı yayımlayın',
      items: [
        ['Taslağı kaydet', 'Yazı üzerinde çalışırken taslakta kalın. Yayımlanmış bir sayfayı düzenlerken ziyaretçiler son yayımlanan sürümü görmeye devam eder.'],
        ['Önizleme', 'Taslağı kaydettikten sonra yazıyı Önizleme ile ziyaretçi görünümünde açın. Başlıkları, bağlantıları, görselleri ve tabloları hem geniş hem dar ekranda kontrol edin.'],
        ['Yayınla', 'Her şey hazırsa Şimdi yayınla seçeneğini kullanın. Daha önce yayımlanan bir yazıyı düzenlediyseniz Değişiklikleri yayınla seçeneğini kullanın. Ardından yazının normal adresini açarak sonucu doğrulayın.'],
      ],
      links: [['Yazılara git', destinations.posts]],
    },
    {
      title: 'Menüleri ve bileşenleri yönetin',
      items: [
        ['Menüler', 'Üst menü, sol menü ve altbilgi bağlantılarını düzenleyin. Varsa kategori veya yayımlanmış yazılara bağlantı ekleyin.'],
        ['Bileşenler', 'Üstbilgi, kenar çubuğu veya altbilgi bölümünü açın. Tema öğelerini tek tek gösterip gizleyebilir, bağlı menüleri veya ayarları açabilir ve metinleri düzenleyebilirsiniz. Kenar çubuğu ve altbilgide Ek bileşenler bölümünden yeni bileşen ekleyebilirsiniz.'],
      ],
      links: [['Menüleri aç', destinations.menus], ['Bileşenleri aç', destinations.widgets]],
    },
    {
      title: 'Okur yorumlarını açın',
      lead: 'Yorumlar varsayılan olarak kapalıdır. Site yöneticisi dilerse tüm yayımlanmış yazılarda açabilir.',
      items: [
        ['Yorumları etkinleştir', 'İçerik Türleri → Yazılar → Yorumlar bölümünde Yorumları etkinleştir anahtarını açıp değişiklikleri kaydedin.'],
        ['Onay ve süre', 'Her yorumu incelemek için Tüm yorumlar onay gerektirir seçeneğini seçip Oturum açmış kullanıcıları otomatik onayla seçeneğini kapatın. Kapatma süresine 0 yazarsanız yorumlar otomatik kapanmaz.'],
        ['Yorumları yönet', 'Yönetim panelindeki Yorumlar ekranından bekleyen yorumları inceleyip onaylayın. Ardından yazıyı ziyaretçi olarak açıp yorumun göründüğünü kontrol edin.'],
      ],
      links: [['Yazı ayarlarını aç', destinations.postType], ['Yorumları yönet', destinations.comments]],
    },
    {
      title: 'Arama görünürlüğünü yönetin',
      items: [
        ['Ayarlar → Genel', 'Site adını ve kısa açıklamasını kontrol edin. Hazırlık modunda siteyi adresi bilenler açabilir. Site, arama motorlarından sayfalarını dizine eklememelerini ister.'],
        ['Yayına al', 'Siteniz arama motorlarının taramasına hazır olduğunda Site durumu bölümünde Yayına al seçeneğini kullanın. Arama sonuçlarına yansıma süresini arama motoru belirler.'],
      ],
      links: [['Ayarları aç', destinations.settings]],
    },
  ] satisfies GuideStep[],
};

const en: typeof tr = {
  title: 'Getting started with ECMS',
  subtitle: 'Create and preview your first post, then prepare your site for launch.',
  previous: 'Back', next: 'Next', finish: 'Finish guide', skip: 'Skip for now', done: 'Guide complete',
  complete: 'You can reopen this guide at any time from the admin dashboard.', panel: 'Return to dashboard',
  open: 'Open guide', language: 'Language', position: (step, total) => `Step ${step} of ${total}`,
  steps: [
    {
      title: 'View your site',
      lead: 'Open your home page as a visitor. Once you publish your first post, it appears in the Posts list. If your site is empty, start by creating a post.',
      links: [['Open site', destinations.site]],
    },
    {
      title: 'Create a post and arrange its blocks',
      lead: 'Open a new post, enter a title and click the content field. Type / on an empty line to search for a block by name, or use Add block (+) beside the line.',
      items: [
        ['Paragraphs and headings', 'Write body text in a Paragraph. Use Heading 2 for major sections and Heading 3 for subsections.'],
        ['Lists and quotes', 'Pick Bullet List for unordered items or Numbered List for steps. Use Quote for text you are quoting from a source.'],
        ['Links', 'Select the full text you want to link. Choose Add link in the toolbar and enter the destination.'],
        ['Editing and reordering', 'Click a block to edit it. Drag it by its side handle, or open the handle menu and choose Move up or Move down.'],
      ],
      links: [['Open a new post', destinations.newPost], ['Open posts', destinations.posts]],
    },
    {
      title: 'Add images and galleries',
      items: [
        ['Image', 'Insert an Image block and choose an existing file from the media library or upload a new image.'],
        ['Alt text', 'Briefly describe what an informative image conveys in the Alt text field. Leave it blank for a purely decorative image.'],
        ['Gallery', 'Use the Gallery block to display multiple images together. Once you select the images, check their order and any captions.'],
      ],
    },
    {
      title: 'Add tables, code and embeds',
      items: [
        ['Table', 'Choose a row and column count. Mark the first row as headers to label the data. Use a narrow preview to check that readers can scroll wide tables horizontally.'],
        ['Code Block', 'Paste the code you want readers to see and choose a language if available. The site displays the example as text.'],
        ['Video and Iframe', 'Use Video for a video file. For external content that allows embedding, such as a YouTube or Vimeo video, paste its link or the provider’s iframe code into Iframe. Check playback in Preview.'],
      ],
    },
    {
      title: 'Add a question and answer or a callout',
      lead: 'Type / in the content field and search for these blocks. Fill in the fields and preview the result.',
      items: [
        ['Question and answer', 'Keep the question brief and put the answer directly below it. Add a new block for each question.'],
        ['Callout', 'Enter a title and text to highlight an important note, tip or warning.'],
      ],
      example: ['Can I check a draft before publishing?', 'Yes. Save the post as a draft and use Preview to see what visitors will see.'],
    },
    {
      title: 'Preview the draft and publish the post',
      items: [
        ['Save draft', 'Keep the post as a draft while you work. If the post is already live, visitors continue to see the last published version while you edit.'],
        ['Preview', 'After saving the draft, open the visitor view with Preview. Check headings, links, images and tables on wide and narrow screens.'],
        ['Publish', 'Choose Publish now when the post is ready, or Publish changes if you edited a live post. Then open the regular post URL to check the result.'],
      ],
      links: [['Open posts', destinations.posts]],
    },
    {
      title: 'Manage menus and widgets',
      items: [
        ['Menus', 'Edit links in the main menu, sidebar and footer. If you have categories or published posts, you can link to them here.'],
        ['Widgets', 'Open the header, sidebar or footer. Show or hide individual theme items, open their menus or settings, and edit their text. To add a sidebar or footer item, use Additional widgets.'],
      ],
      links: [['Open menus', destinations.menus], ['Open widgets', destinations.widgets]],
    },
    {
      title: 'Enable reader comments',
      lead: 'Comments are off by default. A site administrator can enable them on published posts.',
      items: [
        ['Enable comments', 'Open Content Types → Posts → Comments, switch on Enable comments, and save your changes.'],
        ['Moderation and closing', 'To review every comment, select All comments require approval and turn off Auto-approve authenticated users. Set the closing period to 0 to keep comments open indefinitely.'],
        ['Manage comments', 'Review and approve pending comments in the admin Comments screen. Open the post as a visitor to check that the approved comment appears.'],
      ],
      links: [['Open post settings', destinations.postType], ['Manage comments', destinations.comments]],
    },
    {
      title: 'Manage search visibility',
      items: [
        ['Settings → General', 'Review the site name and tagline. While the site is in staging, people with its address can still visit. The site asks search engines to leave its pages out of their index.'],
        ['Go live', 'When your site is ready for search engines to crawl, choose Go live under Site Status. Search engines decide when to show pages in results.'],
      ],
      links: [['Open settings', destinations.settings]],
    },
  ],
};

function readProgress(total: number): Progress {
  if (typeof window === 'undefined') return 0;
  const value = new URLSearchParams(window.location.search).get('step');
  if (value === 'done') return value;
  const index = Number(value);
  return Number.isInteger(index) && index >= 0 && index < total ? index : 0;
}

function GuidePage() {
  const {i18n} = useLingui();
  const language = i18n.locale === 'en' ? 'en' : 'tr';
  const copy = language === 'en' ? en : tr;
  const [progress, setProgress] = useState<Progress>(() => readProgress(copy.steps.length));
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const index = progress === 'done' ? 0 : progress;
  const step = copy.steps[index];
  const isLastStep = index === copy.steps.length - 1;
  const languageTarget = progress === 0 ? path : `${path}?step=${progress}`;

  function show(next: Progress) {
    const location = new URL(window.location.href);
    if (next === 0) location.searchParams.delete('step');
    else location.searchParams.set('step', String(next));
    window.history.replaceState(window.history.state, '', location);
    setProgress(next);
    requestAnimationFrame(() => stepHeading.current?.focus());
  }

  return (
    <section className="ecms-guide" lang={language} aria-labelledby="ecms-guide-heading">
      <header className="ecms-guide-header">
        <div>
          <h1 id="ecms-guide-heading">{copy.title}</h1>
          <p>{copy.subtitle}</p>
        </div>
        <nav aria-label={copy.language} className="ecms-guide-languages">
          <a href={starterLanguageLink('tr', languageTarget)} lang="tr" aria-current={language === 'tr' ? 'true' : undefined}>Türkçe</a>
          <a href={starterLanguageLink('en', languageTarget)} lang="en" aria-current={language === 'en' ? 'true' : undefined}>English</a>
        </nav>
      </header>
      <div className="ecms-guide-panel">
        {progress === 'done' ? <>
          <h2 ref={stepHeading} tabIndex={-1}>{copy.done}</h2>
          <p>{copy.complete}</p>
          <a className="ecms-guide-primary" href={admin}>{copy.panel}</a>
        </> : <>
          <p role="status" className="ecms-guide-position">{copy.position(index + 1, copy.steps.length)}</p>
          <h2 ref={stepHeading} tabIndex={-1}>{step.title}</h2>
          {step.lead && <p>{step.lead}</p>}
          {step.items && <dl className="ecms-guide-topics">
            {step.items.map(([label, text]) => <div key={label}><dt>{label}</dt><dd>{text}</dd></div>)}
          </dl>}
          {step.example && <details className="ecms-guide-example" key={step.title}>
            <summary>{step.example[0]}</summary>
            <p>{step.example[1]}</p>
          </details>}
          {step.links && <div className="ecms-guide-links">
            {step.links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
          </div>}
          <div className="ecms-guide-controls">
            <a href={admin}>{copy.skip}</a>
            <div>
              {index > 0 && <button type="button" onClick={() => show(index - 1)}>{copy.previous}</button>}
              <button className="ecms-guide-primary" type="button" onClick={() => show(isLastStep ? 'done' : index + 1)}>{isLastStep ? copy.finish : copy.next}</button>
            </div>
          </div>
        </>}
      </div>
    </section>
  );
}

function GuideWidget() {
  const {i18n} = useLingui();
  const copy = i18n.locale === 'en' ? en : tr;
  return <a className="ecms-guide-entry" href={path}>{copy.open}</a>;
}

export const pages = {'/intro': GuidePage};
export const widgets = {guide: GuideWidget};

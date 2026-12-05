import type {AstroCookies} from 'astro';

export type StarterLanguage = 'tr' | 'en';

export function starterLanguage(cookies: AstroCookies): StarterLanguage {
  return cookies.get('emdash-locale')?.value === 'tr' ? 'tr' : 'en';
}

const tr = {
  home: 'Ana sayfa', posts: 'Yazılar', allPosts: 'Tüm yazılar', categories: 'Kategoriler', general: 'Genel',
  siteHome: 'ana sayfa', skip: 'İçeriğe geç', upperMenu: 'Üst menü', footerMenu: 'Alt menü', footerMenuName: 'Altbilgi menüsü',
  sidebar: 'Sol kenar çubuğu', sideMenu: 'Sol menü', navigation: 'Gezinme', openMenu: 'İçerik menüsünü aç', closeMenu: 'İçerik menüsünü kapat',
  siteSearch: 'Site içi arama', headerSearch: 'Üst arama', searchLabel: 'Konu veya içerik ara', searchPlaceholder: 'Sitede ara…',
  searchTerm: 'Aranacak ifade', search: 'Arama', submit: 'Ara', admin: 'Yönetim girişi', language: 'Dil',
  trail: 'Gezinme yolu', noTitle: 'Başlıksız içerik', missing: 'Sayfa bulunamadı',
  missingMessage: 'Bu adres açılmıyor. Bağlantı değişmiş veya içerik kaldırılmış olabilir.', returnHome: 'Ana sayfaya dön',
  browsePosts: 'Yazıları incele', browseCategories: 'Kategorileri keşfet', featured: 'Öne çıkan yazı', read: 'Yazıyı oku',
  noCategories: 'Henüz kategori yok.', recent: 'Son yazılar', postList: 'Yazı listesi', noPost: 'Henüz yayımlanmış yazı yok.',
  results: 'Arama sonuçları', noResults: 'Aramanıza uygun içerik bulunamadı.', next: 'Sonraki sayfa',
  archives: 'Arşiv', tags: 'Etiketler', noTags: 'Henüz etiket yok.', noArchive: 'Henüz arşiv kaydı yok.',
  inspect: 'İncele', count: (n: number) => `${n} içerik`, noCount: 'Henüz içerik yok', postCount: (n: number) => `${n} yazı`,
  contents: 'İçindekiler', shareGroup: 'Sayfayı paylaş', share: 'Paylaş', copy: 'Bağlantıyı kopyala',
  copied: 'Bağlantı kopyalandı.', shareError: 'İşlem tamamlanamadı. Bağlantıyı tarayıcının adres çubuğundan kopyalayabilirsin.',
  table: 'Tablo', published: 'Yayımlanma tarihi', description: 'Yazılar, kategoriler ve site araması.',
};

const en: typeof tr = {
  home: 'Home', posts: 'Posts', allPosts: 'All posts', categories: 'Categories', general: 'General',
  siteHome: 'home page', skip: 'Skip to content', upperMenu: 'Main menu', footerMenu: 'Footer menu', footerMenuName: 'Footer menu',
  sidebar: 'Sidebar', sideMenu: 'Sidebar menu', navigation: 'Navigation', openMenu: 'Open navigation menu', closeMenu: 'Close navigation menu',
  siteSearch: 'Site search', headerSearch: 'Header search', searchLabel: 'Search topics or content', searchPlaceholder: 'Search the site…',
  searchTerm: 'Search term', search: 'Search', submit: 'Search', admin: 'Admin sign-in', language: 'Language',
  trail: 'Breadcrumb', noTitle: 'Untitled content', missing: 'Page not found',
  missingMessage: 'This address is unavailable. The link may have changed or the content may have been removed.', returnHome: 'Return to the home page',
  browsePosts: 'Browse posts', browseCategories: 'Explore categories', featured: 'Featured post', read: 'Read post',
  noCategories: 'There are no categories yet.', recent: 'Recent posts', postList: 'Post list', noPost: 'There are no published posts yet.',
  results: 'Search results', noResults: 'No content matched your search.', next: 'Next page',
  archives: 'Archives', tags: 'Tags', noTags: 'There are no tags yet.', noArchive: 'There are no archive entries yet.',
  inspect: 'Explore', count: (n) => `${n} ${n === 1 ? 'item' : 'items'}`, noCount: 'No content yet', postCount: (n) => `${n} ${n === 1 ? 'post' : 'posts'}`,
  contents: 'Contents', shareGroup: 'Share this page', share: 'Share', copy: 'Copy link',
  copied: 'Link copied.', shareError: 'Could not share. You can copy the link from your browser’s address bar.',
  table: 'Table', published: 'Published', description: 'Posts, categories, and site search.',
};

export const starterMessages = (language: StarterLanguage) => language === 'en' ? en : tr;

const seedLabelKeys = ['home', 'posts', 'allPosts', 'categories', 'upperMenu', 'footerMenuName', 'sidebar', 'sideMenu', 'navigation'] as const;
export function starterLabel(value: string | undefined, language: StarterLanguage) {
  if (!value) return value;
  const key = seedLabelKeys.find((item) => tr[item] === value || en[item] === value);
  return key ? starterMessages(language)[key] : value;
}

export function starterCategoryLabel(term: {slug: string; label: string}, language: StarterLanguage) {
  return term.slug === 'general' && term.label === en.general ? starterMessages(language).general : term.label;
}

export function starterLanguageLink(language: StarterLanguage, path: string) {
  return '/dil/' + language + '?' + new URLSearchParams({next: path});
}

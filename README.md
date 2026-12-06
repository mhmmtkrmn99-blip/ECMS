# ECMS

![ECMS open-source publishing system with bilingual setup, a block editor, draft previews, menus and widgets, responsive design, and SEO and sitemaps](docs/ecms-promo-en.png)

Built with [Astro](https://github.com/withastro/astro) · [EmDash](https://github.com/emdash-cms/emdash) · [daisyUI](https://github.com/saadeghi/daisyui)

[Türkçe kurulum kılavuzu](README.tr.md)

ECMS is a starter for publishing websites, built with Astro and EmDash. It includes a responsive public site, a post editor with draft previews, categories, site search, navigation menus and widget areas. The setup, admin interface and public site controls are available in English and Turkish.

Astro renders the public pages, EmDash supplies content management, and daisyUI styles the interface.

![ECMS home page with the sample category, navigation and Hello World post](docs/screenshots/ecms-home-desktop.png)

[Mobile post](docs/screenshots/ecms-post-mobile.png) · [Setup review](docs/screenshots/setup-review-en-390.png) · [Mobile table](docs/screenshots/table-390.png)

## Local setup

1. Install Node.js 24 or newer and run `npm ci` in the project directory.
2. Copy `.env.example` to `.env` and set `EMDASH_SITE_URL=http://localhost:4321`.
3. Run `npm run cms:setup`, then `npm start`. The setup command generates the required secrets and builds the application.
4. Open `http://localhost:4321/_emdash/admin/` in a browser with passkey support. The default language is English. Choose **Türkçe** to switch to Turkish.
5. Enter your site name and optional tagline. For starting content, choose **One sample post and its category** to get one published post (**Hello World**) and its **General** category. Choose **Empty site** to start with zero posts and zero categories.
6. Review your choices, select **Confirm and continue**, then create the administrator account and register a passkey. After setup, use **Site guide** in the dashboard to learn where to edit content, menus, widgets and settings.

Use `http://localhost:4321` for local passkey registration and your final HTTPS domain for production registration. [Passkey requirements](https://developer.chrome.com/docs/modern-web-guidance/guides/security/passkeys?hl=en)

## Edit your site

| To edit | Admin screen |
| --- | --- |
| Site name and tagline | Settings → General |
| Posts, drafts and previews | Posts |
| Post categories | Categories |
| Main, sidebar and footer links | Menus |
| Header, sidebar and footer widgets | Widgets |

Use **Widgets** to show or hide individual theme items, edit their menus or site settings, and change the search labels, copyright text and admin link label. Sidebar and footer also support additional widgets.

If Posts has no **Preview** button after an upgrade, enable **Drafts**, **Revisions** and **Preview** in **Content Types → Posts**. New installs enable these options during setup.

The template uses the menu identifiers `primary`, `sidebar` and `footer`, and the widget area identifiers `sidebar` and `footer`. You can edit the display names in the admin. A new widget area needs to be added to the template before it appears on the site.

Use **Question and answer** in the post editor for questions and answers written by your editorial team. Use **Callout** to highlight a note. The public site renders the questions and answers as accessible HTML on the server so readers can access them with JavaScript disabled.

### Enable reader comments

Comments are off on a fresh install. A site administrator can enable them under **Content Types → Posts → Comments**. Turn on **Enable comments**, set a closing period if needed, and save. Set the period to **0** to keep published posts open to new comments indefinitely. Once a post closes, previously approved comments stay visible.

To review every submission, select **All comments require approval** and turn off **Auto-approve authenticated users**. Approve submissions on the **Comments** screen, then check the published post as a visitor. The comment form submits to the site's own `/_emdash/api/comments/` endpoint. Allow that path through your hosting proxy and honor the page's private/no-store cache headers. [EmDash collection settings](https://docs.emdashcms.com/concepts/collections/#collection-behavior)

## Deploy and prepare for launch

Set `EMDASH_SITE_URL` to the public HTTPS origin, such as `https://example.org`, before building. In production, set `EMDASH_DATA_DIR` to a persistent, writable directory for the SQLite database and media uploads. Back up that directory and keep a secure copy of `.env`. Use `npm run cms:setup` for a fresh installation. For an existing installation, run `npm run build` after changing the site origin or data directory, then restart with `npm start`.

To move an existing EmDash site, prepare a fresh data directory with `npm run cms:setup -- --transfer`. Choose the EmDash import option in the setup wizard, complete your administrator account, then upload the `.emdash` package under **Settings → Transfer**.

Use **Settings → General → Site Status** to keep the site in **Staging** while you prepare it. Staging requests `noindex` on public pages, which visitors can still open. When the site is ready for indexing, select **Go live** and check that the public pages you want indexed are crawlable and serve the correct canonical URLs.

## Google Search and generative search

Add your real production domain as a **Domain property** in Google Search Console and verify ownership with the DNS record it provides. After going live, submit `/sitemap.xml` from that domain and check a representative published page with URL Inspection. [Verify ownership](https://support.google.com/webmasters/answer/9008080?hl=en) · [Submit a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap?hl=en)

Google applies its core SEO guidance to AI Overviews and AI Mode. Publish original, useful material, make it easy to reach through internal links, and keep important information available as readable text. Google determines whether and where pages appear in regular or AI search results. [Google’s generative search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide?hl=en)

Google stopped showing FAQ rich results on May 7, 2026. Google’s `QAPage` guidelines apply to pages about a single question where users can submit answers. ECMS’s editorial question and answer block uses visible HTML and leaves structured data to the page type. [FAQ rich result update](https://developers.google.com/search/updates?hl=en#deprecating-the-faq-rich-result-feature) · [QAPage guidelines](https://developers.google.com/search/docs/appearance/structured-data/qapage?hl=en)

## License

ECMS code is released under the MIT License. Bundled fonts and dependencies retain their own licenses. [MIT License](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md)

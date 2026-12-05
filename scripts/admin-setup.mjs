import {fileURLToPath} from 'node:url';

const draft = fileURLToPath(new URL('../src/admin/setup-draft.mjs', import.meta.url)).replaceAll('\\', '/');

export function adaptStarterSetup(source) {
  function edit(name, end, editSection) {
    const from = source.indexOf('function ' + name + '(');
    const to = source.indexOf(end, from + 1);
    if (from < 0 || to < 0) throw new Error('EmDash setup component changed: ' + name);
    let section = source.slice(from, to);
    editSection((match, replacement) => {
      if (!section.includes(match)) throw new Error('EmDash setup field changed: ' + name);
      section = section.replace(match, () => replacement);
    });
    source = source.slice(0, from) + section + source.slice(to);
  }

  edit('SiteStep', 'function AdminStep(', replace => {
    replace('function SiteStep({ seedInfo,', 'function SiteStep({ seedInfo, siteReady,');
    replace('const [title, setTitle] =', 'const {locale, setLocale} = useLocale();\n\tconst existing = readSetupDraft();\n\tconst isStale = existing.step === "admin" && !siteReady;\n\tconst [title, setTitle] =');
    replace('useState(seedInfo?.title ?? "")', 'useState(existing.title ?? seedInfo?.title ?? "")');
    replace('useState(seedInfo?.tagline ?? "")', 'useState(existing.tagline ?? seedInfo?.tagline ?? "")');
    replace('useState(seedInfo?.hasContent ? "sample" : "empty");', `useState(existing.choice ?? (seedInfo?.hasContent ? "sample" : "empty"));
    const [review, setReview] = React$1.useState(!isStale && (existing.review ?? false));
    const [locked, setLocked] = React$1.useState(!isStale && (existing.locked ?? false));
    const text = ecmsSetupText[locale] ?? ecmsSetupText.en;
    React$1.useEffect(() => writeSetupDraft({title, tagline, choice: startWith, review}), [title, tagline, startWith, review]);`);
    replace('if (!validate()) return;\n\t\tonNext({', `if (!validate()) return;
    if (!review) {
      setReview(true);
      return;
    }
    writeSetupDraft({title, tagline, choice: startWith, review: true, locked: true});
    setLocked(true);
    onNext({`);
    replace('className: "space-y-6",\n\t\tchildren: [', `className: "space-y-6",
    children: [
      jsx('nav', {className:'flex flex-wrap gap-2', 'aria-label': text.language,
        children: [['en','English'], ['tr','Türkçe']].map(([value,label]) => jsx(Button, {
          type:'button', variant: locale === value ? 'secondary' : 'outline', lang:value,
          'aria-pressed': locale === value, disabled:isLoading, onClick:() => setLocale(value), children:label
        }, value))}),
      review && jsxs('section', {'aria-labelledby':'ecms-setup-review', children: [
        jsx('h2', {id:'ecms-setup-review', className:'text-lg font-semibold', children:text.review}),
        jsxs('dl', {className:'space-y-2 mt-3', children:[
          jsx('dt', {children:text.title}), jsx('dd', {className:'font-semibold break-words', children:title.trim()}),
          ...(tagline.trim() ? [jsx('dt', {children:text.tagline}), jsx('dd', {className:'break-words', children:tagline.trim()})] : []),
          jsx('dt', {children:text.mode}), jsx('dd', {children:text[startWith]})
        ]}),
        jsx(Button, {type:'button', variant:'outline', disabled:isLoading, className:'mt-3',
          onClick:()=>setReview(false), children:text.back})
      ]}),`);
    replace('/* @__PURE__ */ jsxs("div", {\n\t\t\t\tclassName: "space-y-4"', '!review && /* @__PURE__ */ jsxs("div", {\n\t\t\t\tclassName: "space-y-4"');
    replace('/* @__PURE__ */ jsxs(Radio.Group, {', '!review && /* @__PURE__ */ jsxs(Radio.Group, {');
    replace('disabled: isLoading,\n\t\t\t\tchildren: [\n\t\t\t\t\tseedInfo', 'disabled: isLoading || locked,\n\t\t\t\tchildren: [\n\t\t\t\t\tseedInfo');
    replace('}) }) : _t({\n\t\t\t\t\tid: "xjHB3/",', '}) }) : review ? text.confirm : _t({\n\t\t\t\t\tid: "xjHB3/",');
    replace('placeholder: _t({\n\t\t\t\t\t\t\tid: "59Yd3D",\n\t\t\t\t\t\t\tmessage: "My Awesome Blog"\n\t\t\t\t\t\t})', 'placeholder: text.title');
    replace('placeholder: _t({\n\t\t\t\t\t\t\tid: "lT6EJz",\n\t\t\t\t\t\t\tmessage: "Thoughts, tutorials, and more"\n\t\t\t\t\t\t})', 'placeholder: text.taglinePlaceholder');
    replace('description: _t({\n\t\t\t\t\t\t\tid: "5qAMoV",\n\t\t\t\t\t\t\tmessage: "Start with the template’s example posts and pages. Recommended for new sites."\n\t\t\t\t\t\t})', 'description: text.sample');
    replace('description: _t({\n\t\t\t\t\t\t\tid: "LYh6LO",\n\t\t\t\t\t\t\tmessage: "Start with the template’s content types and no content."\n\t\t\t\t\t\t})', 'description: text.emptyDescription');
    replace('error && /* @__PURE__ */ jsxs("div", {', '!review && locked && jsx("p", {role:"status", children:text.locked}), error && /* @__PURE__ */ jsxs("div", {');
  });
  edit('AdminStep', 'function AuthMethodStep(', replace => {
    replace('function AdminStep({ onNext', 'function AdminStep({ identity, onNext');
    replace('const [email, setEmail] = React$1.useState("");', 'const [email, setEmail] = React$1.useState(identity?.email ?? "");');
    replace('const [name, setName] = React$1.useState("");', 'const [name, setName] = React$1.useState(identity?.name ?? "");');
  });
  edit('AuthMethodStep', 'function StepIndicator', replace => {
    replace('const handleSetupSuccess = () => navigateTo(completionUrl(startWith));', 'const handleSetupSuccess = () => { clearSetupDraft(); navigateTo(completionUrl(startWith)); };');
  });
  edit('PasskeyRegistration', '//#endregion', replace => {
    replace('let userMessage = error instanceof Error ? error.message : _t3({', `let userMessage = verifyEndpoint === "/_emdash/api/setup/admin/verify"
      ? _t3({id:"ecms.setup.passkey.retry", message:"The passkey could not be confirmed. Try again or open the admin page to sign in."})
      : error instanceof Error ? error.message : _t3({`);
  });
  edit('SetupWizard', '//#endregion', replace => {
    replace('const [currentStep, setCurrentStep] = React$1.useState("site");', `const [currentStep, updateStep] = React$1.useState("site");
    const setCurrentStep = (step) => {
      writeSetupDraft({step: step === "site" ? "site" : "admin", review: false});
      updateStep(step);
    };`);
    replace('const [startWith, setStartWith] = React$1.useState("sample");', 'const [startWith, setStartWith] = React$1.useState(() => readSetupDraft().choice ?? "sample");');
    replace('const { _: _t5 } = useLingui();', 'const { _: _t5, i18n: setupI18n } = useLingui();\n\tconst setupText = ecmsSetupText[setupI18n.locale] ?? ecmsSetupText.en;');
    replace('error: statusError } = useQuery', 'error: statusError, refetch: retryStatus } = useQuery');
    replace('const useAccessAuth = status?.authMode', `const restoredStep = React$1.useRef(false);
    React$1.useEffect(() => {
      if (!status?.needsSetup || restoredStep.current) return;
      restoredStep.current = true;
      const saved = readSetupDraft();
      if (saved.step !== "admin") return;
      if (status.siteReady) updateStep("admin");
      else writeSetupDraft({step:"site", review:false, locked:false});
    }, [status]);
    const useAccessAuth = status?.authMode`);
    replace('setError(err.message);', 'setError(setupText.siteError);');
    replace('setError(err.message);', 'setError(setupText.accountError);');
    replace('if (!statusLoading && status && !status.needsSetup) {', 'if (!statusLoading && status && !status.needsSetup) {\n\t\tclearSetupDraft();');
    replace('children: statusError instanceof Error ? statusError.message : _t5({\n\t\t\t\t\tid: "KoKF/F",\n\t\t\t\t\tmessage: "Failed to load setup"\n\t\t\t\t})\n\t\t\t})]', 'children: setupText.loadError\n\t\t\t}), jsx(Button, {onClick:()=>retryStatus(), children:setupText.retry})]');
    replace('jsx(AdminStep, {\n\t\t\t\t\t\t\tonNext:', 'jsx(AdminStep, {\n\t\t\t\t\t\t\tidentity: adminData,\n\t\t\t\t\t\t\tonNext:');
    replace('seedInfo: status?.seedInfo,', 'seedInfo: status?.seedInfo,\n\t\t\t\t\t\t\tsiteReady: status?.siteReady,');
  });
  return 'import {readSetupDraft, writeSetupDraft, clearSetupDraft} from ' + JSON.stringify(draft) + ';\n' + setupCopy + source;
}

const setupCopy = `const ecmsSetupText = {
  en: { language:'Language', review:'Review your setup', title:'Site name', tagline:'Tagline',
    mode:'Starting content', sample:'One sample post and its category', empty:'Empty site',
    import:'Import from EmDash', back:'Edit site details', confirm:'Confirm and continue',
    taglinePlaceholder:'A short description of your site', emptyDescription:'Start with the site layout and no posts or categories.',
    locked:'The starting option is fixed after confirmation. You can still update the site name and tagline.',
    siteError:'Site setup could not be confirmed. Check the connection and try again.',
    accountError:'The account step could not be confirmed. Check your details and try again.',
    loadError:'Setup could not be loaded. Check the connection and try again.', retry:'Try again' },
  tr: { language:'Dil', review:'Kurulumu gözden geçirin', title:'Site adı', tagline:'Kısa açıklama',
    mode:'Başlangıç içeriği', sample:'Bir örnek yazı ve kategorisi', empty:'Boş site',
    import:'EmDash sitesini içe aktar', back:'Site bilgilerini düzenle', confirm:'Onayla ve devam et',
    taglinePlaceholder:'Sitenizi anlatan kısa bir açıklama', emptyDescription:'Sayfa düzeni hazır gelir. Yazı ve kategori eklenmez.',
    locked:'Onaylanan başlangıç seçeneği sabit kalır. Site adını ve açıklamasını değiştirebilirsiniz.',
    siteError:'Site kurulumu doğrulanamadı. Bağlantıyı kontrol edip tekrar deneyin.',
    accountError:'Hesap adımı doğrulanamadı. Bilgilerinizi kontrol edip tekrar deneyin.',
    loadError:'Kurulum yüklenemedi. Bağlantıyı kontrol edip tekrar deneyin.', retry:'Tekrar dene' }
};
`;

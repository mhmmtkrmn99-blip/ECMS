import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {dirname, join} from 'node:path';
import {adaptStarterWidgets} from './admin-widgets.mjs';
import {adaptStarterEditor} from './admin-editor.mjs';
import {adaptStarterSetup} from './admin-setup.mjs';

const require = createRequire(import.meta.url);
const normalize = (path) => path.split('?')[0].replaceAll('\\', '/');

function localizeEditorBlocks(source) {
  const lookup = 'function getPluginBlocks(manifest) {';
  const matches = /React\$1\.useMemo\(\(\) => (\w+) \? getPluginBlocks\(\1\) : \[\], \[\1\]\)/g;
  if (!source.includes(lookup) || [...source.matchAll(matches)].length !== 4) {
    throw new Error('EmDash editor block discovery changed.');
  }
  const validate = 'const problem = numberRangeProblem(field, values[field.action_id]);';
  if (!source.includes(validate)) throw new Error('EmDash editor block validation changed.');
  return source.replace(matches, 'useStarterPluginBlocks($1)')
    .replace(validate, `const missing = block?.pluginId === 'ecms-guide' && field.action_id !== 'heading'
      && !String(values[field.action_id] ?? '').trim();
    const problem = missing ? {id:'ecms.block.required', message:'Enter a value.'}
      : numberRangeProblem(field, values[field.action_id]);`)
    .replace(lookup, `function useStarterPluginBlocks(manifest) {
      const {_: translate} = useLingui();
      return React$1.useMemo(() => manifest ? getPluginBlocks(manifest).map(block => {
        if (block.pluginId !== 'ecms-guide') return block;
        return {...block, label:translate(block.label), description:translate(block.description),
          category:translate(block.category), fields:block.fields.map(field => ({...field,label:translate(field.label)}))};
      }) : [], [manifest, translate]);
    }
    ` + lookup);
}

export function starterAdminLocale() {
  const directory = dirname(require.resolve('@emdash-cms/admin'));
  const manifest = JSON.parse(readFileSync(join(directory, 'locales-manifest.json'), 'utf8')).locales;
  const catalogue = normalize(join(directory, manifest.tr));
  const config = normalize(join(directory, 'locales/config.js'));
  const adminPath = normalize(directory);
  const translations = JSON.parse(readFileSync(new URL('../seed/admin-locale-tr.json', import.meta.url), 'utf8'));
  return {
    name: 'starter-admin-turkish',
    enforce: 'pre',
    config: () => ({optimizeDeps: {exclude: ['@emdash-cms/admin', '@emdash-cms/admin/internal/app']}}),
    transform(code, id) {
      const file = normalize(id);
      if (file === config) {
        const fallback = 'const DEFAULT_LOCALE = SOURCE_LOCALE.code;';
        const negotiation = /\tconst acceptLang = request\.headers\.get\("accept-language"\)[\s\S]*?(?=\treturn DEFAULT_LOCALE;)/;
        if (!code.includes(fallback) || !negotiation.test(code)) throw new Error('EmDash locale negotiation changed.');
        return {code: code.replace(negotiation, ''), map: null};
      }
      if (file.startsWith(adminPath + '/LocaleDirectionProvider-') && code.includes('Path=/_emdash;')) {
        const activated = '})).catch(() => {';
        if (!code.includes(activated)) throw new Error('EmDash locale activation changed.');
        return {code: code.replace('Path=/_emdash;', 'Path=/;').replace(activated,
          '})).then(() => document.dispatchEvent(new Event("ecms:language-change"))).catch(() => {'), map: null};
      }
      if (file.includes('/@cloudflare/kumo/dist/chunks/')) {
        const turkish = 'typeof document !== "undefined" && document.documentElement.lang === "tr"';
        if (file.includes('/createToastManager-') && code.includes('"aria-label": "Notifications"')) {
          return {code: code.replace('"aria-label": "Notifications"', `"aria-label": (${turkish}) ? "Bildirimler" : "Notifications"`), map: null};
        }
        if (file.includes('/sidebar-') && code.includes('open ? "Collapse sidebar" : "Expand sidebar"')) {
          return {code: code.replace('open ? "Collapse sidebar" : "Expand sidebar"', `(${turkish}) ? (open ? "Yan menüyü daralt" : "Yan menüyü genişlet") : (open ? "Collapse sidebar" : "Expand sidebar")`), map: null};
        }
      }
      if (file.startsWith(adminPath + '/App-') && code.includes('function WidgetAreaPanel(')) {
        code = adaptStarterEditor(localizeEditorBlocks(adaptStarterSetup(code)));
        const root = 'function AdminApp(';
        if (!code.includes(root)) throw new Error('EmDash admin root changed.');
        code = code.replace(root, 'if (typeof document !== "undefined") document.addEventListener("ecms:language-change", () => queryClient.invalidateQueries({queryKey:["manifest"]}));\n' + root);
        const welcome = code.indexOf('function WelcomeModal(');
        const action = 'onClick: handleGetStarted,';
        const button = code.indexOf(action, welcome);
        if (welcome < 0 || button < 0) throw new Error('EmDash welcome screen changed.');
        const openGuide = `onClick: async () => {
          await dismissMutation.mutateAsync().catch(() => {});
          if (isAdmin) window.location.assign('/_emdash/admin/plugins/ecms-guide/intro');
        },`;
        return {code: adaptStarterWidgets(code.slice(0, button) + openGuide + code.slice(button + action.length)), map: null};
      }
      if (file !== catalogue) return;
      const match = /JSON\.parse\(("(?:[^"\\]|\\.)*")\)/.exec(code);
      if (!match) throw new Error('EmDash Turkish catalog could not be read.');
      const messages = JSON.parse(JSON.parse(match[1]));
      Object.assign(messages, translations);
      return {code: code.replace(match[0], `JSON.parse(${JSON.stringify(JSON.stringify(messages))})`), map: null};
    },
  };
}

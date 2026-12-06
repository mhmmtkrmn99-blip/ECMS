import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {createRequire} from 'node:module';
import {dirname, join} from 'node:path';
import test from 'node:test';
import {runInNewContext} from 'node:vm';
import {useId, useState} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {jsx, jsxs} from 'react/jsx-runtime';
import ts from 'typescript';
import {starterAdminLocale} from './admin-locale.mjs';

const require = createRequire(import.meta.url);
const directory = dirname(require.resolve('@emdash-cms/admin'));
const app = join(directory, readdirSync(directory).find(file => /^App-.*\.js$/.test(file)));
const {code} = starterAdminLocale().transform(readFileSync(app, 'utf8'), app);
const source = ts.createSourceFile(app, code, ts.ScriptTarget.Latest);
const translations = JSON.parse(readFileSync(new URL('../seed/admin-locale-tr.json', import.meta.url), 'utf8'));

function getFunction(name) {
  return source.statements.find(node => ts.isFunctionDeclaration(node) && node.name?.text === name)?.getText(source);
}

function previewHandler(type, {url, blocked = false, created = true, locale = 'en', save} = {}) {
  const editor = type === 'editor';
  const enclosing = getFunction(editor ? 'ContentEditor' : 'CalendarEntryPanelContent');
  const handlerName = editor ? 'handlePreview' : 'openPreview';
  const declaration = enclosing.slice(enclosing.indexOf('const ' + handlerName + ' ='),
    enclosing.indexOf(editor ? 'const [refusedRoomChange' : 'const liveUrl ='));
  const translate = ({id, message}) => locale.startsWith('tr') ? translations[id]?.[0] ?? message : message;
  const calls = [];
  const toastManager = {add: message => calls.push(['toast', message.title])};
  const preview = {
    location: {set href(href) { calls.push(['navigate', href]); }},
    focus: () => calls.push(['focus']),
    close: () => calls.push(['close']),
  };
  const loading = value => calls.push(['loading', value]);
  const handler = runInNewContext([
    getFunction('openSignedContentPreview'), declaration, handlerName,
  ].filter(Boolean).join('\n'), {
    item: {id: 'draft', collection: 'posts'}, collection: 'posts',
    slug: 'example', urlPatterns: {posts: '/posts/{slug}'}, urlPattern: '/posts/{slug}',
    basePath: '', i18n: undefined, manifest: undefined, entry: {slug: 'example'},
    room: null, saveInFlightRef: {current: save}, onPreviewNotSaved: () => calls.push(['unsaved']),
    flushPendingAutosave: () => calls.push(['flush']), setIsLoadingPreview: loading, setPreviewing: loading,
    URL, window: {location: {href: 'https://example.test/_emdash/admin/'}}, _t3: translate, _t: translate,
    uiLocale: locale, display: {locale}, previewToastManager: toastManager, toastManager,
    getPreviewUrl: async () => { calls.push(['request']); return url && {url}; },
    openBlankPreviewWindow: () => { calls.push(['open']); return blocked ? null : {created, preview}; },
    openPreviewWindow: href => calls.push(['navigate', href]),
    contentUrl: () => '/posts/example',
  });
  return {handler, calls};
}

test('Editor and calendar open a tab on click and navigate to the signed preview', async () => {
  const url = '/posts/example?_preview=signed';
  for (const type of ['editor', 'calendar']) {
    const {handler, calls} = previewHandler(type, {url});
    const pending = handler();
    assert.deepEqual(calls[0], ['open'], type);
    await pending;
    assert.deepEqual(calls.slice(-3), [['navigate', 'https://example.test' + url], ['focus'], ['loading', false]], type);
  }
});

test('Failed signing clears loading and does not navigate to the published post', async () => {
  for (const [type, created, url] of [['editor', true], ['calendar', false, '/posts/example']]) {
    const {handler, calls} = previewHandler(type, {created, url, locale: 'tr-TR'});
    await handler();
    assert.ok(!calls.some(([kind]) => kind === 'navigate'), type);
    assert.equal(calls.some(([kind]) => kind === 'close'), created, type);
    assert.ok(calls.some(([kind, title]) => kind === 'toast' && title === 'Önizleme bağlantısı alınamadı'));
    assert.deepEqual(calls.at(-1), ['loading', false]);
  }
});

test('Blocked popups and failed saves do not request a preview URL', async () => {
  const blocked = previewHandler('calendar', {blocked: true});
  await blocked.handler();
  assert.deepEqual(blocked.calls, [['open'], ['toast', 'Preview tab could not open']]);

  const unsaved = previewHandler('editor', {save: Promise.reject(new Error('Could not save'))});
  await unsaved.handler();
  assert.ok(unsaved.calls.some(([kind]) => kind === 'unsaved'));
  assert.ok(unsaved.calls.some(([kind]) => kind === 'close'));
  assert.ok(!unsaved.calls.some(([kind]) => kind === 'request'));
  assert.deepEqual(unsaved.calls.at(-1), ['loading', false]);
});

test('Editing settings reports its expanded state', () => {
  const render = runInNewContext(getFunction('SettingsPanelToggle') + '\nSettingsPanelToggle', {
    jsx: (_element, props) => props, Button: 'button', PanelToggleIcon: 'svg',
    useLingui: () => ({_: ({message}) => message}),
  });
  for (const open of [false, true]) {
    const result = render({open, controls: 'editor-settings'});
    assert.equal(result['aria-expanded'], open);
    assert.equal(result['aria-controls'], 'editor-settings');
  }
});

function widgets(name, canManage, language) {
  const declarations = source.statements.filter(node => ts.isVariableStatement(node) &&
    node.declarationList.declarations.some(item => ['starterWidgetPlacements', 'starterThemeWidgetQuery'].includes(item.name.getText(source))));
  const functions = ['starterThemeWidgetRequest', 'starterWidgetCopy', 'StarterThemeWidgetRow', 'StarterWidgetDefaults'].map(getFunction);
  const render = runInNewContext([...declarations.map(node => node.getText(source)), ...functions,
    'StarterWidgetDefaults'].join('\n'), {
    jsx, jsxs, React$1: {useId, useState},
    useQuery: () => ({data: {items: {footerCredit: {visible: false}}, canManage, canManageSettings: canManage}}),
    useQueryClient: () => ({}), useMutation: () => ({}),
    useLingui: () => ({_: ({id, message}) => language === 'tr' ? translations[id]?.[0] ?? message : message}),
    Button: props => jsx('button', props),
    Link$1: ({to, params, search, ...props}) => jsx('a', {...props, href: '/_emdash/admin' + to.replace('$name', params?.name)}),
  });
  return renderToStaticMarkup(jsx(render, {name}));
}

test('Widget controls use the actual theme placements and permissions in both admin languages', () => {
  const english = widgets('footer', true, 'en');
  assert.match(english, /aria-label="Site identity · Edit" href="\/_emdash\/admin\/settings\/general"/);
  assert.match(english, /aria-label="Footer navigation · Edit" href="\/_emdash\/admin\/menus\/footer"/);
  assert.match(english, /data-widget-action="restore" aria-label="Copyright text · Show"/);
  const turkish = widgets('sidebar', true, 'tr');
  assert.match(turkish, /<strong>Site kimliği<\/strong>/);
  assert.match(turkish, /aria-label="Kenar çubuğu menüsü · Düzenle" href="\/_emdash\/admin\/menus\/sidebar"/);
  assert.match(turkish, /aria-label="Üst menü \(mobil\) · Düzenle" href="\/_emdash\/admin\/menus\/primary"/);
  assert.doesNotMatch(widgets('sidebar', false, 'tr'), /data-widget-action/);
});

test('The adapted native admin script parses without errors', () => {
  assert.deepEqual(source.parseDiagnostics, []);
});

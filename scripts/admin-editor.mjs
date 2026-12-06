import {fileURLToPath} from 'node:url';

const stylesheet = fileURLToPath(new URL('./admin-editor.css', import.meta.url)).replaceAll('\\', '/');

export function adaptStarterEditor(source) {
  let code = source;
  function replaceFrom(scope, from, to) {
    const start = code.indexOf(scope);
    const index = start < 0 ? -1 : code.indexOf(from, start);
    if (index < 0) throw new Error('EmDash editor integration changed: ' + scope);
    code = code.slice(0, index) + to + code.slice(index + from.length);
  }

  function replacePreviewHandler(scope, handler, next, replacement) {
    const component = code.indexOf(scope);
    const start = component < 0 ? -1 : code.indexOf(handler, component);
    const end = start < 0 ? -1 : code.indexOf(next, start);
    if (end < 0 || !code.slice(start, end).includes('getPreviewUrl(')) {
      throw new Error('EmDash preview integration changed: ' + scope);
    }
    code = code.slice(0, start) + replacement + '\n\t' + code.slice(end);
  }

  replaceFrom('function EditorFooter(', 'words: storage.words(),', 'words: storage?.words() ?? 0,');
  replaceFrom('function EditorFooter(', 'characters: storage.characters(),', 'characters: storage?.characters() ?? 0,');
  const readAlignment = 'editor.view.dom.ownerDocument.defaultView?.getComputedStyle(editor.view.dom).direction';
  replaceFrom('const defaultAlignment = ' + readAlignment, 'const defaultAlignment = ' + readAlignment, `
    const alignmentRoot = editor.isInitialized && !editor.isDestroyed ? editor.view.dom : null;
    const defaultAlignment = alignmentRoot?.ownerDocument.defaultView?.getComputedStyle(alignmentRoot).direction`);
  replaceFrom('function SettingsPanelToggle(', '"aria-controls": controls,', '"aria-controls": controls, "aria-expanded": open,');
  replaceFrom('function PreviewButton(', 'onClick: onPreview,', '"data-ecms-preview": "", onClick: onPreview,');
  replaceFrom('function ContentEditor(', 'const { locale: uiLocale } = useLocale();',
    'const { locale: uiLocale } = useLocale();\n\tconst previewToastManager = useKumoToastManager();');
  replacePreviewHandler('function ContentEditor(', 'const handlePreview =', 'const [refusedRoomChange', `const handlePreview = () => {
    if (!item?.id) return;
    return openSignedContentPreview(collection, item.id, {
      translate: _t3, toastManager: previewToastManager, setLoading: setIsLoadingPreview,
      onNotSaved: onPreviewNotSaved,
      prepare: () => {
        flushPendingAutosave();
        return room ? room.whenCovered({save: false}) : saveInFlightRef.current;
      },
    });
  };`);
  replacePreviewHandler('function CalendarEntryPanelContent(', 'const openPreview =', 'const liveUrl =', `
  const openPreview = () => openSignedContentPreview(item.collection, item.id, {
    translate: _t, toastManager, setLoading: setPreviewing,
  });`);

  const start = code.indexOf('function openPreviewWindow(');
  const end = code.indexOf('\n}', start);
  if (start < 0 || end < 0) throw new Error('EmDash preview window helper changed.');
  code = code.slice(0, start) + `async function openSignedContentPreview(collection, id, {
  translate, toastManager, setLoading, prepare, onNotSaved,
}) {
  const opened = openBlankPreviewWindow(collection, id);
  if (!opened) {
    toastManager.add({
      title: translate({id: 'ecms.preview.blocked', message: 'Preview tab could not open'}),
      description: translate({id: 'ecms.preview.allow', message: 'Allow pop-ups in your browser and try again.'}),
      variant: 'error',
    });
    return;
  }

  const closeNewTab = () => { if (opened.created) opened.preview.close(); };
  setLoading(true);
  try {
    if (prepare) {
      try {
        await prepare();
      } catch {
        closeNewTab();
        onNotSaved?.();
        return;
      }
    }
    const result = await getPreviewUrl(collection, id);
    const signed = result?.url && new URL(result.url, window.location.href);
    if (!signed || !['https:', 'http:'].includes(signed.protocol) || !signed.searchParams.get('_preview')) {
      throw new Error('No signed preview URL');
    }
    opened.preview.location.href = signed.href;
    opened.preview.focus();
  } catch {
    closeNewTab();
    toastManager.add({
      title: translate({id: 'ecms.preview.unavailable', message: 'Preview link could not be retrieved'}),
      description: translate({id: 'ecms.preview.retry', message: 'Try again in a moment.'}),
      variant: 'error',
    });
  } finally {
    setLoading(false);
  }
}` + code.slice(end + 2);

  return `import ${JSON.stringify(stylesheet)};\n${code}`;
}

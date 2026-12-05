const key = 'ecms.setup';

export function readSetupDraft() {
  try {
    const value = JSON.parse(sessionStorage.getItem(key) ?? '{}');
    return {
      title: typeof value.title === 'string' ? value.title : undefined,
      tagline: typeof value.tagline === 'string' ? value.tagline : undefined,
      choice: ['sample', 'empty', 'import'].includes(value.choice) ? value.choice : undefined,
      review: value.review === true,
      locked: value.locked === true,
      step: value.step === 'admin' ? 'admin' : 'site',
    };
  } catch {
    return {};
  }
}

export function writeSetupDraft(changes) {
  try {
    sessionStorage.setItem(key, JSON.stringify({...readSetupDraft(), ...changes}));
  } catch {
    // Setup can still finish in a browser without storage.
  }
}

export function clearSetupDraft() {
  try {
    sessionStorage.removeItem(key);
  } catch {}
}

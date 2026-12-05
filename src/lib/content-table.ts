export function enhanceContentTables(root: HTMLElement, label: string) {
  const tables = root.querySelectorAll<HTMLTableElement>('table');
  if (!tables.length) return;

  const observer = new ResizeObserver(entries => {
    for (const {target} of entries) {
      const region = target instanceof HTMLTableElement ? target.parentElement : target;
      if (!(region instanceof HTMLElement)) continue;
      if (region.scrollWidth > region.clientWidth) region.tabIndex = 0;
      else region.removeAttribute('tabindex');
    }
  });
  tables.forEach((table, index) => {
    const nativeRegion = table.parentElement?.matches('.emdash-table-wrapper') ? table.parentElement : null;
    const region = nativeRegion ?? document.createElement('div');
    table.classList.add('tn-table');
    region.classList.add('content-table-scroll');
    region.setAttribute('role', 'region');
    region.setAttribute('aria-label', table.caption?.textContent?.trim() || `${label} ${index + 1}`);
    if (!nativeRegion) {
      table.before(region);
      region.append(table);
    }
    observer.observe(region);
    observer.observe(table);
  });
}

const eagerImport = 'import { BlockRenderer, isSafePluginPagePath, normalizePluginPagePath } from "@emdash-cms/blocks";';

export function deferEmDashPluginBlocks() {
  return {
    name: 'emdash-plugin-blocks-on-demand',
    enforce: 'pre',
    transform(code, id) {
      const file = id.split('?')[0].replaceAll('\\', '/');
      if (!/\/@emdash-cms\/admin\/dist\/App-[^/.]+\.js$/.test(file) || !code.includes(eagerImport)) return;
      return {
        code: code.replace(eagerImport, `import { isSafePluginPagePath, normalizePluginPagePath } from "@emdash-cms/blocks/server";
import { lazy as lazyPluginBlocks, Suspense as PluginBlocksSuspense } from "react";
const LazyBlockRenderer = lazyPluginBlocks(async () => ({ default: (await import("@emdash-cms/blocks")).BlockRenderer }));
function BlockRenderer(props) {
  return jsx(PluginBlocksSuspense, { fallback: null, children: jsx(LazyBlockRenderer, props) });
}`),
        map: null,
      };
    },
  };
}

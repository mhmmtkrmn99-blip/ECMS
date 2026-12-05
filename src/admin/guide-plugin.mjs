import {fileURLToPath} from 'node:url';
import {definePlugin} from 'emdash';

const source = (file) => fileURLToPath(new URL(file, import.meta.url)).replaceAll('\\', '/');
export const guidePlugin = {
  id: 'ecms-guide',
  version: '1.0.0',
  format: 'native',
  entrypoint: source('./guide-plugin.mjs'),
  adminEntry: source('./guide.tsx'),
  componentsEntry: source('../components/editor-blocks.ts'),
};

export function createPlugin() {
  return definePlugin({
    id: guidePlugin.id,
    version: guidePlugin.version,
    displayName: 'ECMS',
    admin: {
      entry: guidePlugin.adminEntry,
      pages: [{path: '/intro', label: 'Site guide', icon: 'book-open'}],
      widgets: [{id: 'guide', title: 'Site guide', size: 'full'}],
      portableTextBlocks: [
        {
          type: 'ecmsQuestion',
          label: 'Question and answer',
          description: 'Add a question with an answer written by the editor.',
            category: 'ECMS blocks',
          icon: 'help-circle',
          fields: [
            {type: 'text_input', action_id: 'question', label: 'Question'},
            {type: 'text_input', action_id: 'answer', label: 'Answer', multiline: true},
          ],
        },
        {
          type: 'ecmsCallout',
          label: 'Callout',
          description: 'Highlight a note inside the article.',
            category: 'ECMS blocks',
          icon: 'info',
          fields: [
            {type: 'text_input', action_id: 'heading', label: 'Heading'},
            {type: 'text_input', action_id: 'body', label: 'Note', multiline: true},
          ],
        },
      ],
    },
  });
}

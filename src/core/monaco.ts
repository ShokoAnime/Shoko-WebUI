// Keep this file listed in `sideEffects` in package.json: without that the build drops it, and the editor is then
// loaded from a CDN instead of being bundled.
import { loader } from '@monaco-editor/react';
import * as monaco from 'monaco-editor/editor/editor.api';
// oxlint-disable-next-line import/default -- the Vite ?worker import has no default export in the type declarations
import editorWorker from 'monaco-editor/editor/editor.worker?worker';
// oxlint-disable-next-line import/default -- as above
import jsonWorker from 'monaco-editor/languages/features/json/json.worker?worker';

import 'monaco-editor/features/register.all';
// Only the languages in `UiDefinitionType['codeLanguage']`, to keep the bundle small.
import 'monaco-editor/languages/definitions/csharp/register';
import 'monaco-editor/languages/definitions/ini/register';
import 'monaco-editor/languages/definitions/java/register';
import 'monaco-editor/languages/definitions/javascript/register';
import 'monaco-editor/languages/definitions/lua/register';
import 'monaco-editor/languages/definitions/python/register';
import 'monaco-editor/languages/definitions/typescript/register';
import 'monaco-editor/languages/definitions/xml/register';
import 'monaco-editor/languages/definitions/yaml/register';
import 'monaco-editor/languages/features/json/register';

// oxlint-disable-next-line no-restricted-globals -- MonacoEnvironment must be assigned on the global scope for the editor loader
self.MonacoEnvironment = {
  getWorker(_, label) {
    // oxlint-disable-next-line new-cap -- the ?worker import generates a lowercase-named constructor
    return label === 'json' ? new jsonWorker() : new editorWorker();
  },
};

loader.config({ monaco });

import { useRef } from 'react';
import { Editor } from '@monaco-editor/react';

// To import custom monaco config
import '@/core/monaco';

type Props = {
  language: string;
  onChange: (value: string) => void;
  value: string;
  autoFormatOnLoad?: boolean;
  readOnly?: boolean;
};

const CodeEditor = ({ autoFormatOnLoad = false, language, onChange, readOnly = false, value }: Props) => {
  const isFormatting = useRef(false);

  return (
    <Editor
      defaultLanguage={language}
      onChange={(nextValue, event) => {
        // Formatting on load is not an edit: the user has not changed anything yet.
        // Nor is a flush: a new `value` for a read-only editor, reported to the previous render's `onChange`.
        if (!isFormatting.current && !event.isFlush) onChange(nextValue ?? '');
      }}
      onMount={(editor) => {
        if (!autoFormatOnLoad) return;
        // Formatting providers register asynchronously, so a format right at mount can find none.
        const timer = setTimeout(() => {
          isFormatting.current = true;
          editor.getAction('editor.action.formatDocument')?.run()
            .catch(console.error)
            .finally(() => {
              isFormatting.current = false;
            });
        }, 300);
        editor.onDidDispose(() => clearTimeout(timer));
      }}
      options={{ readOnly }}
      theme="vs-dark"
      value={value}
    />
  );
};

export default CodeEditor;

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

const CodeEditor = ({ autoFormatOnLoad = false, language, onChange, readOnly = false, value }: Props) => (
  <Editor
    defaultLanguage={language}
    onChange={nextValue => onChange(nextValue ?? '')}
    onMount={(editor) => {
      // Formatting providers register asynchronously, so a format right at mount can find none.
      if (autoFormatOnLoad) {
        setTimeout(() => {
          editor.getAction('editor.action.formatDocument')?.run().catch(console.error);
        }, 300);
      }
    }}
    options={{ readOnly }}
    theme="vs-dark"
    value={value}
  />
);

export default CodeEditor;

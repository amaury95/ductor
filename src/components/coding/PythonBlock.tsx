import { python } from "@codemirror/lang-python";
import { vscodeDark, vscodeLight } from "@uiw/codemirror-theme-vscode";
import CodeMirror from "@uiw/react-codemirror";

import { useDark } from "@/hooks/useTheme";

const extensions = [python()];

/** Python to read, in the colors of the editor. */
export default function PythonBlock({ code }: { code: string }) {
  return (
    <CodeMirror
      readOnly
      basicSetup={{
        foldGutter: false,
        highlightActiveLine: false,
        highlightActiveLineGutter: false,
      }}
      className="overflow-hidden rounded-xl border border-separator text-sm"
      editable={false}
      extensions={extensions}
      theme={useDark() ? vscodeDark : vscodeLight}
      value={code}
    />
  );
}

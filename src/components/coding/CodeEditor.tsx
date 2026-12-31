import { python } from "@codemirror/lang-python";
import { indentUnit } from "@codemirror/language";
import { EditorState } from "@codemirror/state";
import { vscodeDark, vscodeLight } from "@uiw/codemirror-theme-vscode";
import CodeMirror from "@uiw/react-codemirror";

import { useDark } from "@/hooks/useTheme";

/** Learners write the code themselves: text can't be pasted or dropped in. */
const noPaste = EditorState.transactionFilter.of((transaction) =>
  transaction.isUserEvent("input.paste") ||
  transaction.isUserEvent("input.drop")
    ? []
    : transaction,
);

const extensions = [python(), indentUnit.of("    "), noPaste];

/** A Python editor that looks like VS Code, without suggestions. */
export default function CodeEditor({
  value,
  onChange,
  onBlur,
}: {
  value: string;
  onChange: (code: string) => void;
  onBlur: () => void;
}) {
  return (
    <CodeMirror
      aria-label="Your code"
      basicSetup={{ autocompletion: false }}
      className="h-full text-[0.9375rem]"
      extensions={extensions}
      height="100%"
      theme={useDark() ? vscodeDark : vscodeLight}
      value={value}
      onBlur={onBlur}
      onChange={onChange}
    />
  );
}

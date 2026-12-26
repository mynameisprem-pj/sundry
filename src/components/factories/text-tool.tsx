"use client";

import { RefreshCw } from "lucide-react";
import { useState } from "react";
import {
  Actions,
  AreaField,
  Button,
  CopyButton,
  defaultsOf,
  ErrorNote,
  OptionsForm,
  SaveTextButton,
  Split,
  useIncomingText,
  useJob,
  type Options,
  type Values,
} from "@/components/kit";

interface TextToolConfig<T extends Options> {
  /** Leave out for generators, which have no input box. */
  input?: { label?: string; placeholder?: string; sample: string };
  options?: T;
  transform: (text: string, values: Values<T>) => string | Promise<string>;
  outputLabel?: string;
  fileName?: string;
  mono?: boolean;
}

/** Text in, text out, updated as you type. */
export function createTextTool<const T extends Options = Record<never, never>>(config: TextToolConfig<T>) {
  const options = (config.options ?? {}) as T;
  const hasOptions = Object.keys(options).length > 0;

  return function TextTool() {
    const [text, setText] = useIncomingText();
    const [values, setValues] = useState(() => defaultsOf(options));
    const [round, setRound] = useState(0);
    const { data, error } = useJob(
      () => (config.input && !text ? "" : config.transform(text, values)),
      [text, values, round],
    );
    const output = data ?? "";

    const result = (
      <div className="stack">
        {error ? <ErrorNote>{error}</ErrorNote> : null}
        <AreaField label={config.outputLabel ?? "Result"} value={output} mono={config.mono} rows={12} />
        <Actions>
          <CopyButton text={output} variant="primary" />
          {!config.input && (
            <Button onClick={() => setRound(round + 1)}>
              <RefreshCw aria-hidden />
              Make another
            </Button>
          )}
          <SaveTextButton text={output} name={config.fileName ?? "result.txt"} />
        </Actions>
      </div>
    );

    if (!config.input) {
      return (
        <Split>
          {hasOptions && <OptionsForm options={options} values={values} onChange={setValues} />}
          {result}
        </Split>
      );
    }
    const { label = "Your text", placeholder = "Type or paste here", sample } = config.input;
    return (
      <div className="stack">
        {hasOptions && <OptionsForm options={options} values={values} onChange={setValues} />}
        <Split>
          <div className="stack">
            <AreaField label={label} value={text} onChange={setText} placeholder={placeholder} mono={config.mono} rows={12} />
            <Actions>
              {text ? <Button onClick={() => setText("")}>Clear</Button> : <Button onClick={() => setText(sample)}>Try an example</Button>}
            </Actions>
          </div>
          {result}
        </Split>
      </div>
    );
  };
}

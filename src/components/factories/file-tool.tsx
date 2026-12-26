"use client";

import { useState, type ReactNode } from "react";
import {
  AreaField,
  Button,
  CopyButton,
  defaultsOf,
  ErrorNote,
  FileDrop,
  FileList,
  messageOf,
  Note,
  OptionsForm,
  Outputs,
  Progress,
  SaveTextButton,
  Actions,
  type Options,
  type Values,
} from "@/components/kit";
import type { Output } from "@/lib/files";

export type Report = (label: string, value?: number) => void;

interface FileToolConfig<T extends Options> {
  accept?: string;
  multiple?: boolean;
  /** The order of files matters, so let people change it. */
  ordered?: boolean;
  options?: T;
  /** The button, such as "Merge PDFs". */
  action: string;
  /** Do the work. Return files, or a string to show as text. */
  run: (files: File[], values: Values<T>, report: Report) => Promise<Output[] | string>;
  compareSize?: boolean;
  dropLabel?: string;
  note?: ReactNode;
  minFiles?: number;
}

/** Files in, a button to press, files or text out. For work too heavy to redo on every change. */
export function createFileTool<const T extends Options = Record<never, never>>(config: FileToolConfig<T>) {
  const options = (config.options ?? {}) as T;
  const minimum = config.minFiles ?? 1;

  return function FileTool() {
    const [files, setFiles] = useState<File[]>([]);
    const [values, setValues] = useState(() => defaultsOf(options));
    const [progress, setProgress] = useState<{ label: string; value?: number } | null>(null);
    const [error, setError] = useState("");
    const [result, setResult] = useState<{ made: Output[] | string; before: number } | null>(null);

    function changeFiles(next: File[]) {
      setFiles(next);
      setResult(null);
      setError("");
    }

    async function start() {
      setError("");
      setResult(null);
      setProgress({ label: "Working" });
      try {
        const made = await config.run(files, values, (label, value) => setProgress({ label, value }));
        setResult({ made, before: files.reduce((sum, file) => sum + file.size, 0) });
      } catch (problem) {
        setError(messageOf(problem));
      } finally {
        setProgress(null);
      }
    }

    return (
      <div className="stack narrow">
        {files.length > 0 && <FileList files={files} onChange={changeFiles} ordered={config.ordered} />}
        {(files.length === 0 || config.multiple) && (
          <FileDrop
            accept={config.accept}
            multiple={config.multiple}
            compact={files.length > 0}
            label={files.length ? "Add more" : config.dropLabel}
            onFiles={(added) => changeFiles(config.multiple ? [...files, ...added] : added)}
          />
        )}
        {files.length > 0 && (
          <>
            <OptionsForm
              options={options}
              values={values}
              onChange={(next) => {
                setValues(next);
                setResult(null);
              }}
            />
            {!result && !progress && (
              <Button variant="primary" className="wide" disabled={files.length < minimum} onClick={start}>
                {files.length < minimum ? `Add at least ${minimum} files` : config.action}
              </Button>
            )}
          </>
        )}
        {progress && <Progress {...progress} />}
        {error && <ErrorNote>{error}</ErrorNote>}
        {result &&
          (typeof result.made === "string" ? (
            <div className="stack" data-testid="outputs">
              <AreaField label="Result" value={result.made} rows={14} />
              <Actions>
                <CopyButton text={result.made} variant="primary" />
                <SaveTextButton text={result.made} name="result.txt" />
              </Actions>
            </div>
          ) : (
            <Outputs outputs={result.made} before={config.compareSize ? result.before : undefined} />
          ))}
        {config.note && <Note>{config.note}</Note>}
      </div>
    );
  };
}

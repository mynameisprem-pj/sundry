"use client";

import { useState } from "react";
import {
  Button,
  defaultsOf,
  ErrorNote,
  FileDrop,
  FileList,
  messageOf,
  OptionsForm,
  Outputs,
  Progress,
  Split,
  useJob,
  type Options,
  type Values,
} from "@/components/kit";
import { extensionFor, renamed, type Output } from "@/lib/files";
import { heightOf, loadImage, sameFormat, toBlob, widthOf } from "@/lib/image";

export interface Picture {
  file: File;
  image: HTMLImageElement;
  width: number;
  height: number;
}

type Processed = HTMLCanvasElement | Blob | Output[];

interface ImageToolConfig<T extends Options> {
  options?: T;
  /** Added to the file name, as in photo-cropped.png. */
  suffix: string;
  accept?: string;
  /** Fill in options from the first picture, such as its width. */
  init?: (picture: Picture) => Partial<Values<T>>;
  process: (picture: Picture, values: Values<T>) => Processed | Promise<Processed>;
  /** Always save as this type instead of the original one. */
  type?: string;
  /** Show the before and after size. */
  compareSize?: boolean;
}

export const IMAGE_ACCEPT = "image/*,.heic,.heif";

/** Pictures in, pictures out. Handles many at once and redraws as options change. */
export function createImageTool<const T extends Options = Record<never, never>>(config: ImageToolConfig<T>) {
  const options = (config.options ?? {}) as T;

  return function ImageTool() {
    const [pictures, setPictures] = useState<Picture[]>([]);
    const [values, setValues] = useState(() => defaultsOf(options));
    const [opening, setOpening] = useState(false);
    const [openError, setOpenError] = useState("");

    async function add(files: File[]) {
      setOpening(true);
      setOpenError("");
      const opened: Picture[] = [];
      for (const file of files) {
        try {
          const image = await loadImage(file);
          opened.push({ file, image, width: widthOf(image), height: heightOf(image) });
        } catch (error) {
          setOpenError(`${file.name}: ${messageOf(error)}`);
        }
      }
      if (!pictures.length && opened[0] && config.init) setValues((current) => ({ ...current, ...config.init!(opened[0]) }));
      setPictures((current) => [...current, ...opened]);
      setOpening(false);
    }

    const { data, error, busy } = useJob(
      async () => {
        const outputs: Output[] = [];
        for (const picture of pictures) {
          const made = await config.process(picture, values);
          if (Array.isArray(made)) {
            outputs.push(...made);
            continue;
          }
          const blob = made instanceof Blob ? made : await toBlob(made, config.type ?? sameFormat(picture.file));
          outputs.push({ name: renamed(picture.file.name, config.suffix, extensionFor(blob.type)), blob });
        }
        return outputs;
      },
      [pictures, values],
      120,
    );

    if (!pictures.length) {
      return (
        <div className="stack">
          <FileDrop accept={config.accept ?? IMAGE_ACCEPT} multiple onFiles={add} label="Choose pictures" />
          {opening && <Progress label="Opening" />}
          {openError && <ErrorNote>{openError}</ErrorNote>}
        </div>
      );
    }

    return (
      <Split>
        <div className="stack">
          <OptionsForm options={options} values={values} onChange={setValues} />
          <FileList
            files={pictures.map((picture) => picture.file)}
            onChange={(files) => setPictures(pictures.filter((picture) => files.includes(picture.file)))}
          />
          <FileDrop accept={config.accept ?? IMAGE_ACCEPT} multiple onFiles={add} label="Add more" compact />
          <Button variant="quiet" onClick={() => setPictures([])}>
            Start over
          </Button>
        </div>
        <div className="stack">
          {openError && <ErrorNote>{openError}</ErrorNote>}
          {error && <ErrorNote>{error}</ErrorNote>}
          {busy && !data && <Progress label="Working" />}
          <Outputs outputs={data ?? []} before={config.compareSize ? pictures.reduce((sum, { file }) => sum + file.size, 0) : undefined} />
        </div>
      </Split>
    );
  };
}

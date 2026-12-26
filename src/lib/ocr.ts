export const ocrLanguages = {
  eng: "English",
  hin: "Hindi",
  ben: "Bengali",
  tam: "Tamil",
  tel: "Telugu",
  mar: "Marathi",
  guj: "Gujarati",
  urd: "Urdu",
  nep: "Nepali",
  spa: "Spanish",
  fra: "French",
  deu: "German",
  ita: "Italian",
  por: "Portuguese",
  rus: "Russian",
  ara: "Arabic",
  chi_sim: "Chinese (simplified)",
  jpn: "Japanese",
  kor: "Korean",
};

export type OcrLanguage = keyof typeof ocrLanguages;

export async function recognise(image: HTMLCanvasElement, language: OcrLanguage, onProgress: (value: number) => void): Promise<string> {
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker(language, 1, {
    workerPath: "/vendor/tesseract/worker.min.js",
    corePath: "/vendor/tesseract",
    // English is served by this site. The others come from the library's default host.
    ...(language === "eng" && { langPath: "/vendor/tesseract" }),
    logger: ({ status, progress }) => status === "recognizing text" && onProgress(progress),
  }).catch(() => {
    throw new Error("The text reader did not load. Check your connection and try again.");
  });
  try {
    const { data } = await worker.recognize(image);
    return data.text;
  } finally {
    await worker.terminate();
  }
}

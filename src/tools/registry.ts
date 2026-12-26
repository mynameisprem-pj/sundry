import { categories } from "./categories";
import type { CategoryId, Tool, ToolEntry } from "./types";
import { audioTools } from "./audio";
import { calculateTools } from "./calculate";
import { convertTools } from "./convert";
import { developerTools } from "./developer";
import { everydayTools } from "./everyday";
import { filesTools } from "./files";
import { imageTools } from "./image";
import { pdfTools } from "./pdf";
import { privacyTools } from "./privacy";
import { textTools } from "./text";
import { videoTools } from "./video";

const byCategory: Record<CategoryId, ToolEntry[]> = {
  image: imageTools,
  pdf: pdfTools,
  video: videoTools,
  audio: audioTools,
  text: textTools,
  files: filesTools,
  calculate: calculateTools,
  convert: convertTools,
  everyday: everydayTools,
  privacy: privacyTools,
  developer: developerTools,
};

export const tools: Tool[] = categories.flatMap(({ id }) =>
  byCategory[id].map((entry) => ({ ...entry, category: id })),
);

const bySlug = new Map(tools.map((tool) => [tool.slug, tool]));

export const getTool = (slug: string) => bySlug.get(slug);
export const getCategory = (id: string) => categories.find((category) => category.id === id);
export const toolsIn = (id: CategoryId) => tools.filter((tool) => tool.category === id);

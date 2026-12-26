/**
 * Carries a file or text from the search box to the tool the person picks,
 * so they never have to add the same thing twice. Lives in memory only.
 */
let files: File[] = [];
let text = "";

export function handOff(next: { files?: File[]; text?: string }) {
  files = next.files ?? [];
  text = next.text ?? "";
}

export const peekFiles = () => files;
export const peekText = () => text;
export const clearHandoff = () => handOff({});

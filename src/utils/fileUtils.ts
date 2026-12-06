export const MAX_IMAGE_SIZE = 2 * 1024 * 1024;
export const MAX_ATTACHMENT_SIZE = 3 * 1024 * 1024;

export interface LocalFilePreview {
  name: string;
  type: string;
  url: string;
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Unable to preview this file."));
    reader.onerror = () => reject(new Error("Unable to read this file."));
    reader.readAsDataURL(file);
  });
}

export async function readFiles(files: FileList | File[]): Promise<LocalFilePreview[]> {
  return Promise.all(Array.from(files).map(async (file) => ({
    name: file.name,
    type: file.type || "application/octet-stream",
    url: await readFileAsDataUrl(file),
  })));
}

export function fileSizeLabel(bytes: number): string {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const UPLOAD_ACCEPT = ".pdf,.txt,.md";

const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;

export function validateUpload(file: File): string | undefined {
  const name = file.name.toLowerCase();
  if (!UPLOAD_ACCEPT.split(",").some((extension) => name.endsWith(extension))) {
    return "Unsupported file type. Choose a .pdf, .txt or .md file.";
  }
  if (file.size === 0) return "This file is empty. Choose a file that contains text.";
  if (file.size > MAX_UPLOAD_BYTES) return "This file is larger than the 20 MB limit. Choose a smaller file.";
}

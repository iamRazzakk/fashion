import { baseURL } from "./BaseURL";

export const getImageUrl = (imagePath?: string): string => {
  if (!imagePath) return "";
  if (
    imagePath.startsWith("http://") ||
    imagePath.startsWith("https://") ||
    imagePath.startsWith("blob:") ||
    imagePath.startsWith("data:")
  ) {
    return imagePath;
  }
  if (
    imagePath.startsWith("/image/") ||
    imagePath.startsWith("/images/") ||
    imagePath.startsWith("/uploads/") ||
    imagePath.startsWith("/documents/")
  ) {
    return `${baseURL}${imagePath}`;
  }
  return `${baseURL}/${imagePath.replace(/^\/+/, "")}`;
};

export interface ProcessedImage {
  originalUrl: string;
  generatedUrl: string | null;
  prompt: string;
}

export interface ImageDimension {
  width: number;
  height: number;
}

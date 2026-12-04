const MAX_EDGE = 2000;

export type Picture = {
  canvas: HTMLCanvasElement;
  name: string;
};

export async function pictureFromBlob(blob: Blob, name: string): Promise<Picture> {
  const bitmap = await createImageBitmap(blob, { imageOrientation: "from-image" });
  try {
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Could not draw the picture");
    }
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(bitmap, 0, 0, width, height);
    return { canvas, name };
  } finally {
    bitmap.close();
  }
}

export function pictureFromCanvas(canvas: HTMLCanvasElement, name: string): Picture {
  return { canvas, name };
}

export async function pictureFromDataUrl(dataUrl: string, name: string): Promise<Picture> {
  const response = await fetch(dataUrl);
  const blob = await response.blob();
  return pictureFromBlob(blob, name);
}

export function svgDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function pictureFromSvg(svg: string, name: string): Promise<Picture> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 900;
      const context = canvas.getContext("2d");
      if (!context) {
        reject(new Error("Could not draw the picture"));
        return;
      }
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      resolve(pictureFromCanvas(canvas, name));
    };
    image.onerror = () => {
      reject(new Error("Could not draw the picture"));
    };
    image.src = svgDataUrl(svg);
  });
}

export function pictureDataUrl(picture: Picture): string {
  return picture.canvas.toDataURL("image/jpeg", 0.85);
}

export function pictureBlob(picture: Picture): Promise<Blob> {
  return canvasToJpegBlob(picture.canvas);
}

export function canvasToJpegBlob(canvas: HTMLCanvasElement, quality = 0.85): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Could not save the picture"));
          return;
        }
        resolve(blob);
      },
      "image/jpeg",
      quality,
    );
  });
}

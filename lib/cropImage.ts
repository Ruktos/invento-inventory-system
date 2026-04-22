export interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

export async function getCroppedImg(imageSrc: string, cropArea: CropArea): Promise<string> {
  const image = await createImage(imageSrc);
  const canvas = document.createElement("canvas");
  const size = 200; // output size px
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.drawImage(
    image,
    cropArea.x, cropArea.y,
    cropArea.width, cropArea.height,
    0, 0,
    size, size
  );

  return canvas.toDataURL("image/jpeg", 0.85);
}

function createImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.addEventListener("load", () => resolve(img));
    img.addEventListener("error", reject);
    img.src = url;
  });
}

export interface CompressedPhotoResult {
  dataUrl: string;
  sizeKB: number;
  width: number;
  height: number;
}

const MAX_TARGET_CHARS = 105000;
const HARD_MAX_CHARS = 145000;

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read the selected image file.'));
    };
    img.src = objectUrl;
  });
}

function encodeAtDimension(
  img: HTMLImageElement,
  maxDimension: number
): CompressedPhotoResult {
  const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Image processing is unavailable in this browser.');
  }
  ctx.drawImage(img, 0, 0, width, height);

  const qualities = [0.78, 0.68, 0.56, 0.44, 0.34];
  let bestDataUrl = '';

  for (const mime of ['image/webp', 'image/jpeg']) {
    for (const quality of qualities) {
      const candidate = canvas.toDataURL(mime, quality);
      if (candidate.startsWith(`data:${mime}`) && candidate.length <= MAX_TARGET_CHARS) {
        bestDataUrl = candidate;
        break;
      }
      if (!bestDataUrl || candidate.length < bestDataUrl.length) {
        bestDataUrl = candidate;
      }
    }
    if (bestDataUrl && bestDataUrl.length <= MAX_TARGET_CHARS) {
      break;
    }
  }

  return {
    dataUrl: bestDataUrl,
    sizeKB: Math.max(1, Math.round((bestDataUrl.length * 3) / 4 / 1024)),
    width,
    height,
  };
}

/**
 * Resizes and compresses a smartphone camera or gallery image on an offscreen canvas
 * so multiple product and color photos fit comfortably under Firestore's 1 MiB document cap.
 */
export async function compressPhonePhoto(file: File): Promise<CompressedPhotoResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }

  const img = await loadImageElement(file);

  let result = encodeAtDimension(img, 640);
  if (result.dataUrl.length > MAX_TARGET_CHARS) {
    result = encodeAtDimension(img, 480);
  }

  if (!result.dataUrl || result.dataUrl.length > HARD_MAX_CHARS) {
    throw new Error(
      'Photo is too detailed after compression. Please pick a smaller or simpler photo.'
    );
  }

  return result;
}

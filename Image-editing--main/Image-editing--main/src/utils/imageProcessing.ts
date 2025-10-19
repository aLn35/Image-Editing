import { pipeline, env } from '@huggingface/transformers';

// Configure transformers.js
env.allowLocalModels = false;
env.useBrowserCache = false;

const MAX_IMAGE_DIMENSION = 1024;

function resizeImageIfNeeded(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement
) {
  let width = image.naturalWidth;
  let height = image.naturalHeight;

  if (width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION) {
    if (width > height) {
      height = Math.round((height * MAX_IMAGE_DIMENSION) / width);
      width = MAX_IMAGE_DIMENSION;
    } else {
      width = Math.round((width * MAX_IMAGE_DIMENSION) / height);
      height = MAX_IMAGE_DIMENSION;
    }

    canvas.width = width;
    canvas.height = height;
    ctx.drawImage(image, 0, 0, width, height);
    return true;
  }

  canvas.width = width;
  canvas.height = height;
  ctx.drawImage(image, 0, 0);
  return false;
}

export const removeBackground = async (imageUrl: string): Promise<string> => {
  try {
    console.log('Starting background removal...');
    
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = imageUrl;
    });

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not get canvas context');

    resizeImageIfNeeded(canvas, ctx, img);

    const imageData = canvas.toDataURL('image/jpeg', 0.8);

    const segmenter = await pipeline(
      'image-segmentation',
      'Xenova/segformer-b0-finetuned-ade-512-512',
      { device: 'webgpu' }
    );

    const result = await segmenter(imageData);

    if (!result || !Array.isArray(result) || result.length === 0 || !result[0].mask) {
      throw new Error('Invalid segmentation result');
    }

    const outputCanvas = document.createElement('canvas');
    outputCanvas.width = canvas.width;
    outputCanvas.height = canvas.height;
    const outputCtx = outputCanvas.getContext('2d');
    if (!outputCtx) throw new Error('Could not get output canvas context');

    outputCtx.drawImage(canvas, 0, 0);

    const outputImageData = outputCtx.getImageData(0, 0, outputCanvas.width, outputCanvas.height);
    const data = outputImageData.data;

    for (let i = 0; i < result[0].mask.data.length; i++) {
      const alpha = Math.round((1 - result[0].mask.data[i]) * 255);
      data[i * 4 + 3] = alpha;
    }

    outputCtx.putImageData(outputImageData, 0, 0);

    return outputCanvas.toDataURL('image/png');
  } catch (error) {
    console.error('Error removing background:', error);
    throw error;
  }
};

export const applyGaussianBlur = async (imageUrl: string, strength: number = 5): Promise<string> => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = imageUrl;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  canvas.width = img.width;
  canvas.height = img.height;
  ctx.drawImage(img, 0, 0);

  ctx.filter = `blur(${strength}px)`;
  ctx.drawImage(canvas, 0, 0);

  return canvas.toDataURL('image/png');
};

export const applyContrast = async (imageUrl: string, contrast: number = 1.2): Promise<string> => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = imageUrl;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  canvas.width = img.width;
  canvas.height = img.height;
  ctx.filter = `contrast(${contrast * 100}%)`;
  ctx.drawImage(img, 0, 0);

  return canvas.toDataURL('image/png');
};

export const applyBrightness = async (imageUrl: string, brightness: number = 1.2): Promise<string> => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = imageUrl;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  canvas.width = img.width;
  canvas.height = img.height;
  ctx.filter = `brightness(${brightness * 100}%)`;
  ctx.drawImage(img, 0, 0);

  return canvas.toDataURL('image/png');
};

export const applySaturation = async (imageUrl: string, saturation: number = 1.2): Promise<string> => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = imageUrl;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  canvas.width = img.width;
  canvas.height = img.height;
  ctx.filter = `saturate(${saturation * 100}%)`;
  ctx.drawImage(img, 0, 0);

  return canvas.toDataURL('image/png');
};

export const applyGrayscale = async (imageUrl: string): Promise<string> => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = imageUrl;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  canvas.width = img.width;
  canvas.height = img.height;
  ctx.filter = 'grayscale(100%)';
  ctx.drawImage(img, 0, 0);

  return canvas.toDataURL('image/png');
};

export const applySepia = async (imageUrl: string): Promise<string> => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = imageUrl;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  canvas.width = img.width;
  canvas.height = img.height;
  ctx.filter = 'sepia(100%)';
  ctx.drawImage(img, 0, 0);

  return canvas.toDataURL('image/png');
};

export const cropImage = async (
  imageUrl: string,
  x: number,
  y: number,
  width: number,
  height: number
): Promise<string> => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = imageUrl;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  canvas.width = width;
  canvas.height = height;
  ctx.drawImage(img, x, y, width, height, 0, 0, width, height);

  return canvas.toDataURL('image/png');
};

// Geometric Transformations
export const rotateImage = async (imageUrl: string, angle: number): Promise<string> => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = imageUrl;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  const radians = (angle * Math.PI) / 180;
  const cos = Math.abs(Math.cos(radians));
  const sin = Math.abs(Math.sin(radians));
  
  canvas.width = img.width * cos + img.height * sin;
  canvas.height = img.width * sin + img.height * cos;

  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(radians);
  ctx.drawImage(img, -img.width / 2, -img.height / 2);

  return canvas.toDataURL('image/png');
};

export const flipImage = async (imageUrl: string, direction: 'horizontal' | 'vertical'): Promise<string> => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = imageUrl;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  canvas.width = img.width;
  canvas.height = img.height;

  if (direction === 'horizontal') {
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
  } else {
    ctx.translate(0, canvas.height);
    ctx.scale(1, -1);
  }

  ctx.drawImage(img, 0, 0);
  return canvas.toDataURL('image/png');
};

export const resizeImage = async (imageUrl: string, width: number, height: number): Promise<string> => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = imageUrl;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  canvas.width = width;
  canvas.height = height;
  ctx.drawImage(img, 0, 0, width, height);

  return canvas.toDataURL('image/png');
};

// Color Adjustments
export const applyHue = async (imageUrl: string, hue: number): Promise<string> => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = imageUrl;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  canvas.width = img.width;
  canvas.height = img.height;
  ctx.filter = `hue-rotate(${hue}deg)`;
  ctx.drawImage(img, 0, 0);

  return canvas.toDataURL('image/png');
};

// Edge Detection Filters
export const applySobelEdge = async (imageUrl: string): Promise<string> => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = imageUrl;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  canvas.width = img.width;
  canvas.height = img.height;
  ctx.drawImage(img, 0, 0);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  // Sobel kernels
  const sobelX = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]];
  const sobelY = [[-1, -2, -1], [0, 0, 0], [1, 2, 1]];

  const output = new Uint8ClampedArray(data.length);

  for (let y = 1; y < canvas.height - 1; y++) {
    for (let x = 1; x < canvas.width - 1; x++) {
      let gx = 0, gy = 0;

      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const idx = ((y + ky) * canvas.width + (x + kx)) * 4;
          const gray = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
          gx += gray * sobelX[ky + 1][kx + 1];
          gy += gray * sobelY[ky + 1][kx + 1];
        }
      }

      const magnitude = Math.sqrt(gx * gx + gy * gy);
      const idx = (y * canvas.width + x) * 4;
      output[idx] = output[idx + 1] = output[idx + 2] = magnitude;
      output[idx + 3] = 255;
    }
  }

  imageData.data.set(output);
  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
};

export const applyMedianFilter = async (imageUrl: string, windowSize: number = 3): Promise<string> => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = imageUrl;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  canvas.width = img.width;
  canvas.height = img.height;
  ctx.drawImage(img, 0, 0);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const output = new Uint8ClampedArray(data.length);

  const half = Math.floor(windowSize / 2);

  for (let y = half; y < canvas.height - half; y++) {
    for (let x = half; x < canvas.width - half; x++) {
      const r: number[] = [], g: number[] = [], b: number[] = [];

      for (let wy = -half; wy <= half; wy++) {
        for (let wx = -half; wx <= half; wx++) {
          const idx = ((y + wy) * canvas.width + (x + wx)) * 4;
          r.push(data[idx]);
          g.push(data[idx + 1]);
          b.push(data[idx + 2]);
        }
      }

      r.sort((a, b) => a - b);
      g.sort((a, b) => a - b);
      b.sort((a, b) => a - b);

      const mid = Math.floor(r.length / 2);
      const idx = (y * canvas.width + x) * 4;
      output[idx] = r[mid];
      output[idx + 1] = g[mid];
      output[idx + 2] = b[mid];
      output[idx + 3] = 255;
    }
  }

  imageData.data.set(output);
  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
};

// Edge Detection Filters - Prewitt
export const applyPrewittEdge = async (imageUrl: string): Promise<string> => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = imageUrl;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  canvas.width = img.width;
  canvas.height = img.height;
  ctx.drawImage(img, 0, 0);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  // Prewitt kernels
  const prewittX = [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]];
  const prewittY = [[-1, -1, -1], [0, 0, 0], [1, 1, 1]];

  const output = new Uint8ClampedArray(data.length);

  for (let y = 1; y < canvas.height - 1; y++) {
    for (let x = 1; x < canvas.width - 1; x++) {
      let gx = 0, gy = 0;

      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const idx = ((y + ky) * canvas.width + (x + kx)) * 4;
          const gray = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
          gx += gray * prewittX[ky + 1][kx + 1];
          gy += gray * prewittY[ky + 1][kx + 1];
        }
      }

      const magnitude = Math.sqrt(gx * gx + gy * gy);
      const idx = (y * canvas.width + x) * 4;
      output[idx] = output[idx + 1] = output[idx + 2] = magnitude;
      output[idx + 3] = 255;
    }
  }

  imageData.data.set(output);
  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
};

// Edge Detection Filters - Laplacian
export const applyLaplacianEdge = async (imageUrl: string): Promise<string> => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = imageUrl;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  canvas.width = img.width;
  canvas.height = img.height;
  ctx.drawImage(img, 0, 0);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  // Laplacian kernel
  const laplacian = [[0, 1, 0], [1, -4, 1], [0, 1, 0]];

  const output = new Uint8ClampedArray(data.length);

  for (let y = 1; y < canvas.height - 1; y++) {
    for (let x = 1; x < canvas.width - 1; x++) {
      let sum = 0;

      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const idx = ((y + ky) * canvas.width + (x + kx)) * 4;
          const gray = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
          sum += gray * laplacian[ky + 1][kx + 1];
        }
      }

      const magnitude = Math.abs(sum);
      const idx = (y * canvas.width + x) * 4;
      output[idx] = output[idx + 1] = output[idx + 2] = magnitude;
      output[idx + 3] = 255;
    }
  }

  imageData.data.set(output);
  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
};

// Non-linear Filters - Max Filter
export const applyMaxFilter = async (imageUrl: string, windowSize: number = 3): Promise<string> => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = imageUrl;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  canvas.width = img.width;
  canvas.height = img.height;
  ctx.drawImage(img, 0, 0);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const output = new Uint8ClampedArray(data.length);

  const half = Math.floor(windowSize / 2);

  for (let y = half; y < canvas.height - half; y++) {
    for (let x = half; x < canvas.width - half; x++) {
      let maxR = 0, maxG = 0, maxB = 0;

      for (let wy = -half; wy <= half; wy++) {
        for (let wx = -half; wx <= half; wx++) {
          const idx = ((y + wy) * canvas.width + (x + wx)) * 4;
          maxR = Math.max(maxR, data[idx]);
          maxG = Math.max(maxG, data[idx + 1]);
          maxB = Math.max(maxB, data[idx + 2]);
        }
      }

      const idx = (y * canvas.width + x) * 4;
      output[idx] = maxR;
      output[idx + 1] = maxG;
      output[idx + 2] = maxB;
      output[idx + 3] = 255;
    }
  }

  imageData.data.set(output);
  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
};

// Non-linear Filters - Min Filter
export const applyMinFilter = async (imageUrl: string, windowSize: number = 3): Promise<string> => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = imageUrl;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  canvas.width = img.width;
  canvas.height = img.height;
  ctx.drawImage(img, 0, 0);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const output = new Uint8ClampedArray(data.length);

  const half = Math.floor(windowSize / 2);

  for (let y = half; y < canvas.height - half; y++) {
    for (let x = half; x < canvas.width - half; x++) {
      let minR = 255, minG = 255, minB = 255;

      for (let wy = -half; wy <= half; wy++) {
        for (let wx = -half; wx <= half; wx++) {
          const idx = ((y + wy) * canvas.width + (x + wx)) * 4;
          minR = Math.min(minR, data[idx]);
          minG = Math.min(minG, data[idx + 1]);
          minB = Math.min(minB, data[idx + 2]);
        }
      }

      const idx = (y * canvas.width + x) * 4;
      output[idx] = minR;
      output[idx + 1] = minG;
      output[idx + 2] = minB;
      output[idx + 3] = 255;
    }
  }

  imageData.data.set(output);
  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
};

export const applySharpen = async (imageUrl: string): Promise<string> => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = imageUrl;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  canvas.width = img.width;
  canvas.height = img.height;
  ctx.drawImage(img, 0, 0);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  const kernel = [
    [0, -1, 0],
    [-1, 5, -1],
    [0, -1, 0]
  ];

  const output = new Uint8ClampedArray(data.length);

  for (let y = 1; y < canvas.height - 1; y++) {
    for (let x = 1; x < canvas.width - 1; x++) {
      let r = 0, g = 0, b = 0;

      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const idx = ((y + ky) * canvas.width + (x + kx)) * 4;
          const weight = kernel[ky + 1][kx + 1];
          r += data[idx] * weight;
          g += data[idx + 1] * weight;
          b += data[idx + 2] * weight;
        }
      }

      const idx = (y * canvas.width + x) * 4;
      output[idx] = Math.max(0, Math.min(255, r));
      output[idx + 1] = Math.max(0, Math.min(255, g));
      output[idx + 2] = Math.max(0, Math.min(255, b));
      output[idx + 3] = 255;
    }
  }

  imageData.data.set(output);
  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
};

// Morphological Operations
export const applyErosion = async (imageUrl: string, kernelSize: number = 3, iterations: number = 1): Promise<string> => {
  let currentUrl = imageUrl;

  for (let iter = 0; iter < iterations; iter++) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = currentUrl;
    });

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not get canvas context');

    canvas.width = img.width;
    canvas.height = img.height;
    ctx.drawImage(img, 0, 0);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    const output = new Uint8ClampedArray(data.length);

    const half = Math.floor(kernelSize / 2);

    for (let y = half; y < canvas.height - half; y++) {
      for (let x = half; x < canvas.width - half; x++) {
        let min = 255;

        for (let ky = -half; ky <= half; ky++) {
          for (let kx = -half; kx <= half; kx++) {
            const idx = ((y + ky) * canvas.width + (x + kx)) * 4;
            const gray = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
            min = Math.min(min, gray);
          }
        }

        const idx = (y * canvas.width + x) * 4;
        output[idx] = output[idx + 1] = output[idx + 2] = min;
        output[idx + 3] = 255;
      }
    }

    imageData.data.set(output);
    ctx.putImageData(imageData, 0, 0);
    currentUrl = canvas.toDataURL('image/png');
  }

  return currentUrl;
};

export const applyDilation = async (imageUrl: string, kernelSize: number = 3, iterations: number = 1): Promise<string> => {
  let currentUrl = imageUrl;

  for (let iter = 0; iter < iterations; iter++) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = currentUrl;
    });

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not get canvas context');

    canvas.width = img.width;
    canvas.height = img.height;
    ctx.drawImage(img, 0, 0);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    const output = new Uint8ClampedArray(data.length);

    const half = Math.floor(kernelSize / 2);

    for (let y = half; y < canvas.height - half; y++) {
      for (let x = half; x < canvas.width - half; x++) {
        let max = 0;

        for (let ky = -half; ky <= half; ky++) {
          for (let kx = -half; kx <= half; kx++) {
            const idx = ((y + ky) * canvas.width + (x + kx)) * 4;
            const gray = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
            max = Math.max(max, gray);
          }
        }

        const idx = (y * canvas.width + x) * 4;
        output[idx] = output[idx + 1] = output[idx + 2] = max;
        output[idx + 3] = 255;
      }
    }

    imageData.data.set(output);
    ctx.putImageData(imageData, 0, 0);
    currentUrl = canvas.toDataURL('image/png');
  }

  return currentUrl;
};

export const applyOpening = async (imageUrl: string, kernelSize: number = 3, iterations: number = 1): Promise<string> => {
  // Opening = Erosion then Dilation
  const eroded = await applyErosion(imageUrl, kernelSize, iterations);
  return await applyDilation(eroded, kernelSize, iterations);
};

export const applyClosing = async (imageUrl: string, kernelSize: number = 3, iterations: number = 1): Promise<string> => {
  // Closing = Dilation then Erosion
  const dilated = await applyDilation(imageUrl, kernelSize, iterations);
  return await applyErosion(dilated, kernelSize, iterations);
};

// Image Enhancement
export const applyGammaCorrection = async (imageUrl: string, gamma: number): Promise<string> => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = imageUrl;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  canvas.width = img.width;
  canvas.height = img.height;
  ctx.drawImage(img, 0, 0);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    data[i] = Math.pow(data[i] / 255, gamma) * 255;
    data[i + 1] = Math.pow(data[i + 1] / 255, gamma) * 255;
    data[i + 2] = Math.pow(data[i + 2] / 255, gamma) * 255;
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
};

export const applyThreshold = async (imageUrl: string, threshold: number): Promise<string> => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = imageUrl;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  canvas.width = img.width;
  canvas.height = img.height;
  ctx.drawImage(img, 0, 0);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    const gray = (data[i] + data[i + 1] + data[i + 2]) / 3;
    const binary = gray > threshold ? 255 : 0;
    data[i] = data[i + 1] = data[i + 2] = binary;
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
};

export const applyInvert = async (imageUrl: string): Promise<string> => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = imageUrl;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  canvas.width = img.width;
  canvas.height = img.height;
  ctx.filter = 'invert(100%)';
  ctx.drawImage(img, 0, 0);

  return canvas.toDataURL('image/png');
};

// Image Enhancement - Histogram Equalization
export const applyHistogramEqualization = async (imageUrl: string): Promise<string> => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = imageUrl;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  canvas.width = img.width;
  canvas.height = img.height;
  ctx.drawImage(img, 0, 0);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  // Calculate histogram for grayscale
  const histogram = new Array(256).fill(0);
  for (let i = 0; i < data.length; i += 4) {
    const gray = Math.round((data[i] + data[i + 1] + data[i + 2]) / 3);
    histogram[gray]++;
  }

  // Calculate cumulative distribution function (CDF)
  const cdf = new Array(256).fill(0);
  cdf[0] = histogram[0];
  for (let i = 1; i < 256; i++) {
    cdf[i] = cdf[i - 1] + histogram[i];
  }

  // Find minimum CDF value (skip zeros)
  let cdfMin = 0;
  for (let i = 0; i < 256; i++) {
    if (cdf[i] > 0) {
      cdfMin = cdf[i];
      break;
    }
  }

  // Calculate equalization mapping
  const totalPixels = canvas.width * canvas.height;
  const mapping = new Array(256);
  for (let i = 0; i < 256; i++) {
    mapping[i] = Math.round(((cdf[i] - cdfMin) / (totalPixels - cdfMin)) * 255);
  }

  // Apply equalization
  for (let i = 0; i < data.length; i += 4) {
    const gray = Math.round((data[i] + data[i + 1] + data[i + 2]) / 3);
    const newValue = mapping[gray];
    data[i] = newValue;
    data[i + 1] = newValue;
    data[i + 2] = newValue;
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
};

// Image Enhancement - Contrast Stretching
export const applyContrastStretching = async (imageUrl: string): Promise<string> => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = imageUrl;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  canvas.width = img.width;
  canvas.height = img.height;
  ctx.drawImage(img, 0, 0);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  // Find min and max values for each channel
  let minR = 255, maxR = 0, minG = 255, maxG = 0, minB = 255, maxB = 0;

  for (let i = 0; i < data.length; i += 4) {
    minR = Math.min(minR, data[i]);
    maxR = Math.max(maxR, data[i]);
    minG = Math.min(minG, data[i + 1]);
    maxG = Math.max(maxG, data[i + 1]);
    minB = Math.min(minB, data[i + 2]);
    maxB = Math.max(maxB, data[i + 2]);
  }

  // Apply contrast stretching
  for (let i = 0; i < data.length; i += 4) {
    if (maxR > minR) {
      data[i] = ((data[i] - minR) / (maxR - minR)) * 255;
    }
    if (maxG > minG) {
      data[i + 1] = ((data[i + 1] - minG) / (maxG - minG)) * 255;
    }
    if (maxB > minB) {
      data[i + 2] = ((data[i + 2] - minB) / (maxB - minB)) * 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
};

// Frequency Domain Operations
export const applyFFTFilter = async (imageUrl: string, filterType: 'lowpass' | 'highpass' | 'bandpass' = 'lowpass'): Promise<string> => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = imageUrl;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  canvas.width = img.width;
  canvas.height = img.height;
  ctx.drawImage(img, 0, 0);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  // Simulate frequency domain filtering with convolution
  const kernel = filterType === 'lowpass'
    ? [[1/9, 1/9, 1/9], [1/9, 1/9, 1/9], [1/9, 1/9, 1/9]] // Blur (low-pass)
    : filterType === 'highpass'
    ? [[-1, -1, -1], [-1, 8, -1], [-1, -1, -1]] // Edge enhance (high-pass)
    : [[0, -1, 0], [-1, 5, -1], [0, -1, 0]]; // Sharpen (band-pass)

  const output = new Uint8ClampedArray(data.length);

  for (let y = 1; y < canvas.height - 1; y++) {
    for (let x = 1; x < canvas.width - 1; x++) {
      let r = 0, g = 0, b = 0;

      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const idx = ((y + ky) * canvas.width + (x + kx)) * 4;
          const weight = kernel[ky + 1][kx + 1];
          r += data[idx] * weight;
          g += data[idx + 1] * weight;
          b += data[idx + 2] * weight;
        }
      }

      const idx = (y * canvas.width + x) * 4;
      output[idx] = Math.max(0, Math.min(255, r));
      output[idx + 1] = Math.max(0, Math.min(255, g));
      output[idx + 2] = Math.max(0, Math.min(255, b));
      output[idx + 3] = 255;
    }
  }

  imageData.data.set(output);
  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
};

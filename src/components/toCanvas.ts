import type { Picture } from '../game/shading';

/** A finished picture on a canvas of its own, quick to draw many times. */
export const toCanvas = ({ width, height, data }: Picture) => {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  const image = ctx.createImageData(width, height);
  image.data.set(data);
  ctx.putImageData(image, 0, 0);
  return c;
};

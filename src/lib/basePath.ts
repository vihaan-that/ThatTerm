/** URL of a file in public/assets, e.g. asset('props/mind.webp'). */
export const asset = (path: string) =>
  `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/assets/${path}`;

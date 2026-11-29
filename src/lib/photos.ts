export const TRADITIONAL_PHOTO = "/photos/opt/66.webp";

export interface PhotoPool {
  playgroundPhotos: string[];
  darkRoomPhotos: string[];
  exhibitPhotos: string[];
}

/**
 * Shuffles photos 1..65 using Fisher-Yates and splits them across
 * Playground (50), DarkRoomGame (10), and The Exhibit (5) on every page load.
 */
export function getShuffledPhotoPool(): PhotoPool {
  const all = Array.from({ length: 65 }, (_, i) => `/photos/opt/${i + 1}.webp`);

  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }

  return {
    playgroundPhotos: all.slice(0, 50),
    darkRoomPhotos: all.slice(50, 60),
    exhibitPhotos: all.slice(60, 65),
  };
}

function loadSingleImage(url: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.decoding = "async";
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = url;
  });
}

/**
 * Preloads all 66 static pre-optimized WebP images in small batches
 * during the opening sequence for zero loading lag.
 */
export async function preloadPhotoPool(pool: PhotoPool): Promise<void> {
  if (typeof window === "undefined") return;

  const queue: string[] = [
    ...pool.playgroundPhotos,
    TRADITIONAL_PHOTO,
    ...pool.darkRoomPhotos,
    ...pool.exhibitPhotos,
  ];

  const batchSize = 8;
  for (let i = 0; i < queue.length; i += batchSize) {
    await Promise.all(queue.slice(i, i + batchSize).map(loadSingleImage));
  }
}

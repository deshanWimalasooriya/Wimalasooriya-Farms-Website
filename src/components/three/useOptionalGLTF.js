import { useEffect, useState } from 'react';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const availabilityCache = new Map();

/**
 * Safely checks whether an optional static .glb model exists under public/models/
 * without triggering SPA HTML fallback parsing errors or repeated 404 requests.
 */
export default function useOptionalGLTF(url) {
  const [scene, setScene] = useState(null);

  useEffect(() => {
    let cancelled = false;
    if (!url) return undefined;

    async function checkAndLoad() {
      let available = availabilityCache.get(url);

      if (available === undefined) {
        try {
          const res = await fetch(url, { method: 'HEAD' });
          const contentType = String(res.headers.get('content-type') || '').toLowerCase();
          // Guard against Vite / Firebase SPA rewrite returning 200 text/html for missing files
          available =
            res.ok &&
            !contentType.includes('text/html') &&
            !contentType.includes('application/xhtml');
        } catch {
          available = false;
        }
        availabilityCache.set(url, available);
      }

      if (!available || cancelled) return;

      try {
        const loader = new GLTFLoader();
        loader.load(
          url,
          (gltf) => {
            if (!cancelled && gltf?.scene) {
              setScene(gltf.scene);
            }
          },
          undefined,
          () => {
            availabilityCache.set(url, false);
          }
        );
      } catch {
        availabilityCache.set(url, false);
      }
    }

    checkAndLoad();
    return () => {
      cancelled = true;
    };
  }, [url]);

  return scene;
}

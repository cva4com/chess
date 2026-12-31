/** Máy có vẽ được 3D không. Để riêng để kiểm tra trước khi tải Three.js (AC-17). */
export function hasWebGL(): boolean {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

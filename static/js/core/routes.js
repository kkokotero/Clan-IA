/* Rutas internas relativas al documento actual.
   La raíz se deriva de la ubicación de este módulo, no de una barra inicial,
   para que el sitio funcione también si se sirve bajo una subcarpeta. */

const APP_ROOT = new URL('../../../', import.meta.url);

export function routePrefix() {
  const docDir = window.location.pathname.replace(/[^/]*$/, '');
  const rootParts = APP_ROOT.pathname.replace(/\/$/, '').split('/').filter(Boolean);
  const docParts = docDir.split('/').filter(Boolean);
  let common = 0;
  while (
    common < rootParts.length &&
    common < docParts.length &&
    rootParts[common] === docParts[common]
  )
    common++;
  const up = docParts.length - common;
  return up ? '../'.repeat(up) : './';
}

/** Ruta relativa a la raíz de la app: route('chat/') -> './chat/' o '../chat/'. */
export function route(path = '') {
  return routePrefix() + String(path).replace(/^\.?\//, '');
}

/** true si el documento actual es esa ruta (comparando ya resuelta). */
export function isRoute(path) {
  return (
    new URL(route(path), window.location.href).pathname === window.location.pathname
  );
}

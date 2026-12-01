/* Imágenes y vídeos de Moodle: devuelve una URL directa con token para que la
   IA pueda usarla en los componentes Image/Video. */
import { S } from '../../core/state.js';
import {
  moodleDirectURL,
  moodleSafeURL,
} from '../../moodle/client.js';
import { ensureMoodleSession } from '../../moodle/session.js';

export const meta = { id: 'moodle-media' };

const extension = (url) =>
  (String(url).match(/\.(png|jpe?g|gif|webp|svg|mp4|webm|ogg|mov)(\?|$)/i) || [])[1] || "";
const normalizar = (value) => String(value || '').normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();
const canonicalURL = (value) => {
  try {
    const url = new URL(value);
    url.searchParams.delete('token');
    return url.href;
  } catch {
    return '';
  }
};
const isVideoHost = (value) => {
  try {
    return /(^|\.)((www|m)\.)?(youtube\.com|youtu\.be|vimeo\.com)$/i.test(
      new URL(value).hostname,
    );
  } catch {
    return false;
  }
};

export async function run(order, ctx) {
  await ensureMoodleSession().catch(() => {});
  const buscado = String(order.url || order.name || order.query || '').trim();
  if (!buscado) return 'Indica una URL de Moodle o el nombre de un archivo.';
  let url = moodleDirectURL(buscado);
  let mimetype = '';
  const recursos = [
    ...S.moodleMaterials,
    ...S.moodleTasks.flatMap((task) => Array.isArray(task.files) ? task.files : []),
  ];
  const recursoDirecto = url
    ? recursos.find((item) => canonicalURL(item.url || item.fileurl) === canonicalURL(url))
    : null;
  if (recursoDirecto) mimetype = recursoDirecto.mimetype || recursoDirecto.contenttype || '';
  if (!url && !moodleSafeURL(buscado)) {
    const query = normalizar(buscado);
    const materiales = S.moodleMaterials
      .filter((material) => material.url)
      .filter((material) =>
        [material.title, material.filename, material.url]
          .some((value) => normalizar(value).includes(query)),
      );
    const archivosTareas = S.moodleTasks.flatMap((task) =>
      (Array.isArray(task.files) ? task.files : [])
        .filter((file) =>
          [file.name, file.url].some((value) => normalizar(value).includes(query)),
        ),
    );
    const material = materiales[0];
    const archivo = archivosTareas[0];
    const coincidencia = material?.url || archivo?.url || S.moodleURLs.find((candidate) =>
      normalizar(candidate).includes(query),
    );
    mimetype = material?.mimetype || archivo?.mimetype || '';
    url = coincidencia ? moodleDirectURL(coincidencia) : null;
  }
  if (!url) return `No encontré «${buscado}» entre los archivos de Moodle consultados.`;
  const ext = extension(url);
  const tipo = /^(mp4|webm|ogg|mov)$/i.test(ext) || /^video\//i.test(mimetype) || isVideoHost(url)
    ? 'vídeo'
    : /^(png|jpe?g|gif|webp|svg)$/i.test(ext) || /^image\//i.test(mimetype)
      ? 'imagen'
      : '';
  if (!tipo) return `El archivo no es una imagen ni un vídeo: ${url}`;
  return `Archivo de Moodle (${tipo}) listo para compartir: ${url}`;
}

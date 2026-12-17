import '../core/theme.js';
import { refreshAIStatus, renderHistory } from '../chat/flow.js';
import { load, save } from '../chat/model.js';
import { initCalculator } from '../calculator/calculator.js';
import { $, app, closeMenu, historyEl, menuQuery, setMenu } from '../core/dom.js';
import { route } from '../core/routes.js';
import { S, getMoodle } from '../core/state.js';
import { moodleLogout, updateMoodleUI } from '../moodle/session.js';

/* La calculadora vive fuera del chat y de los ajustes, pero comparte el
   menú lateral de la app: mismo cableado que en Configuración. */
load();
renderHistory();
refreshAIStatus();
updateMoodleUI();
setMenu(!menuQuery.matches);

const on = (sel, ev, fn) => {
  const el = $(sel);
  if (el) el.addEventListener(ev, fn);
};
const toggle = () => setMenu(app?.dataset.menu !== 'open');
on('#menuToggle', 'click', toggle);
on('#mobileMenuBtn', 'click', toggle);
on('#scrim', 'click', () => closeMenu());
menuQuery?.addEventListener('change', (e) => setMenu(!e.matches));
on('#newChat', 'click', () => window.location.assign(route('chat/')));
on('#mobileNewChat', 'click', () => window.location.assign(route('chat/')));
on('#profileBtn', 'click', () => closeMenu());
on('#mobileProfileBtn', 'click', () => window.location.assign(route('settings/ai/')));
on('#tlBtnSide', 'click', () => closeMenu());
on('#moodleBtnSide', 'click', (e) => {
  closeMenu();
  if (!getMoodle().token) {
    e.preventDefault();
    window.location.assign(route());
  }
});
on('#logoutBtnSide', 'click', (e) => {
  e.preventDefault();
  closeMenu();
  moodleLogout();
});
on('#calculatorBtnSide', 'click', () => closeMenu());

if (!getMoodle().token) {
  const logoutBtn = $('#logoutBtnSide');
  if (logoutBtn) logoutBtn.hidden = true;
}
const enlaceMoodle = $('#moodleBtnSide');
if (enlaceMoodle) enlaceMoodle.href = `${getMoodle().base}/my/`;

/* Desde el historial se abre la conversación en el chat. */
historyEl?.addEventListener('click', (e) => {
  const del = e.target.closest('[data-del]');
  if (del) {
    e.stopPropagation();
    S.conversations = S.conversations.filter((c) => c.id !== del.dataset.del);
    if (S.currentId === del.dataset.del) S.currentId = null;
    save();
    renderHistory();
    return;
  }
  const item = e.target.closest('.history-item');
  if (item) {
    window.location.assign(route(`chat/?chat=${encodeURIComponent(item.dataset.id)}`));
  }
});
historyEl?.addEventListener('keydown', (e) => {
  if (
    (e.key === 'Enter' || e.key === ' ') &&
    e.target.classList?.contains('history-item')
  ) {
    e.preventDefault();
    e.target.click();
  }
});

initCalculator();

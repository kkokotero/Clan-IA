const THEME_KEY = 'clan-ia-theme';
const themeIcon = (theme) => (theme === 'dark' ? 'light_mode' : 'dark_mode');
const themeLabel = (theme) => (theme === 'dark' ? 'Tema claro' : 'Tema oscuro');

/* Solo icono: el texto del destino queda en aria-label y en el tooltip. */
function updateThemeButton(button, theme) {
  button.setAttribute('aria-label', `Cambiar a ${themeLabel(theme).toLowerCase()}`);
  button.dataset.tip = themeLabel(theme);
  button.innerHTML = `<span class="ic">${themeIcon(theme)}</span>`;
}

function applyTheme(theme, persist = false) {
  const nextTheme = theme === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.theme = nextTheme;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) themeColor.content = nextTheme === 'dark' ? '#111318' : '#f8f7fc';
  if (persist) {
    try {
      localStorage.setItem(THEME_KEY, nextTheme);
    } catch (error) {
      console.warn('No se pudo guardar la preferencia del tema.', error);
    }
  }
  return nextTheme;
}

function createThemeButton() {
  const sidebarFooter = document.querySelector('.sidebar-footer');
  const profileRow = document.querySelector('.profile-row');
  const button = document.createElement('button');
  button.type = 'button';

  if (sidebarFooter) {
    /* Junto al perfil, no como un elemento más del menú. */
    button.className = 'theme-toggle theme-toggle-icon tip-r';
    if (profileRow) profileRow.append(button);
    else sidebarFooter.append(button);
  } else {
    button.className = 'btn theme-toggle theme-toggle-floating';
    const landing = document.querySelector('.landing-inner');
    if (!landing) return null;
    landing.append(button);
  }

  button.addEventListener('click', () => {
    const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme, true);
    updateThemeButton(button, nextTheme);
  });
  return button;
}

const initialTheme = applyTheme(document.documentElement.dataset.theme);
const themeButton = createThemeButton();
if (themeButton) updateThemeButton(themeButton, initialTheme);

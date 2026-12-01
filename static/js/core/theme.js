const THEME_KEY = 'clan-ia-theme';
const themeIcon = (theme) => (theme === 'dark' ? 'light_mode' : 'dark_mode');
const themeLabel = (theme) => (theme === 'dark' ? 'Tema claro' : 'Tema oscuro');

function updateThemeButton(button, theme) {
  const label = themeLabel(theme);
  button.setAttribute('aria-label', `Cambiar a ${label.toLowerCase()}`);
  button.dataset.tip = label;
  button.innerHTML = `<span class="ic">${themeIcon(theme)}</span><span class="label">${label}</span>`;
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
  const profileLink = document.querySelector('#profileBtn');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = sidebarFooter ? 'nav-item theme-toggle' : 'btn theme-toggle theme-toggle-floating';

  if (sidebarFooter) sidebarFooter.insertBefore(button, profileLink || null);
  else {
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

'use strict';
// The skeleton's one job: draw the theme picker from the shared list, and apply the choice.
// Rules from recon-theme's docs/adopting.md: no theme id is written here; "Auto" is this app's own first choice; a saved
// name moves once (the marker below), never on every start.
const MOVED = 4;           // recon-theme 0.4: the saved names were moved at this release
const DEFAULT_THEME = 'dark';

const get = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
const set = (key, value) => { try { localStorage.setItem(key, value); } catch { /* the choice just isn't kept */ } };

function resolveTheme(saved, list) {
  if (saved === 'auto') return 'auto';
  const found = list.themes.find((t) => t.id === saved || t.aliases.includes(saved));
  return found ? found.id : DEFAULT_THEME;     // an unknown name falls back, never a blank page
}

function apply(list, choice, look) {
  const root = document.documentElement;
  const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const id = choice === 'auto' ? list.themes.find((t) => t.tone === (dark ? 'dark' : 'light')).id : choice;
  const theme = list.themes.find((t) => t.id === id);
  root.dataset.theme = theme.id;
  root.dataset.tone = theme.tone;
  root.dataset.surface = theme.flat ? 'solid' : look;     // High Contrast takes no finish
}

async function start() {
  const list = await window.calc.themes();
  const picker = document.getElementById('theme');
  const lookPicker = document.getElementById('look');
  picker.append(new Option('Auto (follow the system)', 'auto'));
  for (const group of list.groups) {
    const members = list.themes.filter((t) => t.group === group.id);
    if (!members.length) continue;
    const heading = document.createElement('optgroup');
    heading.label = group.label;
    for (const t of members) heading.append(new Option(t.label, t.id));
    picker.append(heading);
  }
  // First start, or one before the marker: take the saved name through the one function, then save the marker.
  let choice = get('theme') || 'auto';
  if (Number(get('themeNamesMoved') || 0) < MOVED) {
    choice = resolveTheme(choice, list);
    set('theme', choice);
    set('themeNamesMoved', String(MOVED));
  } else {
    choice = resolveTheme(choice, list);
  }
  let look = get('look') || 'solid';
  if (!['solid', 'metallic', 'glass'].includes(look)) look = 'solid';
  picker.value = choice;
  lookPicker.value = look;
  const redraw = () => apply(list, choice, look);
  picker.addEventListener('change', () => { choice = picker.value; set('theme', choice); redraw(); });
  lookPicker.addEventListener('change', () => { look = lookPicker.value; set('look', look); redraw(); });
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redraw);
  redraw();
  document.documentElement.dataset.ready = '1';
}

start().catch((err) => { document.body.textContent = `Recon Calculator could not start: ${err.message}`; });

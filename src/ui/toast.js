import { escapeHtml } from '../shared/format.js';

export function showToast(message) {
  const toast = document.getElementById('toast');
  toast.innerHTML = `<span>${escapeHtml(message)}</span>`;
  setTimeout(() => (toast.innerHTML = ''), 2500);
}

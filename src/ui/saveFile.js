import { showToast } from './toast.js';

/* The Claude preview needs its own download service; a normal website does not. */
let previewDownloads = null;
window.claude?.use?.('downloads').then(
  (service) => (previewDownloads = service),
  () => {},
);

export function saveFile(blob, filename) {
  if (previewDownloads) {
    previewDownloads.save({ filename, data: blob }).then(
      () => showToast('Saved'),
      (error) => {
        if (error.code !== 'declined') showToast('Could not save the file');
      },
    );
    return;
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}

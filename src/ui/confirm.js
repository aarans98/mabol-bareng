/* "Are you sure?" box for actions that cannot be undone. */
export function confirmAction(message, yesLabel) {
  const dialog = document.createElement('dialog');
  dialog.className = 'confirm';
  dialog.innerHTML = `<form method="dialog"><h3>Are you sure?</h3><p></p><div class="row"><button class="btn grow" value="no">Cancel</button><button class="btn pri grow" value="yes"></button></div></form>`;
  dialog.querySelector('p').textContent = message;
  dialog.querySelector('[value="yes"]').textContent = yesLabel;
  document.body.append(dialog);
  dialog.showModal();
  return new Promise((resolve) =>
    dialog.addEventListener('close', () => {
      dialog.remove();
      resolve(dialog.returnValue === 'yes');
    }),
  );
}

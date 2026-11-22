export function onDelete(event, api) {
  event.stopPropagation();
  api.removeRow();
}

export function onSubmit(event, api) {
  event.preventDefault();
  if (api.isFormValid()) {
    api.submitToServer();
  }
}

// Debug mission: two handlers, two bugs.
export function onDelete(event, api) {
  api.removeRow();
}

export function onSubmit(event, api) {
  if (api.isFormValid()) {
    api.submitToServer();
  }
}

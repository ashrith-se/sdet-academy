// Symptom: countElements(html, 'b') counts <body>, <button> and <br> too.
export function countElements(html, tag) {
  return html.split('<' + tag).length - 1;
}

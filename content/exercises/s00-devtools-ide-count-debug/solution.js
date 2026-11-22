export function countElements(html, tag) {
  const re = new RegExp('<' + tag + '(?=[\\s/>])', 'gi');
  return (html.match(re) ?? []).length;
}

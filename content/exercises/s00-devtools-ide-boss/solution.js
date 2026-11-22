const attr = (tag, name) => new RegExp('\\s' + name + '="([^"]*)"', 'i').exec(tag)?.[1] ?? '';

export async function inspectPractice(baseUrl) {
  const html = await (await fetch(new URL('/login.html', baseUrl))).text();
  const form = /<form\b[^>]*>/i.exec(html)?.[0] ?? '';
  const inputs = [...html.matchAll(/<input\b[^>]*>/gi)].map((m) => ({ id: attr(m[0], 'id'), type: attr(m[0], 'type') }));
  const script = /<script\b[^>]*>/i.exec(html)?.[0] ?? '';
  const data = await (await fetch(new URL('/api/products?q=mug', baseUrl))).json();
  return {
    login: {
      title: /<title>([^<]*)<\/title>/i.exec(html)?.[1] ?? '',
      formId: attr(form, 'id'),
      inputs,
      buttonText: /<button\b[^>]*>([^<]*)<\/button>/i.exec(html)?.[1].trim() ?? '',
      scriptSrc: attr(script, 'src'),
    },
    mugs: data.items.map((p) => p.name),
  };
}

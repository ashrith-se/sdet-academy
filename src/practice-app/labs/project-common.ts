import { randomUUID } from 'node:crypto';
import type { Request, Response } from 'express';

/** Small helpers shared by the two project apps (bank-lab.ts, insurance-lab.ts). */

export type Clock = () => Date;

/** Deterministic clock: starts at `startIso` and moves forward one second on every call. */
export function counterClock(startIso: string): { now: Clock; reset(): void } {
  const start = Date.parse(startIso);
  let n = 0;
  return {
    now: () => new Date(start + 1000 * n++),
    reset: () => {
      n = 0;
    },
  };
}

export const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

export function fail(res: Response, status: number, error: string, code: string, extra: Record<string, unknown> = {}): void {
  res.status(status).json({ error, code, ...extra });
}

/** Login sessions of one project app. Tokens work as `Authorization: Bearer` or as the named cookie. */
export class Sessions<U> {
  private tokens = new Map<string, U>();
  constructor(private cookie: string) {}
  create(user: U, res: Response): string {
    const token = randomUUID();
    this.tokens.set(token, user);
    res.setHeader('Set-Cookie', `${this.cookie}=${token}; Path=/; HttpOnly; SameSite=Lax`);
    return token;
  }
  tokenOf(req: Pick<Request, 'headers'>): string | undefined {
    const bearer = /^Bearer (.+)$/.exec(req.headers.authorization ?? '')?.[1];
    return bearer ?? new RegExp(`(?:^|;\\s*)${this.cookie}=([^;]+)`).exec(req.headers.cookie ?? '')?.[1];
  }
  get(req: Pick<Request, 'headers'>): U | undefined {
    const t = this.tokenOf(req);
    return t ? this.tokens.get(t) : undefined;
  }
  end(req: Pick<Request, 'headers'>, res: Response): void {
    const t = this.tokenOf(req);
    if (t) this.tokens.delete(t);
    res.setHeader('Set-Cookie', `${this.cookie}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
  }
  clear(): void {
    this.tokens = new Map();
  }
}

export function intQuery(
  q: Record<string, unknown>,
  key: string,
  def: number,
  min: number,
  max: number,
  fields: Record<string, string>,
): number {
  if (q[key] === undefined) return def;
  const s = typeof q[key] === 'string' ? (q[key] as string) : '';
  if (!/^\d+$/.test(s) || Number(s) < min || Number(s) > max) {
    fields[key] = `${key} must be a whole number from ${min} to ${max}`;
    return def;
  }
  return Number(s);
}

const CSS = `
*{box-sizing:border-box}
body{margin:0;font-family:system-ui,sans-serif;font-size:16px;line-height:1.4;color:#111827;background:#fff}
header{display:flex;gap:16px;align-items:center;padding:8px 16px;background:#eef2ff;flex-wrap:wrap}
main{max-width:960px;margin:0 auto;padding:16px}
.banner{background:#fef9c3;padding:4px 16px;margin:0;font-size:14px}
label{display:block;margin-top:8px;font-weight:600}
input,select,textarea,button{font:inherit;padding:4px 8px;margin:4px 0}
table{border-collapse:collapse;width:100%}th,td{border:1px solid #d1d5db;padding:4px 8px;text-align:left}
[role=alert]{color:#b91c1c}[role=status]{color:#166534}
.field-error{color:#b91c1c;font-size:14px;margin:0}
`;

/** Client helpers served at `<prefix>/common.js`. */
export function clientJs(prefix: string, apiBase: string, nav: Record<string, Array<[string, string]>>): string {
  return String.raw`(function(){
var PREFIX=${JSON.stringify(prefix)},BASE=${JSON.stringify(apiBase)},NAV=${JSON.stringify(nav)};
window.PREFIX=PREFIX;
window.esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
window.money=function(c){var n=Math.abs(c);var s=Math.floor(n/100).toString().replace(/\B(?=(\d{3})+(?!\d))/g,',')+'.'+String(n%100).padStart(2,'0');return (c<0?'-':'')+'$'+s;};
window.api=async function(method,path,body){
  var opt={method:method,credentials:'same-origin',headers:{}};
  if(body!==undefined){opt.headers['content-type']='application/json';opt.body=JSON.stringify(body);}
  var r=await fetch(BASE+path,opt);var data=null;
  if(r.status!==204){try{data=await r.json();}catch(e){data=null;}}
  return {status:r.status,ok:r.ok,data:data};
};
window.initPage=async function(opts){
  var r=await api('GET','/me');
  if(r.status!==200){if(!(opts&&opts.public))location.href=PREFIX+'/login';return null;}
  var u=r.data;
  document.getElementById('nav').innerHTML=(NAV[u.role]||[]).map(function(l){return '<a href="'+l[0]+'">'+esc(l[1])+'</a>';}).join(' ');
  document.getElementById('who').textContent=u.email+' ('+u.role+')';
  document.getElementById('logout').onclick=async function(){await api('POST','/logout',{});location.href=PREFIX+'/login';};
  return u;
};
window.denied=function(msg){
  var m=document.getElementById('content');
  m.innerHTML='<p role="alert" data-testid="access-denied">'+esc(msg)+'</p>';
};
window.ready=function(){document.body.setAttribute('data-lab-ready','true');};
window.fieldErrors=function(fields){
  document.querySelectorAll('.field-error').forEach(function(e){e.textContent='';});
  Object.keys(fields||{}).forEach(function(k){var e=document.getElementById('err-'+k);if(e)e.textContent=fields[k];});
};
})();`;
}

export function pageHtml(opts: {
  prefix: string;
  appName: string;
  title: string;
  body: string;
  script: string;
  publicPage?: boolean;
}): string {
  const header = opts.publicPage
    ? ''
    : `<header><strong>${opts.appName}</strong><nav aria-label="Main" id="nav"></nav><span id="who" data-testid="current-user"></span><button id="logout" type="button">Log out</button></header>`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${opts.title}</title><style>${CSS}</style></head>
<body>
<p class="banner">Practice app: synthetic data and fake money only. <a href="/lab.html">Back to labs</a></p>
${header}
<main id="content" aria-label="${opts.title}">
${opts.body}
</main>
<script src="${opts.prefix}/common.js"></script>
<script>${opts.script}</script>
</body></html>`;
}

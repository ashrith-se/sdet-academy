// Boss challenge: re-create the browser's history.
export class BrowserHistory {
  constructor(start = 'about:blank') {
    // TODO
  }
  visit(url) {}
  back() { return false; }
  forward() { return false; }
  replace(url) {}
  get current() { return ''; }
  get canGoBack() { return false; }
  get canGoForward() { return false; }
  get entries() { return []; }
}

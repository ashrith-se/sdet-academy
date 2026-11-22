// Mission: find out where the practice app keeps its login token.
export default {
  tokenStore: null, // 'cookie' | 'localStorage' | 'sessionStorage'
  tokenKey: null, // a string
  cookiesSet: null, // a number
  survivesReload: null, // true | false
  newTabHasToken: null, // true | false
};

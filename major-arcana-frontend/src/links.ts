// The start of every link people send each other. The site still opens at its
// Firebase addresses too, but links always go out with the real one.
export const LINK_ORIGIN = /\.(web\.app|firebaseapp\.com)$/.test(window.location.hostname)
  ? 'https://majorarcana.net'
  : window.location.origin;

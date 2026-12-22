const route = location.pathname.match(/\/([1-5])\/?$/)?.[1];
if (/\/(original|0)\/?$/.test(location.pathname)) {
  void import('./timeless');
} else {
  const theme = ['editorial', 'garden-romance', 'balinese-sunset', 'timeless-javanese', 'modern-love'][Number(route) - 1];
  location.replace(import.meta.env.BASE_URL + 'collection/' + (theme ? 'index-' + theme + '.html' : 'index.html') + location.search);
}

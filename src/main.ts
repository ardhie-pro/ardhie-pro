import {concepts} from './concept-config';

const number = location.pathname.match(/\/(\d+)\/?$/)?.[1];
const theme = concepts.find(concept => concept.id === Number(number));
if (theme?.slug === 'original' || /\/(original|0)\/?$/.test(location.pathname)) {
  void import('./timeless');
} else {
  location.replace(import.meta.env.BASE_URL + 'collection/' + (theme ? 'index-' + theme.slug + '.html' : 'index.html') + location.search);
}

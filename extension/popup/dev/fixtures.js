// Dev-only mock data. Shapes mirror the API payload the popup will read:
// populated `category` objects, `aiMetadata.summary`, and `status`.

export const categories = [
  { id: 'cat-design', name: 'Design', color: '#8C6A3F' },
  { id: 'cat-platform', name: 'Platform', color: '#5F574B' },
  { id: 'cat-reading', name: 'Reading', color: '#B4462E' },
  { id: 'cat-uncategorized', name: 'Uncategorized', color: '#8C8375' },
];

export const bookmarks = [
  {
    id: 'bm-1',
    title: 'Building a compiler in Rust, part three',
    url: 'https://matklad.github.io/compiler-part-3',
    host: 'matklad.github.io',
    time: '2h ago',
    status: 'classified',
    category: categories[2],
    summary: 'A from-scratch tutorial covering lexing, parsing and the first lowering pass.',
  },
  {
    id: 'bm-2',
    title: 'The grid is a lie: layout systems compared',
    url: 'https://every-layout.dev',
    host: 'every-layout.dev',
    time: '5h ago',
    status: 'classified',
    category: categories[0],
    summary: 'Why intrinsic sizing beats breakpoint grids for dense, variable content.',
  },
  {
    id: 'bm-3',
    title: 'MV3 service workers, two years later',
    url: 'https://developer.chrome.com/blog/mv3-workers',
    host: 'developer.chrome.com',
    time: 'yesterday',
    status: 'classified',
    category: categories[1],
    summary: 'Cold-start costs, message ports and the storage.session lifecycle in practice.',
  },
  {
    id: 'bm-4',
    title: 'Reading the Redis streams docs',
    url: 'https://redis.io/docs/latest/develop/data-types/streams',
    host: 'redis.io',
    time: '2d ago',
    status: 'pending',
    category: categories[3],
    summary: 'Consumer groups, pending entries and trimming strategies, with examples.',
  },
  {
    id: 'bm-5',
    title: 'A field guide to paper textures',
    url: 'https://typewolf.com/paper',
    host: 'typewolf.com',
    time: '3d ago',
    status: 'classified',
    category: categories[0],
    summary: 'Warm neutrals, ink contrast and why cream beats white for long reading.',
  },
  {
    id: 'bm-6',
    title: 'No, your API does not need pagination yet',
    url: 'https://blog.nelhage.com/pagination',
    host: 'blog.nelhage.com',
    time: '4d ago',
    status: 'classified',
    category: categories[1],
    summary: 'Caps, cursors and the cost of building list machinery before the list is long.',
  },
];

export const currentTab = {
  url: 'https://matklad.github.io/compiler-part-3',
  title: 'Building a compiler in Rust, part three',
  host: 'matklad.github.io',
};

export const unsavableTab = {
  url: 'chrome://extensions',
  title: 'Extensions',
  host: 'chrome://extensions',
};

export const filterQuery = 'rust';

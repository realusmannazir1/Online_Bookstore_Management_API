const API_URL = '/api/books';
const PAGE_SIZE = 8;
const coverPalettes = [
  { bg: '#e7e2d5', cover: '#4d6755', text: '#f4ecdd', accent: '#ddad80' },
  { bg: '#eadfd5', cover: '#a95f46', text: '#f5e9d9', accent: '#f1c99a' },
  { bg: '#e2e5da', cover: '#667a66', text: '#f0eddf', accent: '#d8c492' },
  { bg: '#e8e0cc', cover: '#c0a77e', text: '#35483a', accent: '#a8573c' },
  { bg: '#e5e0dc', cover: '#52626a', text: '#f1e9dc', accent: '#dfad86' },
  { bg: '#e8e2d5', cover: '#8d795e', text: '#f6eddd', accent: '#dfb884' },
  { bg: '#e8ddd9', cover: '#855f58', text: '#f3e9dc', accent: '#dfb590' },
  { bg: '#e0e4dd', cover: '#405e50', text: '#f0ead8', accent: '#d5bd8a' }
];
const coverMarks = {
  stone: '✦', serpent: '♧', moon: '☾', goblet: '◇', phoenix: '✺', prince: '⚝', hallows: '△',
  ring: '◉', towers: 'Ⅱ', crown: '♛', stars: '✧', lion: '♌', caspian: '⌘', dawn: '☼',
  silver: '✧', horse: '↟', nephew: '☄', lastbattle: '✹', aurora: '✧', knife: '╱', ash: '☼',
  well: '◉', hero: '✦', earthsea: '≈', tombs: '◇', shore: '⌁', throne: '♜', wind: '↝',
  wheel: '◎', unicorn: '♘', meaning: '✳', thinking: '◒', memory: '◎', influence: '↗',
  body: '✦', emotion: '♡', mindset: '△', money: '◉', therapy: '○', habit: '↻', atomic: '⊙', quiet: '☾', flow: '≈',
  forest: '♧', rose: '❋', amber: '✧', sky: '☼', cosmos: '✦', desert: '☼', green: '✳'
};

function readStorage(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}

const state = {
  books: [], genre: 'all', query: '', sort: 'curated', page: 1, toastTimer: null,
  favorites: new Set(readStorage('paper-pine-favorites', [])),
  cart: readStorage('paper-pine-cart', {}),
  detailBookId: null
};
const grid = document.querySelector('#book-grid');
const emptyState = document.querySelector('#empty-state');
const dialog = document.querySelector('#book-dialog');
const form = document.querySelector('#book-form');
const formError = document.querySelector('#form-error');

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

function money(value) {
  const amount = Number(value);
  return Number.isFinite(amount) ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount) : '$0.00';
}

function artworkFor(book, index) {
  const title = String(book.title || '');
  const hash = [...title].reduce((sum, character) => sum + character.charCodeAt(0), 0);
  const palette = coverPalettes[hash % coverPalettes.length] || coverPalettes[index % coverPalettes.length];
  const theme = String(book.coverTheme || '').toLowerCase();
  return { ...palette, mark: coverMarks[theme] || '✧' };
}

function getVisibleBooks() {
  const query = state.query.trim().toLowerCase();
  const filtered = state.books.filter((book) => {
    const genreMatch = state.genre === 'all' || (state.genre === 'saved' ? state.favorites.has(book._id) : String(book.genre || '').toLowerCase().includes(state.genre));
    const searchMatch = !query || [book.title, book.author, book.genre].some((part) => String(part || '').toLowerCase().includes(query));
    return genreMatch && searchMatch;
  });
  return filtered.sort((a, b) => {
    if (state.sort === 'curated') {
      const priority = (book) => ({ fantasy: 0, psychology: 1 }[String(book.genre || '').toLowerCase()] ?? 2);
      return priority(a) - priority(b) || String(a.title).localeCompare(String(b.title));
    }
    if (state.sort === 'title') return String(a.title).localeCompare(String(b.title));
    if (state.sort === 'price-low') return Number(a.price) - Number(b.price);
    if (state.sort === 'price-high') return Number(b.price) - Number(a.price);
    return new Date(b.createdAt || b.publishedDate || 0) - new Date(a.createdAt || a.publishedDate || 0);
  });
}

function icon(name) {
  if (name === 'edit') return '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m12.8 4.2 3 3M4 16l3.2-.7L16 6.5a2.1 2.1 0 0 0-3-3l-8.8 8.8L4 16Z"/><path d="M10 16h6"/></svg>';
  return '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 6h11M8 6V4h4v2m2.5 0-.7 10H6.2L5.5 6M8.2 9v4m3.6-4v4"/></svg>';
}

function cardMarkup(book, index) {
  const palette = artworkFor(book, index);
  const inStock = book.inStock !== false;
  const title = escapeHtml(book.title || 'Untitled');
  const author = escapeHtml(book.author || 'Unknown author');
  const genre = escapeHtml(book.genre || 'From the shelf');
  const id = escapeHtml(book._id || '');
  const saved = state.favorites.has(book._id);
  return `<article class="book-card" data-book-id="${id}">
    <div class="cover-wrap" style="--cover-bg:${palette.bg};--cover-color:${palette.cover};--cover-text:${palette.text};--cover-accent:${palette.accent}">
      <span class="stock-pill ${inStock ? '' : 'out'}">${inStock ? 'In stock' : 'Out of stock'}</span>
      <div class="card-actions">
        <button class="icon-button favorite-book ${saved ? 'is-saved' : ''}" type="button" aria-label="${saved ? 'Remove from' : 'Save to'} favorites: ${title}" title="${saved ? 'Remove saved book' : 'Save book'}">${saved ? '♥' : '♡'}</button>
        <button class="icon-button edit-book" type="button" aria-label="Edit ${title}" title="Edit book">${icon('edit')}</button>
        <button class="icon-button delete-book" type="button" aria-label="Delete ${title}" title="Delete book">${icon('delete')}</button>
      </div>
      <div class="cover-art"><span class="cover-motif" aria-hidden="true">${palette.mark}</span><span class="cover-title">${title}</span><span class="cover-author">${author}</span><span class="cover-edition">PAPER &amp; PINE · ORIGINAL COVER</span></div>
    </div>
    <div class="book-meta"><div><div class="book-genre">${genre}</div><h3 class="book-title">${title}</h3><div class="book-author">by ${author}</div></div><div class="book-price">${money(book.price)}</div></div>
    <div class="card-footer"><button class="view-book" type="button">A closer look <span>↗</span></button><button class="add-to-cart" type="button" data-cart-id="${id}" ${inStock ? '' : 'disabled'}>${inStock ? 'Add to bag +' : 'Out of stock'}</button></div>
  </article>`;
}

function render() {
  const visible = getVisibleBooks();
  const pageCount = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  state.page = Math.min(state.page, pageCount);
  const start = (state.page - 1) * PAGE_SIZE;
  const pageBooks = visible.slice(start, start + PAGE_SIZE);
  grid.innerHTML = pageBooks.map(cardMarkup).join('');
  document.querySelector('#collection-total').innerHTML = `${visible.length} ${visible.length === 1 ? 'book' : 'books'} on the shelf<span class="tiny-dot">.</span>`;
  emptyState.hidden = visible.length > 0;
  document.querySelector('#pagination').hidden = visible.length <= PAGE_SIZE;
  document.querySelector('#page-label').textContent = `${state.page} / ${pageCount}`;
  document.querySelector('#prev-page').disabled = state.page <= 1;
  document.querySelector('#next-page').disabled = state.page >= pageCount;
  grid.querySelectorAll('.edit-book').forEach((button) => button.addEventListener('click', () => openEdit(button.closest('.book-card').dataset.bookId)));
  grid.querySelectorAll('.delete-book').forEach((button) => button.addEventListener('click', () => removeBook(button.closest('.book-card').dataset.bookId)));
  grid.querySelectorAll('.favorite-book').forEach((button) => button.addEventListener('click', () => toggleFavorite(button.closest('.book-card').dataset.bookId)));
  grid.querySelectorAll('.view-book, .book-title').forEach((button) => button.addEventListener('click', () => openDetails(button.closest('.book-card').dataset.bookId)));
  grid.querySelectorAll('.add-to-cart').forEach((button) => button.addEventListener('click', () => addToCart(button.dataset.cartId)));
  updateCollectionControls();
}

function persist(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { showToast('Your browser could not save this preference.', true); }
}

function updateCollectionControls() {
  document.querySelector('#saved-count').textContent = state.favorites.size;
  document.querySelector('#cart-count').textContent = Object.values(state.cart).reduce((sum, quantity) => sum + Number(quantity || 0), 0);
  document.querySelector('#cart-button').setAttribute('aria-label', `Open shopping bag, ${document.querySelector('#cart-count').textContent} items`);
}

function toggleFavorite(id) {
  if (state.favorites.has(id)) {
    state.favorites.delete(id);
    showToast('Removed from your saved books.');
  } else {
    state.favorites.add(id);
    showToast('Saved for your next visit.');
  }
  persist('paper-pine-favorites', [...state.favorites]);
  render();
}

function addToCart(id) {
  const book = state.books.find((item) => item._id === id);
  if (!book || book.inStock === false) return;
  state.cart[id] = Number(state.cart[id] || 0) + 1;
  persist('paper-pine-cart', state.cart);
  updateCollectionControls();
  if (document.querySelector('#cart-dialog').open) renderCart();
  showToast('Added to your book bag.');
}

function renderCart() {
  const items = document.querySelector('#cart-items');
  const entries = Object.entries(state.cart).map(([id, quantity]) => ({ book: state.books.find((item) => item._id === id), quantity: Number(quantity) })).filter((entry) => entry.book && entry.quantity > 0);
  const empty = entries.length === 0;
  document.querySelector('#cart-empty').hidden = !empty;
  document.querySelector('#cart-summary').hidden = empty;
  items.innerHTML = entries.map(({ book, quantity }) => `<article class="cart-item" data-cart-id="${escapeHtml(book._id)}"><div class="mini-cover">${escapeHtml(book.title)}</div><div class="cart-item-copy"><strong>${escapeHtml(book.title)}</strong><span>${escapeHtml(book.author)}</span><b>${money(book.price)}</b><div class="quantity-control"><button class="cart-qty" data-change="-1" type="button" aria-label="Remove one ${escapeHtml(book.title)}">−</button><span>${quantity}</span><button class="cart-qty" data-change="1" type="button" aria-label="Add one ${escapeHtml(book.title)}">+</button><button class="cart-remove" type="button">Remove</button></div></div></article>`).join('');
  const subtotal = entries.reduce((sum, entry) => sum + Number(entry.book.price) * entry.quantity, 0);
  document.querySelector('#cart-subtotal').textContent = money(subtotal);
  items.querySelectorAll('.cart-qty').forEach((button) => button.addEventListener('click', () => changeCartQuantity(button.closest('.cart-item').dataset.cartId, Number(button.dataset.change))));
  items.querySelectorAll('.cart-remove').forEach((button) => button.addEventListener('click', () => changeCartQuantity(button.closest('.cart-item').dataset.cartId, 0, true)));
  updateCollectionControls();
}

function changeCartQuantity(id, change, remove = false) {
  if (remove) delete state.cart[id];
  else state.cart[id] = Math.max(0, Number(state.cart[id] || 0) + change);
  if (!state.cart[id]) delete state.cart[id];
  persist('paper-pine-cart', state.cart);
  renderCart();
}

function openCart() {
  renderCart();
  document.querySelector('#cart-dialog').showModal();
}

function openDetails(id) {
  const book = state.books.find((item) => item._id === id);
  if (!book) return;
  state.detailBookId = id;
  const palette = artworkFor(book, state.books.indexOf(book));
  document.querySelector('#detail-cover').innerHTML = `<div class="cover-art" style="--cover-bg:${palette.bg};--cover-color:${palette.cover};--cover-text:${palette.text};--cover-accent:${palette.accent}"><span class="cover-motif" aria-hidden="true">${palette.mark}</span><span class="cover-title">${escapeHtml(book.title)}</span><span class="cover-author">${escapeHtml(book.author)}</span><span class="cover-edition">PAPER &amp; PINE · ORIGINAL COVER</span></div>`;
  document.querySelector('#detail-genre').textContent = book.genre || 'From the shelf';
  document.querySelector('#detail-title').textContent = book.title;
  document.querySelector('#detail-author').textContent = `by ${book.author}`;
  document.querySelector('#detail-price').textContent = money(book.price);
  document.querySelector('#detail-description').textContent = book.description || 'A thoughtful addition to the shelf. Find a quiet moment, settle in, and see where the pages take you.';
  document.querySelector('#detail-stock').textContent = book.inStock === false ? 'Currently out of stock' : 'On the shelf and ready for a new home';
  document.querySelector('#detail-add').disabled = book.inStock === false;
  document.querySelector('#detail-add').textContent = book.inStock === false ? 'Out of stock' : 'Add to bag ↗';
  const saveButton = document.querySelector('#detail-save');
  saveButton.textContent = state.favorites.has(id) ? '♥ Saved for later' : '♡ Save for later';
  document.querySelector('#detail-dialog').showModal();
}

function applyTheme(theme) {
  const dark = theme === 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const button = document.querySelector('#theme-toggle');
  button.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  button.title = dark ? 'Switch to light theme' : 'Switch to dark theme';
  button.querySelector('.theme-icon').textContent = dark ? '☀' : '☾';
  document.querySelector('meta[name="theme-color"]').content = dark ? '#17221c' : '#f7f5ef';
  try { localStorage.setItem('paper-pine-theme', dark ? 'dark' : 'light'); } catch { /* Theme still works until the page closes. */ }
}

function showToast(message, isError = false) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.toggle('error', isError);
  toast.classList.add('show');
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

async function loadBooks() {
  grid.innerHTML = '<div class="loading-note">Gathering a few good stories…</div>';
  try {
    const response = await fetch(`${API_URL}?page=1&limit=1000`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Could not load the bookshelf.');
    state.books = Array.isArray(data.books) ? data.books : [];
    const validIds = new Set(state.books.map((book) => book._id));
    state.favorites = new Set([...state.favorites].filter((id) => validIds.has(id)));
    state.cart = Object.fromEntries(Object.entries(state.cart).filter(([id, quantity]) => validIds.has(id) && Number(quantity) > 0));
    persist('paper-pine-favorites', [...state.favorites]);
    persist('paper-pine-cart', state.cart);
    render();
  } catch (error) {
    grid.innerHTML = `<div class="loading-note error-note">${escapeHtml(error.message)} Please check that the server and database are running, then <button class="inline-retry" type="button">try again</button>.</div>`;
    grid.querySelector('.inline-retry').addEventListener('click', loadBooks);
    document.querySelector('#collection-total').textContent = 'A little quiet on the shelf';
    emptyState.hidden = true;
  }
}

function openCreate() {
  form.reset();
  document.querySelector('#book-id').value = '';
  document.querySelector('#book-stock').checked = true;
  document.querySelector('#dialog-title').innerHTML = 'Add a <em>new story.</em>';
  document.querySelector('#save-book').innerHTML = 'Save book <span aria-hidden="true">↗</span>';
  formError.hidden = true;
  dialog.showModal();
  document.querySelector('#book-title').focus();
}

function openEdit(id) {
  const book = state.books.find((item) => item._id === id);
  if (!book) return;
  form.reset();
  document.querySelector('#book-id').value = book._id;
  document.querySelector('#book-title').value = book.title || '';
  document.querySelector('#book-author').value = book.author || '';
  document.querySelector('#book-description').value = book.description || '';
  document.querySelector('#book-genre').value = book.genre || '';
  document.querySelector('#book-price').value = book.price ?? '';
  document.querySelector('#book-date').value = book.publishedDate ? new Date(book.publishedDate).toISOString().slice(0, 10) : '';
  document.querySelector('#book-stock').checked = book.inStock !== false;
  document.querySelector('#dialog-title').innerHTML = 'Edit this <em>story.</em>';
  document.querySelector('#save-book').innerHTML = 'Save changes <span aria-hidden="true">↗</span>';
  formError.hidden = true;
  dialog.showModal();
  document.querySelector('#book-title').focus();
}

async function removeBook(id) {
  const book = state.books.find((item) => item._id === id);
  if (!book || !window.confirm(`Remove “${book.title}” from the bookshelf?`)) return;
  try {
    const response = await fetch(`${API_URL}/${encodeURIComponent(id)}`, { method: 'DELETE' });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Could not delete this book.');
    state.books = state.books.filter((item) => item._id !== id);
    state.favorites.delete(id);
    delete state.cart[id];
    persist('paper-pine-favorites', [...state.favorites]);
    persist('paper-pine-cart', state.cart);
    render();
    showToast('The book has been removed.');
  } catch (error) {
    showToast(error.message, true);
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  formError.hidden = true;
  if (!form.reportValidity()) return;
  const id = document.querySelector('#book-id').value;
  const payload = {
    title: document.querySelector('#book-title').value.trim(),
    author: document.querySelector('#book-author').value.trim(),
    description: document.querySelector('#book-description').value.trim(),
    genre: document.querySelector('#book-genre').value.trim(),
    price: Number(document.querySelector('#book-price').value),
    publishedDate: document.querySelector('#book-date').value || undefined,
    inStock: document.querySelector('#book-stock').checked
  };
  const saveButton = document.querySelector('#save-book');
  saveButton.disabled = true;
  saveButton.textContent = 'Saving…';
  try {
    const response = await fetch(id ? `${API_URL}/${encodeURIComponent(id)}` : API_URL, {
      method: id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Could not save this book.');
    if (id) state.books = state.books.map((book) => book._id === id ? data : book);
    else state.books.unshift(data);
    state.page = 1;
    dialog.close();
    render();
    showToast(id ? 'Your changes are saved.' : 'A new story has found its shelf.');
  } catch (error) {
    formError.textContent = error.message;
    formError.hidden = false;
  } finally {
    saveButton.disabled = false;
    saveButton.innerHTML = id ? 'Save changes <span aria-hidden="true">↗</span>' : 'Save book <span aria-hidden="true">↗</span>';
  }
});

document.querySelector('#add-book-button').addEventListener('click', openCreate);
document.querySelector('#empty-add-button').addEventListener('click', openCreate);
document.querySelector('#theme-toggle').addEventListener('click', () => applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));
document.querySelector('#cart-button').addEventListener('click', openCart);
document.querySelector('#cart-close').addEventListener('click', () => document.querySelector('#cart-dialog').close());
document.querySelector('#cart-browse').addEventListener('click', () => document.querySelector('#cart-dialog').close());
document.querySelector('#cart-checkout').addEventListener('click', () => showToast('Checkout is a preview; no payment was taken.'));
document.querySelector('#detail-close').addEventListener('click', () => document.querySelector('#detail-dialog').close());
document.querySelector('#detail-add').addEventListener('click', () => { if (state.detailBookId) addToCart(state.detailBookId); });
document.querySelector('#detail-save').addEventListener('click', () => { if (state.detailBookId) { toggleFavorite(state.detailBookId); document.querySelector('#detail-save').textContent = state.favorites.has(state.detailBookId) ? '♥ Saved for later' : '♡ Save for later'; } });
document.querySelector('#detail-dialog').addEventListener('click', (event) => { if (event.target === event.currentTarget) event.currentTarget.close(); });
document.querySelector('#cart-dialog').addEventListener('click', (event) => { if (event.target === event.currentTarget) event.currentTarget.close(); });
document.querySelector('#dialog-close').addEventListener('click', () => dialog.close());
document.querySelector('#cancel-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
document.querySelector('#search-input').addEventListener('input', (event) => { state.query = event.target.value; state.page = 1; render(); });
document.querySelector('#sort-select').addEventListener('change', (event) => { state.sort = event.target.value; render(); });
document.querySelector('#category-list').addEventListener('click', (event) => {
  const button = event.target.closest('[data-genre]');
  if (!button) return;
  state.genre = button.dataset.genre;
  state.page = 1;
  document.querySelectorAll('.category-chip').forEach((chip) => chip.classList.toggle('selected', chip === button));
  render();
});
document.querySelector('#prev-page').addEventListener('click', () => { state.page--; render(); });
document.querySelector('#next-page').addEventListener('click', () => { state.page++; render(); });
document.querySelector('#mobile-menu').addEventListener('click', (event) => {
  const menu = document.querySelector('.main-nav');
  const opened = menu.classList.toggle('open');
  event.currentTarget.setAttribute('aria-expanded', String(opened));
});
document.addEventListener('keydown', (event) => {
  if (event.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName) && !dialog.open) {
    event.preventDefault();
    document.querySelector('#search-input').focus();
  }
});

document.querySelector('#sort-select').value = state.sort;
loadBooks();
applyTheme(document.documentElement.dataset.theme || 'light');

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

const state = { books: [], genre: 'all', query: '', sort: 'newest', page: 1, toastTimer: null };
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

function getVisibleBooks() {
  const query = state.query.trim().toLowerCase();
  const filtered = state.books.filter((book) => {
    const genreMatch = state.genre === 'all' || String(book.genre || '').toLowerCase().includes(state.genre);
    const searchMatch = !query || [book.title, book.author, book.genre].some((part) => String(part || '').toLowerCase().includes(query));
    return genreMatch && searchMatch;
  });
  return filtered.sort((a, b) => {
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
  const palette = coverPalettes[index % coverPalettes.length];
  const inStock = book.inStock !== false;
  const title = escapeHtml(book.title || 'Untitled');
  const author = escapeHtml(book.author || 'Unknown author');
  const genre = escapeHtml(book.genre || 'From the shelf');
  const id = escapeHtml(book._id || '');
  return `<article class="book-card" data-book-id="${id}">
    <div class="cover-wrap" style="--cover-bg:${palette.bg};--cover-color:${palette.cover};--cover-text:${palette.text};--cover-accent:${palette.accent}">
      <span class="stock-pill ${inStock ? '' : 'out'}">${inStock ? 'In stock' : 'Out of stock'}</span>
      <div class="card-actions">
        <button class="icon-button edit-book" type="button" aria-label="Edit ${title}" title="Edit book">${icon('edit')}</button>
        <button class="icon-button delete-book" type="button" aria-label="Delete ${title}" title="Delete book">${icon('delete')}</button>
      </div>
      <div class="cover-art"><span class="cover-ornament">✳</span><span class="cover-title">${title}</span><span class="cover-author">${author}</span></div>
    </div>
    <div class="book-meta"><div><div class="book-genre">${genre}</div><h3 class="book-title">${title}</h3><div class="book-author">by ${author}</div></div><div class="book-price">${money(book.price)}</div></div>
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

loadBooks();

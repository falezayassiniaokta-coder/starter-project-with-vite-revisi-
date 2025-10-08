import IndexedDBStorage from '../../models/indexeddb-storage.js';

export default class FavoritesView {
  constructor() {
    this.db = new IndexedDBStorage();
  }

  async render() {
    return `
      <section class="favorites-container">
        <header class="header-fav gradient">
          <div class="header-content">
            <h1 class="page-title">Daftar Favorit</h1>
            <p class="page-desc">Koleksi cerita yang kamu simpan untuk dibaca nanti.</p>
          </div>
        </header>
        <ul id="favorite-list" class="story-grid" aria-live="polite"></ul>
      </section>
    `;
  }

  async afterRender() {
    await this.db.connect();
    const favContainer = document.querySelector('#favorite-list');
    if (!favContainer) return;

    const favorites = await this.db.getFavorites();

    if (!favorites.length) {
      favContainer.innerHTML = `
        <p class="empty-fav">Belum ada story favorit 😔<br/>Tambahkan dari halaman utama.</p>
      `;
      return;
    }

    const fallbackImg = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OWFiYiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk5vIEltYWdlPC90ZXh0Pjwvc3ZnPg==';

    favContainer.innerHTML = favorites.map((item) => `
      <li class="story-card">
        <a href="#/story/${item.id}" class="story-link">
          <div class="story-thumb">
            <img src="${item.photoUrl || fallbackImg}" alt="Gambar ${item.name}" loading="lazy">
          </div>
          <div class="story-info">
            <h3><i class="fas fa-book"></i> ${item.name}</h3>
            <p>${item.description}</p>
            <small><i class="fas fa-clock"></i> ${new Date(item.createdAt).toLocaleString('id-ID')}</small>
          </div>
        </a>
        <button class="btn-remove-fav" data-id="${item.id}" title="Hapus dari favorit">
          <i class="fas fa-trash"></i>
        </button>
      </li>
    `).join('');

    favContainer.addEventListener('click', async (event) => {
      const button = event.target.closest('.btn-remove-fav');
      if (!button) return;
      event.preventDefault();

      const confirmed = await this.confirmDialog({
        title: 'Hapus Story?',
        text: 'Apakah kamu yakin ingin menghapus story ini dari favorit?',
        okText: 'Ya, hapus',
        cancelText: 'Batal'
      });

      if (!confirmed) return;

      const id = button.dataset.id;
      await this.db.removeFavorite(id);
      button.closest('li')?.remove();

      if (!favContainer.querySelector('li')) {
        favContainer.innerHTML = `<p class="empty-fav">Tidak ada story favorit.</p>`;
      }
    });
  }

  confirmDialog({ title = 'Konfirmasi', text = '', okText = 'OK', cancelText = 'Batal' }) {
    return new Promise((resolve) => {
      const overlay = document.createElement('div');
      overlay.className = 'dialog-overlay';
      overlay.innerHTML = `
        <div class="dialog-box" role="alertdialog" aria-modal="true">
          <h3 class="dialog-title"><i class="fas fa-question-circle"></i> ${title}</h3>
          <p class="dialog-text">${text}</p>
          <div class="dialog-buttons">
            <button class="btn-cancel">${cancelText}</button>
            <button class="btn-ok">${okText}</button>
          </div>
        </div>
      `;

      document.body.appendChild(overlay);

      const closeDialog = (result) => {
        overlay.remove();
        resolve(result);
      };

      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeDialog(false);
      });
      overlay.querySelector('.btn-cancel').addEventListener('click', () => closeDialog(false));
      overlay.querySelector('.btn-ok').addEventListener('click', () => closeDialog(true));
    });
  }
}

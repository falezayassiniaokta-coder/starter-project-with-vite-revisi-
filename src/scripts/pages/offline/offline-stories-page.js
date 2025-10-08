import IndexedDBModel from '../../models/indexeddb-model.js';

export default class OfflineManagerPage {
  constructor() {
    this.db = new IndexedDBModel();
    this.allStories = [];
    this.filtered = [];
    this.filterMode = 'all';
    this.sortBy = 'createdAt';
    this.sortDirection = 'desc';
    this.query = '';
  }

  async render() {
    return `
      <section class="container">
        <div class="page-header gradient">
          <div class="page-header-content">
            <h1>Story Offline</h1>
            <p class="page-subtitle">Kumpulan story yang tersimpan di perangkat</p>
            <a href="#/favorites" class="btn btn-outline" style="margin-top:8px">
              <i class="fas fa-bookmark"></i> Lihat Favorit
            </a>
          </div>
        </div>

        <div class="offline-toolbar">
          <div class="toolbar-controls">
            <div class="search-box">
              <input id="search-story" type="text" placeholder="Cari story..." />
              <i class="fas fa-search"></i>
            </div>

            <div class="filter-sort">
              <select id="filter-story">
                <option value="all">Semua</option>
                <option value="offline">Offline Saja</option>
                <option value="synced">Sudah Sinkron</option>
                <option value="pending">Menunggu Sinkron</option>
              </select>

              <select id="sort-story">
                <option value="createdAt">Tanggal</option>
                <option value="name">Nama</option>
                <option value="description">Deskripsi</option>
              </select>

              <button id="sort-dir" class="btn btn-outline">
                <i class="fas fa-sort-amount-down"></i>
              </button>
            </div>

            <div class="actions">
              <button id="sync-all" class="btn btn-primary"><i class="fas fa-sync"></i> Sync Semua</button>
              <button id="delete-all" class="btn btn-danger"><i class="fas fa-trash"></i> Hapus Semua</button>
            </div>
          </div>
        </div>

        <div id="offline-list" class="stories-grid"></div>
      </section>
    `;
  }

  async afterRender() {
    await this.db.init();
    await this.refreshList();
    this.initListeners();
  }

  async refreshList() {
    try {
      this.allStories = await this.db.getAllStories();
      this.applyFilters();
      this.renderStories();
    } catch (err) {
      console.error('Load error:', err);
      this.toast('Gagal memuat data offline', 'error');
    }
  }

  applyFilters() {
    let data = [...this.allStories];

    if (this.query) {
      const q = this.query.toLowerCase();
      data = data.filter(s => s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q));
    }

    switch (this.filterMode) {
      case 'offline': data = data.filter(s => s.isOffline); break;
      case 'synced': data = data.filter(s => s.syncStatus === 'synced'); break;
      case 'pending': data = data.filter(s => s.syncStatus === 'pending'); break;
    }

    data.sort((a, b) => {
      let aVal = a[this.sortBy], bVal = b[this.sortBy];
      if (this.sortBy === 'createdAt') {
        aVal = new Date(aVal);
        bVal = new Date(bVal);
      }
      return this.sortDirection === 'desc' ? (bVal > aVal ? 1 : -1) : (aVal > bVal ? 1 : -1);
    });

    this.filtered = data;
  }

  renderStories() {
    const container = document.querySelector('#offline-list');
    if (!container) return;

    if (!this.filtered.length) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-box-open"></i>
          <h3>Belum ada story offline</h3>
          <p>Story yang disimpan offline akan tampil di sini</p>
        </div>
      `;
      return;
    }

    container.innerHTML = this.filtered.map(story => {
      const img = story.photoFile ? URL.createObjectURL(story.photoFile)
        : (story.photoUrl || 'data:image/svg+xml;base64,...');

      return `
        <article class="story-card">
          <div class="story-image-container">
            <img src="${img}" alt="${story.name}" loading="lazy"
              onload="if(this.src.startsWith('blob:')) URL.revokeObjectURL(this.src)" />
            <span class="offline-badge ${story.isOffline ? 'offline' : 'synced'}">
              <i class="fas fa-${story.isOffline ? 'wifi' : 'check'}"></i> ${story.isOffline ? 'Offline' : 'Synced'}
            </span>
          </div>
          <div class="story-content">
            <h3>${story.name}</h3>
            <p>${story.description}</p>
            <small><i class="fas fa-calendar"></i> ${new Date(story.createdAt).toLocaleString('id-ID')}</small>
          </div>
          <div class="story-actions">
            <button class="btn btn-sm btn-outline" data-id="${story.id}" data-action="view">
              <i class="fas fa-eye"></i> Lihat
            </button>
            <button class="btn btn-sm btn-danger" data-id="${story.id}" data-action="delete">
              <i class="fas fa-trash"></i> Hapus
            </button>
            ${story.syncStatus === 'pending' ? `
              <button class="btn btn-sm btn-primary" data-id="${story.id}" data-action="sync">
                <i class="fas fa-sync"></i> Sync
              </button>` : ''}
          </div>
        </article>
      `;
    }).join('');
  }

  initListeners() {
    document.querySelector('#search-story')?.addEventListener('input', e => {
      this.query = e.target.value;
      this.applyFilters();
      this.renderStories();
    });

    document.querySelector('#filter-story')?.addEventListener('change', e => {
      this.filterMode = e.target.value;
      this.applyFilters();
      this.renderStories();
    });

    document.querySelector('#sort-story')?.addEventListener('change', e => {
      this.sortBy = e.target.value;
      this.applyFilters();
      this.renderStories();
    });

    document.querySelector('#sort-dir')?.addEventListener('click', e => {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
      e.currentTarget.querySelector('i').className =
        this.sortDirection === 'asc' ? 'fas fa-sort-amount-up' : 'fas fa-sort-amount-down';
      this.applyFilters();
      this.renderStories();
    });

    document.querySelector('#sync-all')?.addEventListener('click', () => this.syncAll());
    document.querySelector('#delete-all')?.addEventListener('click', () => this.clearAll());

    // Delegasi klik tombol di list
    document.querySelector('#offline-list')?.addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const id = btn.dataset.id;
      const action = btn.dataset.action;

      if (action === 'delete') await this.removeStory(id);
      if (action === 'sync') await this.syncSingle(id);
      if (action === 'view') await this.openStory(id);
    });
  }

  async syncAll() {
    try {
      const pending = await this.db.getPendingSyncStories();
      for (const s of pending) {
        await this.fakeSync(s);
        await this.db.markAsSynced(s.id);
      }
      this.toast('Semua story berhasil disinkron');
      await this.refreshList();
    } catch (err) {
      console.error(err);
      this.toast('Gagal sync semua story', 'error');
    }
  }

  async fakeSync(story) {
    return new Promise(res => setTimeout(() => {
      console.log('Simulated sync:', story.name);
      res();
    }, 800));
  }

  async clearAll() {
    if (!confirm('Hapus semua story offline?')) return;
    await this.db.clearAll();
    this.toast('Semua story offline dihapus');
    await this.refreshList();
  }

  async removeStory(id) {
    if (!confirm('Hapus story ini?')) return;
    await this.db.deleteStory(id);
    this.toast('Story dihapus');
    await this.refreshList();
  }

  async syncSingle(id) {
    const story = await this.db.getStoryById(id);
    if (!story) return;
    await this.fakeSync(story);
    await this.db.markAsSynced(id);
    this.toast('Story disinkron');
    await this.refreshList();
  }

  async openStory(id) {
    const story = await this.db.getStoryById(id);
    if (!story) {
      this.toast('Story tidak ditemukan', 'error');
      return;
    }
    alert(`📖 ${story.name}\n\n${story.description}`);
  }

  toast(msg, type = 'success') {
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.innerHTML = `<i class="fas fa-${type === 'error' ? 'exclamation-circle' : 'check-circle'}"></i><span>${msg}</span>`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }
}

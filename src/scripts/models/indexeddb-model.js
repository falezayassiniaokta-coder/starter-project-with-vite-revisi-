export class IndexedDBStorage {
    constructor() {
      this.databaseName = 'StoryAppDB';
      this.version = 1; // Naikkan jika struktur berubah
      this.storyStore = 'story_items';
      this.userStore = 'user_profiles';
      this.favStore = 'fav_list';
      this.db = null;
    }
  
    async connect() {
      if (this.db) return this.db;
  
      return new Promise((resolve, reject) => {
        const openReq = indexedDB.open(this.databaseName, this.version);
  
        openReq.onerror = () => reject(openReq.error);
        openReq.onsuccess = () => {
          this.db = openReq.result;
          resolve(this.db);
        };
  
        openReq.onupgradeneeded = (e) => {
          const db = e.target.result;
  
          // Story store
          if (!db.objectStoreNames.contains(this.storyStore)) {
            const store = db.createObjectStore(this.storyStore, { keyPath: 'id' });
            store.createIndex('title', 'title', { unique: false });
            store.createIndex('createdAt', 'createdAt', { unique: false });
          }
  
          // User store
          if (!db.objectStoreNames.contains(this.userStore)) {
            const users = db.createObjectStore(this.userStore, { keyPath: 'id' });
            users.createIndex('email', 'email', { unique: true });
          }
  
          // Favorites store
          if (!db.objectStoreNames.contains(this.favStore)) {
            db.createObjectStore(this.favStore, { keyPath: 'id' });
          }
        };
      });
    }
  
    async addStory(data) {
      const db = await this.connect();
      const tx = db.transaction([this.storyStore], 'readwrite');
      const store = tx.objectStore(this.storyStore);
      const storyData = {
        ...data,
        offline: true,
        sync: 'waiting',
        savedAt: new Date().toISOString(),
      };
      store.add(storyData);
      return tx.complete;
    }
  
    async getStories() {
      const db = await this.connect();
      const tx = db.transaction([this.storyStore], 'readonly');
      const store = tx.objectStore(this.storyStore);
      return new Promise((resolve, reject) => {
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    }
  
    async getStory(id) {
      const db = await this.connect();
      const tx = db.transaction([this.storyStore], 'readonly');
      const store = tx.objectStore(this.storyStore);
      return new Promise((resolve, reject) => {
        const req = store.get(id);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    }
  
    async updateStory(story) {
      const db = await this.connect();
      const tx = db.transaction([this.storyStore], 'readwrite');
      const store = tx.objectStore(this.storyStore);
      store.put(story);
      return tx.complete;
    }
  
    async deleteStory(id) {
      const db = await this.connect();
      const tx = db.transaction([this.storyStore], 'readwrite');
      const store = tx.objectStore(this.storyStore);
      store.delete(id);
      return tx.complete;
    }
  
    // ---------- FAVORITES ----------
    async addFavorite(story) {
      const db = await this.connect();
      const tx = db.transaction([this.favStore], 'readwrite');
      const store = tx.objectStore(this.favStore);
      const record = { ...story, addedAt: new Date().toISOString() };
      store.put(record);
      return tx.complete;
    }
  
    async getFavorites() {
      const db = await this.connect();
      const tx = db.transaction([this.favStore], 'readonly');
      const store = tx.objectStore(this.favStore);
      return new Promise((resolve, reject) => {
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    }
  
    async removeFavorite(id) {
      const db = await this.connect();
      const tx = db.transaction([this.favStore], 'readwrite');
      const store = tx.objectStore(this.favStore);
      store.delete(id);
      return tx.complete;
    }
  
    async isFavorite(id) {
      const db = await this.connect();
      const tx = db.transaction([this.favStore], 'readonly');
      const store = tx.objectStore(this.favStore);
      return new Promise((resolve, reject) => {
        const req = store.get(id);
        req.onsuccess = () => resolve(!!req.result);
        req.onerror = () => reject(req.error);
      });
    }
  
    // ---------- USER ----------
    async addUser(user) {
      const db = await this.connect();
      const tx = db.transaction([this.userStore], 'readwrite');
      const store = tx.objectStore(this.userStore);
      store.put(user);
      return tx.complete;
    }
  
    async getUsers() {
      const db = await this.connect();
      const tx = db.transaction([this.userStore], 'readonly');
      const store = tx.objectStore(this.userStore);
      return new Promise((resolve, reject) => {
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    }
  }
  
  export default IndexedDBStorage;
  
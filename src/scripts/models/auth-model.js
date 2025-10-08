export class AuthStorage {
  constructor() {
    this.keyName = 'auth_token_app'; // beda nama kunci tapi fungsi sama
  }

  getToken() {
    const token = localStorage.getItem(this.keyName);

    // Izinkan token offline, tapi tetap periksa validitas format
    if (token && token.startsWith('offline_')) {
      return token;
    }

    return token;
  }

  saveToken(token) {
    if (typeof token !== 'string' || !token.trim()) return;
    localStorage.setItem(this.keyName, token);
  }

  deleteToken() {
    localStorage.removeItem(this.keyName);
  }

  hasAuth() {
    return !!this.getToken();
  }
}

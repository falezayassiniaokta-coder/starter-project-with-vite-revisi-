export default class MissingPage {
    async render() {
      return `
        <section class="container">
          <div class="missing-wrapper">
            <div class="missing-content">
              <div class="missing-icon">
                <i class="fas fa-question-circle"></i>
              </div>
  
              <h1>Oops! Halaman Tidak Ditemukan</h1>
              <p class="missing-description">
                Sepertinya halaman yang kamu buka tidak tersedia. 
                Bisa jadi sudah dihapus, dipindahkan, atau alamat URL-nya kurang tepat.
              </p>
  
              <div class="missing-buttons">
                <a href="#/" class="btn btn-primary">
                  <i class="fas fa-home"></i> Kembali ke Home
                </a>
                <a href="#/add-story" class="btn btn-outline">
                  <i class="fas fa-pen"></i> Buat Cerita Baru
                </a>
              </div>
  
              <div class="missing-links">
                <h3>Beberapa tautan yang mungkin membantu:</h3>
                <ul>
                  <li><a href="#/"><i class="fas fa-house"></i> Beranda</a></li>
                  <li><a href="#/login"><i class="fas fa-right-to-bracket"></i> Masuk</a></li>
                  <li><a href="#/register"><i class="fas fa-user-plus"></i> Daftar</a></li>
                  <li><a href="#/add-story"><i class="fas fa-pen"></i> Tambahkan Cerita</a></li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      `;
    }
  
    async afterRender() {
      // Jika ingin menambah animasi atau efek klik di masa depan, bisa ditambahkan di sini
    }
  }
  
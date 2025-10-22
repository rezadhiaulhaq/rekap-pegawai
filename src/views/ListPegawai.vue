<template>
  <div class="admin-karyawan-page">
    <div class="content-container">
      <header class="page-header">
        <h1>👨‍💼 Daftar Karyawan</h1>
        <p>Kelola data karyawan dan akses detail informasi mereka.</p>
      </header>

      <!-- 🔍 Search Bar -->
      <div class="search-bar">
        <input
          type="text"
          v-model="searchQuery"
          placeholder="Cari karyawan berdasarkan nama atau username..."
        />
        <button @click="handleSearch" class="btn-search">🔍 Cari</button>
      </div>

      <!-- 👥 List Karyawan -->
      <div v-if="filteredKaryawan.length" class="karyawan-list">
        <div
          v-for="(karyawan, i) in filteredKaryawan"
          :key="i"
          class="karyawan-card"
        >
          <div class="karyawan-info">
            <h3>{{ karyawan.nama }}</h3>
            <p><strong>Username:</strong> {{ karyawan.username }}</p>
            <p><strong>Jabatan:</strong> {{ karyawan.jabatan }}</p>
            <p><strong>Unit Kerja:</strong> {{ karyawan.unitKerja }}</p>
          </div>
          <div class="karyawan-actions">
            <button class="btn-detail" @click="lihatDetail(karyawan)">📋 Detail</button>
          </div>
        </div>
      </div>

      <div v-else class="no-data">
        <p>⚠️ Tidak ada data karyawan yang cocok dengan pencarian.</p>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "AdminKaryawanListPage",
  data() {
    return {
      searchQuery: "",
      karyawanList: [
        {
          nama: "Ahmad Fadli",
          username: "fadli123",
          jabatan: "Staff",
          unitKerja: "Seksi Bimas Islam",
        },
        {
          nama: "Siti Aisyah",
          username: "aisyah99",
          jabatan: "Kasubag",
          unitKerja: "Tata Usaha",
        },
        {
          nama: "Rahmad Hidayat",
          username: "rahmad.h",
          jabatan: "Penyuluh",
          unitKerja: "Seksi Penmad",
        },
      ],
    };
  },
  computed: {
    filteredKaryawan() {
      if (!this.searchQuery) return this.karyawanList;
      const q = this.searchQuery.toLowerCase();
      return this.karyawanList.filter(
        (k) =>
          k.nama.toLowerCase().includes(q) ||
          k.username.toLowerCase().includes(q)
      );
    },
  },
  methods: {
    handleSearch() {
      // Fungsi pencarian manual (sudah otomatis pakai computed)
      console.log("Mencari:", this.searchQuery);
    },
    lihatDetail(karyawan) {
      alert(`📋 Detail Karyawan:\n\nNama: ${karyawan.nama}\nJabatan: ${karyawan.jabatan}\nUnit Kerja: ${karyawan.unitKerja}`);
    },
  },
};
</script>

<style scoped>
:root {
  --moss-green-light: #a8e6a3;
  --moss-green-medium: #6abf69;
  --moss-green-dark: #3c8d40;
  --moss-green-deep: #1e5f27;
  --white: #ffffff;
  --gray-light: #f5f5f5;
  --text-dark: #222;
}

.admin-karyawan-page {
  min-height: 100vh;
  background: linear-gradient(135deg, var(--moss-green-light), var(--moss-green-medium));
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 60px 0;
  font-family: "Poppins", sans-serif;
}

.content-container {
  width: 800px;
  background: rgba(255, 255, 255, 0.97);
  border-radius: 20px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  padding: 40px 50px;
}

.page-header {
  text-align: center;
  margin-bottom: 30px;
}

.page-header h1 {
  color: var(--moss-green-dark);
  margin-bottom: 8px;
}

.page-header p {
  color: #333;
  font-size: 0.95rem;
}

/* 🔍 Search Bar */
.search-bar {
  display: flex;
  gap: 10px;
  margin-bottom: 30px;
}

.search-bar input {
  flex: 1;
  padding: 10px 14px;
  border: 1px solid #ccc;
  border-radius: 10px;
  outline: none;
  transition: 0.2s;
}

.search-bar input:focus {
  border-color: var(--moss-green-medium);
  box-shadow: 0 0 5px rgba(106, 191, 105, 0.5);
}

.btn-search {
  background: var(--moss-green-dark);
  color: white;
  padding: 10px 22px;
  border: none;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-search:hover {
  background: var(--moss-green-medium);
  transform: scale(1.05);
}

/* 👥 Karyawan List */
.karyawan-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.karyawan-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: var(--gray-light);
  padding: 16px 20px;
  border-radius: 12px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
  transition: 0.3s;
}

.karyawan-card:hover {
  background: #e8f8e7;
  transform: translateY(-2px);
}

.karyawan-info h3 {
  color: var(--moss-green-dark);
  margin-bottom: 6px;
}

.karyawan-info p {
  margin: 2px 0;
  color: var(--text-dark);
  font-size: 0.9rem;
}

/* 📋 Tombol Detail */
.btn-detail {
  background: linear-gradient(90deg, var(--moss-green-dark), var(--moss-green-medium));
  /* color: white; */
  border: none;
  border-radius: 8px;
  padding: 10px 18px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-detail:hover {
  background: linear-gradient(90deg, var(--moss-green-medium), var(--moss-green-dark));
  transform: translateY(-2px);
  box-shadow: 0 4px 10px rgba(60, 141, 64, 0.3);
}

/* ⚠️ Tidak ada data */
.no-data {
  text-align: center;
  color: #555;
  margin-top: 40px;
  font-style: italic;
}
</style>

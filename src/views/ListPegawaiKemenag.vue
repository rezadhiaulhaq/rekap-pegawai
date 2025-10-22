<template>
  <div class="employee-list-page">
    <div class="employee-container">
      <!-- Header -->
      <header class="employee-header">
        <h1>📋 Daftar Pegawai Kemenag Kabupaten Karo</h1>
        <p>Halaman ini menampilkan seluruh pegawai yang terdaftar di sistem absensi.</p>
      </header>

      <!-- Filter dan Search -->
      <div class="filter-search">
        <input
          v-model="search"
          type="text"
          placeholder="🔍 Cari nama atau username..."
        />

        <select v-model="selectedJabatan">
          <option value="">Semua Jabatan</option>
          <option>Staff</option>
          <option>Penyuluh</option>
          <option>Kasubag</option>
          <option>Kepala Seksi</option>
          <option>Kepala Kantor</option>
        </select>
      </div>

      <!-- Tabel Pegawai -->
      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Nama</th>
              <th>Username</th>
              <th>Jabatan</th>
              <th>Unit Kerja</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(pegawai, i) in filteredPegawai" :key="pegawai.id">
              <td>{{ i + 1 }}</td>
              <td>{{ pegawai.fullName }}</td>
              <td>{{ pegawai.username }}</td>
              <td>{{ pegawai.position }}</td>
              <td>{{ pegawai.workUnit }}</td>
              <td>
                <button class="btn-detail" @click="lihatDetail(pegawai)">
                  🔎 Detail
                </button>
              </td>
            </tr>
            <tr v-if="!filteredPegawai.length">
              <td colspan="6" class="no-data">Tidak ada data pegawai</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Detail -->
    <div v-if="selectedPegawai" class="modal-overlay" @click.self="selectedPegawai = null">
      <div class="modal-content">
        <h2>🧍 Detail Pegawai</h2>
        <p><strong>Nama:</strong> {{ selectedPegawai.fullName }}</p>
        <p><strong>Username:</strong> {{ selectedPegawai.username }}</p>
        <p><strong>Jabatan:</strong> {{ selectedPegawai.position }}</p>
        <p><strong>Unit Kerja:</strong> {{ selectedPegawai.workUnit }}</p>

        <button class="btn-close" @click="selectedPegawai = null">Tutup</button>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios"

export default {
  name: "ListPegawaiKemenag",
  data() {
    return {
      pegawaiList: [],
      search: "",
      selectedJabatan: "",
      selectedPegawai: null,
    }
  },
  computed: {
    filteredPegawai() {
      return this.pegawaiList.filter((p) => {
        const matchesSearch =
          p.fullName.toLowerCase().includes(this.search.toLowerCase()) ||
          p.username.toLowerCase().includes(this.search.toLowerCase())
        const matchesJabatan =
          !this.selectedJabatan || p.position === this.selectedJabatan
        return matchesSearch && matchesJabatan
      })
    },
  },
  methods: {
    async getPegawaiList() {
      try {
        const res = await axios.get(
          "https://worthy-healing-production.up.railway.app/employees"
        )
        this.pegawaiList = Array.isArray(res.data) ? res.data : []
      } catch (err) {
        console.error("Gagal memuat data pegawai:", err)
      }
    },
    lihatDetail(pegawai) {
      this.selectedPegawai = pegawai
    },
  },
  mounted() {
    this.getPegawaiList()
  },
}
</script>

<style scoped>
:root {
  --green-light: #c7efc2;
  --green-main: #6dc36d;
  --green-dark: #3d8b40;
  --white: #ffffff;
  --gray-bg: #f8f9fa;
  --gray-border: #ddd;
}

.employee-list-page {
  min-height: 100vh;
  background: linear-gradient(135deg, var(--green-light), var(--green-main));
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 60px 0;
  font-family: "Poppins", sans-serif;
}

.employee-container {
  width: 900px;
  background: var(--white);
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
  padding: 40px 50px;
  animation: fadeIn 0.6s ease-in-out;
}

.employee-header {
  text-align: center;
  margin-bottom: 30px;
}

.employee-header h1 {
  color: var(--green-dark);
  font-size: 1.8rem;
  margin-bottom: 10px;
}

.employee-header p {
  color: #444;
  font-size: 0.95rem;
}

.filter-search {
  display: flex;
  justify-content: space-between;
  gap: 15px;
  margin-bottom: 25px;
}

.filter-search input,
.filter-search select {
  flex: 1;
  padding: 10px 15px;
  border-radius: 10px;
  border: 1px solid var(--gray-border);
  outline: none;
  transition: 0.25s;
  font-size: 0.95rem;
}

.filter-search input:focus,
.filter-search select:focus {
  border-color: var(--green-main);
  box-shadow: 0 0 6px rgba(109, 195, 109, 0.4);
}

.table-wrapper {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  background: var(--gray-bg);
  border-radius: 10px;
  overflow: hidden;
}

th,
td {
  padding: 12px 14px;
  border-bottom: 1px solid var(--gray-border);
  text-align: left;
}

th {
  background: var(--green-main);
  color: white;
  font-weight: 600;
}

tr:hover {
  background-color: rgba(109, 195, 109, 0.1);
}

.no-data {
  text-align: center;
  padding: 20px 0;
  color: #777;
}

/* Tombol Detail */
.btn-detail {
  background: var(--green-main);
  color: white;
  border: none;
  border-radius: 8px;
  padding: 8px 16px;
  cursor: pointer;
  transition: 0.3s ease;
}
.btn-detail:hover {
  background: var(--green-dark);
}

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
}
.modal-content {
  background: white;
  border-radius: 12px;
  padding: 25px 35px;
  max-width: 400px;
  width: 100%;
  text-align: center;
}
.btn-close {
  background: var(--green-main);
  color: white;
  border: none;
  border-radius: 8px;
  padding: 10px 18px;
  margin-top: 15px;
  cursor: pointer;
}
.btn-close:hover {
  background: var(--green-dark);
}

/* Animasi */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(15px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>

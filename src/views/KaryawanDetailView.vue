<template>
  <div class="karyawan-detail-page">
    <div class="content-container">
      <!-- 🔙 Tombol Kembali -->
      <button class="btn-back" @click="goBack">⬅️ Kembali</button>

      <!-- 🧑‍💼 Info Karyawan -->
      <header class="header-section">
        <h1>Detail Karyawan</h1>
        <div class="karyawan-info">
          <div><strong>Nama:</strong> {{ karyawan.nama }}</div>
          <div><strong>Username:</strong> {{ karyawan.username }}</div>
          <div><strong>Jabatan:</strong> {{ karyawan.jabatan }}</div>
          <div><strong>Unit Kerja:</strong> {{ karyawan.unitKerja }}</div>
        </div>
      </header>

      <!-- 📅 Filter & Export -->
      <section class="filter-section">
        <h2>Filter & Laporan</h2>
        <div class="filter-form">
          <label>
            Dari Tanggal:
            <input type="date" v-model="filterStart" />
          </label>
          <label>
            Sampai Tanggal:
            <input type="date" v-model="filterEnd" />
          </label>
          <button class="btn-filter" @click="applyFilter">🔍 Tampilkan</button>
          <button class="btn-export" @click="exportToExcel">📦 Export Excel</button>
        </div>
      </section>

      <!-- 📋 Riwayat Absensi -->
      <section class="absensi-section">
        <h2>Riwayat Absensi</h2>
        <table class="absensi-table">
          <thead>
            <tr>
              <th>No</th>
              <th>Tanggal</th>
              <th>Jam Masuk</th>
              <th>Jam Keluar</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(absen, index) in filteredAbsensi" :key="index">
              <td>{{ index + 1 }}</td>
              <td>{{ absen.tanggal }}</td>
              <td>{{ absen.jamMasuk || '-' }}</td>
              <td>{{ absen.jamKeluar || '-' }}</td>
              <td>
                <span
                  :class="{
                    hadir: absen.status === 'Hadir',
                    izin: absen.status === 'Izin',
                    sakit: absen.status === 'Sakit',
                    alpha: absen.status === 'Alpha'
                  }"
                >
                  {{ absen.status }}
                </span>
              </td>
            </tr>
            <tr v-if="filteredAbsensi.length === 0">
              <td colspan="5" class="no-data">Tidak ada data dalam rentang tanggal ini.</td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  </div>
</template>

<script>
import * as XLSX from "xlsx";

export default {
  name: "KaryawanDetailPage",
  data() {
    return {
      filterStart: "",
      filterEnd: "",
      karyawan: {
        nama: "Ahmad Fadli",
        username: "fadli123",
        jabatan: "Staff",
        unitKerja: "Seksi Bimas Islam",
      },
      absensiList: [
        { tanggal: "2025-10-01", jamMasuk: "07:58", jamKeluar: "16:03", status: "Hadir" },
        { tanggal: "2025-10-02", jamMasuk: "08:15", jamKeluar: "16:02", status: "Hadir" },
        { tanggal: "2025-10-03", jamMasuk: null, jamKeluar: null, status: "Izin" },
        { tanggal: "2025-10-04", jamMasuk: null, jamKeluar: null, status: "Sakit" },
        { tanggal: "2025-10-05", jamMasuk: "08:03", jamKeluar: "15:59", status: "Hadir" },
        { tanggal: "2025-10-06", jamMasuk: null, jamKeluar: null, status: "Alpha" },
      ],
      filteredAbsensi: [],
    };
  },
  mounted() {
    this.filteredAbsensi = this.absensiList;
  },
  methods: {
    goBack() {
      window.history.back();
    },
    applyFilter() {
      if (!this.filterStart || !this.filterEnd) {
        alert("Silakan pilih tanggal mulai dan tanggal akhir!");
        return;
      }
      const start = new Date(this.filterStart);
      const end = new Date(this.filterEnd);
      this.filteredAbsensi = this.absensiList.filter((a) => {
        const t = new Date(a.tanggal);
        return t >= start && t <= end;
      });
    },
    exportToExcel() {
      const data = this.filteredAbsensi.length ? this.filteredAbsensi : this.absensiList;
      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Absensi");
      XLSX.writeFile(workbook, `Absensi_${this.karyawan.username}.xlsx`);
    },
  },
};
</script>

<style scoped>
:root {
  --moss-green-light: #b2e8a6;
  --moss-green-medium: #6ac56a;
  --moss-green-dark: #357a38;
  --moss-green-deep: #1e4d24;
  --white: #ffffff;
  --gray-light: #f7f7f7;
  --gray-dark: #444;
}

.karyawan-detail-page {
  min-height: 100vh;
  background: linear-gradient(135deg, var(--moss-green-light), var(--moss-green-medium));
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 60px 0;
  font-family: "Poppins", sans-serif;
}

.content-container {
  width: 900px;
  background: rgba(255, 255, 255, 0.97);
  border-radius: 20px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.25);
  padding: 40px 50px;
}

/* 🔙 Tombol Kembali */
.btn-back {
  background: var(--moss-green-dark);
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 8px 18px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.3s;
  margin-bottom: 20px;
}
.btn-back:hover {
  background: var(--moss-green-medium);
  transform: translateY(-2px);
}

/* 🧾 Header Section */
.header-section {
  text-align: center;
  margin-bottom: 30px;
}

.header-section h1 {
  color: var(--moss-green-deep);
  font-size: 1.8rem;
  margin-bottom: 20px;
}

.karyawan-info {
  display: grid;
  grid-template-columns: 1fr 1fr;
  background: var(--gray-light);
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
  gap: 10px;
  color: var(--gray-dark);
}

/* 📅 Filter Section */
.filter-section {
  margin-bottom: 40px;
}

.filter-section h2 {
  color: var(--moss-green-dark);
  margin-bottom: 10px;
}

.filter-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 15px;
}

.filter-form label {
  font-weight: 600;
  color: var(--gray-dark);
}

.filter-form input {
  padding: 6px 10px;
  border: 1px solid #ccc;
  border-radius: 8px;
  margin-left: 8px;
  outline: none;
  transition: 0.2s;
}
.filter-form input:focus {
  border-color: var(--moss-green-medium);
  box-shadow: 0 0 5px rgba(106, 191, 105, 0.4);
}

.btn-filter {
  background: var(--moss-green-dark);
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 8px 18px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.3s;
}
.btn-filter:hover {
  background: var(--moss-green-medium);
  transform: scale(1.05);
}

.btn-export {
  background: #388e3c;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 8px 20px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.3s;
}
.btn-export:hover {
  background: #2e7d32;
  transform: scale(1.05);
}

/* 📊 Tabel Absensi */
.absensi-section h2 {
  color: var(--moss-green-dark);
  margin-bottom: 15px;
}

.absensi-table {
  width: 100%;
  border-collapse: collapse;
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.15);
}

.absensi-table th,
.absensi-table td {
  padding: 12px 16px;
  text-align: center;
}

.absensi-table thead {
  background: var(--moss-green-dark);
  color: white;
}

.absensi-table tbody tr:nth-child(even) {
  background: #f2fdf2;
}

.absensi-table tbody tr:hover {
  background: #e9f9e7;
}

/* 🟢 Status Badge */
.hadir {
  background: #c8e6c9;
  color: #2e7d32;
  padding: 4px 10px;
  border-radius: 10px;
  font-weight: 600;
}
.izin {
  background: #fff9c4;
  color: #9e8500;
  padding: 4px 10px;
  border-radius: 10px;
  font-weight: 600;
}
.sakit {
  background: #bbdefb;
  color: #0d47a1;
  padding: 4px 10px;
  border-radius: 10px;
  font-weight: 600;
}
.alpha {
  background: #ffcdd2;
  color: #c62828;
  padding: 4px 10px;
  border-radius: 10px;
  font-weight: 600;
}

.no-data {
  text-align: center;
  color: #666;
  padding: 15px 0;
  font-style: italic;
}
</style>

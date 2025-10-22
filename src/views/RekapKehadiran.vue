<template>
  <div class="rekap-page">
    <div class="rekap-container">
      <!-- 🏛️ Header -->
      <header class="rekap-header">
        <img src="@/img/logo-kemenag.png" alt="Logo Kemenag" class="logo" />
        <div class="title-section">
          <h1>KANTOR KEMENTERIAN AGAMA</h1>
          <h2>KABUPATEN KARO</h2>
          <p>Rekapitulasi Kehadiran Pegawai Bulanan</p>
        </div>
      </header>

      <!-- 📅 Filter -->
      <div class="filter-section">
        <label for="bulan" class="filter-label">Pilih Bulan:</label>
        <input type="month" id="bulan" v-model="selectedMonth" class="filter-input" />
        <button class="btn btn-green" @click="fetchReports">Tampilkan</button>
        <button class="btn btn-blue" @click="exportExcel">Export Excel</button>
        <button class="btn btn-red" @click="exportPDF">Export PDF</button>
      </div>

      <!-- 📊 Statistik -->
      <div class="stats-section">
        <div class="stat-card">
          <h3>Total Pegawai</h3>
          <p>{{ filteredData.length }}</p>
        </div>
        <div class="stat-card">
          <h3>Total Hadir</h3>
          <p>{{ totalHadir }}</p>
        </div>
        <div class="stat-card">
          <h3>Total Sakit</h3>
          <p>{{ totalSakit }}</p>
        </div>
        <div class="stat-card">
          <h3>Total Izin</h3>
          <p>{{ totalIzin }}</p>
        </div>
      </div>

      <!-- 📋 Tabel -->
      <div class="table-wrapper" v-if="!loading && filteredData.length">
        <table>
          <thead>
            <tr>
              <th>No</th>
              <th>Nama</th>
              <th>NIK</th>
              <th>Jabatan</th>
              <th>Hadir</th>
              <th>Absen</th>
              <th>Izin</th>
              <th>Sakit</th>
              <th>Laporan</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(emp, index) in filteredData" :key="emp.id" class="hover-row">
              <td>{{ index + 1 }}</td>
              <td>{{ emp.Employee?.fullName || '-' }}</td>
              <td>{{ emp.Employee?.username || '-' }}</td>
              <td>{{ emp.Employee?.position || '-' }}</td>
              <td>{{ emp.presentCount }}</td>
              <td>{{ emp.absentCount }}</td>
              <td>{{ emp.permissionCount }}</td>
              <td>{{ emp.sickCount }}</td>
              <td>
                <a
                  v-if="emp.file_name"
                  :href="getFileDownloadUrl(emp.id)"
                  target="_blank"
                  class="text-green-700 underline"
                  >{{ emp.file_name }}</a
                >
                <span v-else>-</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-else-if="!loading && !filteredData.length" class="no-data">
        Tidak ada data untuk bulan ini.
      </div>
      <div v-if="loading" class="loading">Memuat data...</div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import ExcelJS from 'exceljs'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import logoKemenag from '@/img/logo-kemenag.png'

export default {
  data() {
    return {
      selectedMonth: '',
      filteredData: [],
      loading: false,
      baseUrl:
        import.meta.env.VITE_API_BASE_URL || 'https://worthy-healing-production.up.railway.app'
    }
  },
  computed: {
    totalHadir() {
      return this.filteredData.reduce((sum, e) => sum + (e.presentCount || 0), 0)
    },
    totalSakit() {
      return this.filteredData.reduce((sum, e) => sum + (e.sickCount || 0), 0)
    },
    totalIzin() {
      return this.filteredData.reduce((sum, e) => sum + (e.permissionCount || 0), 0)
    }
  },
  mounted() {
    const now = new Date()
    this.selectedMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    this.fetchReports()
  },
  methods: {
    async fetchReports() {
      try {
        this.loading = true
        const [year, month] = this.selectedMonth.split('-')
        const res = await axios.get(`${this.baseUrl}/reports`, {
          params: { month, year }
        })
        this.filteredData = res.data.data || []
      } catch (error) {
        console.error('❌ Gagal mengambil data laporan:', error)
        alert('Gagal memuat data laporan.')
      } finally {
        this.loading = false
      }
    },

    getFileDownloadUrl(id) {
      return `${this.baseUrl}/reports/${id}/download`
    },

    // ✅ Export Excel dengan nama bulan & tahun di header
    async exportExcel() {
      const [year, month] = this.selectedMonth.split('-')
      const monthNames = [
        'Januari',
        'Februari',
        'Maret',
        'April',
        'Mei',
        'Juni',
        'Juli',
        'Agustus',
        'September',
        'Oktober',
        'November',
        'Desember'
      ]
      const monthLabel = `${monthNames[parseInt(month) - 1]} ${year}`

      const workbook = new ExcelJS.Workbook()
      const sheet = workbook.addWorksheet('Rekap Kehadiran')

      // ===== Header judul =====
      sheet.mergeCells('A1:G1')
      sheet.getCell('A1').value = 'KANTOR KEMENTERIAN AGAMA KABUPATEN KARO'
      sheet.getCell('A1').alignment = { horizontal: 'center', vertical: 'middle' }
      sheet.getCell('A1').font = { bold: true, size: 14 }

      sheet.mergeCells('A2:G2')
      sheet.getCell('A2').value = `Rekapitulasi Kehadiran Pegawai Bulan ${monthLabel}`
      sheet.getCell('A2').alignment = { horizontal: 'center', vertical: 'middle' }
      sheet.getCell('A2').font = { size: 12, italic: true }

      sheet.addRow([]) // baris kosong
      sheet.addRow(['Nama', 'NIK', 'Jabatan', 'Hadir', 'Absen', 'Izin', 'Sakit'])

      // ===== Isi data =====
      this.filteredData.forEach((emp) => {
        sheet.addRow([
          emp.Employee?.fullName || '-',
          emp.Employee?.username || '-',
          emp.Employee?.position || '-',
          emp.presentCount,
          emp.absentCount,
          emp.permissionCount,
          emp.sickCount
        ])
      })

      // ===== Styling tabel tanpa warna =====
      sheet.eachRow((row, rowNumber) => {
        if (rowNumber >= 4) {
          row.eachCell((cell) => {
            cell.border = {
              top: { style: 'thin' },
              left: { style: 'thin' },
              bottom: { style: 'thin' },
              right: { style: 'thin' }
            }
            cell.alignment = { vertical: 'middle', horizontal: 'center' }
            if (rowNumber === 4) {
              // Header baris: bold tapi tanpa warna
              cell.font = { bold: true }
            }
          })
        }
      })

      // ===== Otomatis sesuaikan lebar kolom =====
      sheet.columns.forEach((col) => {
        col.width = 18
      })

      // ===== Simpan ke file Excel =====
      const buffer = await workbook.xlsx.writeBuffer()
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      })

      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `Rekap_Kehadiran_${monthLabel}.xlsx`
      a.click()
      window.URL.revokeObjectURL(url)
    },
    // ✅ Export PDF dengan judul mencantumkan bulan & tahun
    exportPDF() {
      const [year, month] = this.selectedMonth.split('-')
      const monthNames = [
        'Januari',
        'Februari',
        'Maret',
        'April',
        'Mei',
        'Juni',
        'Juli',
        'Agustus',
        'September',
        'Oktober',
        'November',
        'Desember'
      ]
      const monthLabel = `${monthNames[parseInt(month) - 1]} ${year}`

      const doc = new jsPDF()

      doc.addImage(logoKemenag, 'PNG', 14, 10, 20, 20)
      doc.setFontSize(14)
      doc.text('KANTOR KEMENTERIAN AGAMA KABUPATEN KARO', 40, 20)
      doc.text(`Rekapitulasi Kehadiran Pegawai Bulan ${monthLabel}`, 14, 40)
      doc.setFontSize(11)

      const rows = this.filteredData.map((emp) => [
        emp.Employee?.fullName || '-',
        emp.Employee?.username || '-',
        emp.Employee?.position || '-',
        emp.presentCount,
        emp.absentCount,
        emp.permissionCount,
        emp.sickCount
      ])

      autoTable(doc, {
        startY: 50,
        head: [['Nama', 'NIK', 'Jabatan', 'Hadir', 'Absen', 'Izin', 'Sakit']],
        body: rows
      })

      doc.save(`Rekap_Kehadiran_${monthLabel}.pdf`)
    }
  }
}
</script>

<style scoped>
.rekap-page {
  background: linear-gradient(180deg, #f8fff9, #f3fdf6);
  min-height: 100vh;
  padding: 40px 20px;
  font-family: 'Poppins', sans-serif;
}

.rekap-container {
  max-width: 1100px;
  margin: 0 auto;
  background: white;
  padding: 30px 40px;
  border-radius: 20px;
  box-shadow: 0 6px 20px rgba(0, 100, 0, 0.08);
  animation: fadeIn 0.5s ease;
}

/* ===== HEADER ===== */
.rekap-header {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 30px;
  border-bottom: 3px solid #007f3d;
  padding-bottom: 15px;
}

.rekap-header .logo {
  width: 80px;
  height: 80px;
  object-fit: contain;
}

.title-section h1 {
  font-size: 22px;
  margin: 0;
  color: #004d25;
  font-weight: 700;
  text-transform: uppercase;
}

.title-section h2 {
  font-size: 18px;
  margin: 2px 0 5px;
  color: #007f3d;
  font-weight: 600;
}

.title-section p {
  font-size: 14px;
  color: #555;
}

/* ===== FILTER SECTION ===== */
.filter-section {
  margin: 25px 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  background: #f6fff8;
  padding: 15px 20px;
  border-radius: 12px;
  border: 1px solid #d8f3dc;
}

.filter-label {
  font-weight: 600;
  color: #2e7d32;
}

.filter-input {
  padding: 8px 12px;
  border: 1px solid #a5d6a7;
  border-radius: 8px;
  outline: none;
  font-size: 14px;
}

.filter-input:focus {
  border-color: #388e3c;
  box-shadow: 0 0 0 2px rgba(56, 142, 60, 0.2);
}

.btn {
  padding: 8px 18px;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 600;
  font-size: 14px;
  color: white;
  transition: all 0.25s ease;
}

.btn-green {
  background: linear-gradient(135deg, #43a047, #2e7d32);
}
.btn-green:hover {
  background: linear-gradient(135deg, #388e3c, #1b5e20);
}

.btn-blue {
  background: linear-gradient(135deg, #0288d1, #01579b);
}
.btn-blue:hover {
  background: linear-gradient(135deg, #0277bd, #004c8c);
}

.btn-red {
  background: linear-gradient(135deg, #e53935, #c62828);
}
.btn-red:hover {
  background: linear-gradient(135deg, #d32f2f, #8e0000);
}

/* ===== STATS SECTION ===== */
.stats-section {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 15px;
  margin: 25px 0 30px;
}

.stat-card {
  background: linear-gradient(135deg, #e8f5e9, #ffffff);
  padding: 15px;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(46, 125, 50, 0.1);
  text-align: center;
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 14px rgba(46, 125, 50, 0.2);
}

.stat-card h3 {
  color: #2e7d32;
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 6px;
}

.stat-card p {
  font-size: 22px;
  font-weight: 700;
  color: #1b5e20;
}

/* ===== TABLE SECTION ===== */
.table-wrapper {
  overflow-x: auto;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 80, 0, 0.05);
}

table {
  width: 100%;
  border-collapse: collapse;
  border-radius: 12px;
  overflow: hidden;
}

th {
  background: #1b5e20;
  color: #fff;
  font-weight: 600;
  text-transform: uppercase;
  font-size: 13px;
  letter-spacing: 0.5px;
  padding: 10px;
}

td {
  padding: 10px;
  border-bottom: 1px solid #e0e0e0;
  text-align: center;
  font-size: 14px;
  color: #333;
}

tr:nth-child(even) {
  background-color: #f9fff9;
}

.hover-row:hover {
  background-color: #e8f5e9;
  transition: 0.2s ease;
}

a.text-green-700 {
  color: #1b5e20;
  font-weight: 500;
}
a.text-green-700:hover {
  color: #2e7d32;
  text-decoration: underline;
}

/* ===== STATES ===== */
.loading {
  text-align: center;
  color: #2e7d32;
  font-weight: bold;
  margin-top: 25px;
  animation: pulse 1.5s infinite;
}

.no-data {
  text-align: center;
  color: #777;
  font-style: italic;
  margin-top: 30px;
  font-size: 15px;
}

/* ===== ANIMATIONS ===== */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes pulse {
  0% {
    opacity: 0.5;
  }
  50% {
    opacity: 1;
  }
  100% {
    opacity: 0.5;
  }
}

/* ===== RESPONSIVE ===== */
@media (max-width: 768px) {
  .rekap-header {
    flex-direction: column;
    text-align: center;
  }

  .rekap-header .logo {
    width: 60px;
  }

  .title-section h1 {
    font-size: 18px;
  }

  .filter-section {
    flex-direction: column;
    align-items: stretch;
  }

  .btn {
    width: 100%;
  }
}
</style>

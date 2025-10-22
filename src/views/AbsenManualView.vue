<template>
  <div class="karyawan-absen-page">
    <div class="content-container">
      <header class="page-header">
        <div class="header-top">
          <h1>🗓️ Laporan Bulanan</h1>
          <button class="btn-logout" @click="logout">🚪 Logout</button>
        </div>
        <p>
          Isi jumlah kehadiran Anda selama satu bulan, lalu simpan atau unggah file rekap manual.
        </p>
      </header>

      <!-- 📋 Identitas Karyawan -->
      <div class="employee-info">
        <p><strong>Nama:</strong> {{ employee.nama }}</p>
        <p><strong>NIP:</strong> {{ employee.nik }}</p>
        <p><strong>Jabatan:</strong> {{ employee.jabatan }}</p>
      </div>

      <!-- 📆 Pilih Bulan -->
      <div class="month-selector">
        <label for="bulan">Pilih Bulan:</label>
        <input type="month" id="bulan" v-model="selectedMonth" />
      </div>

      <!-- 🧾 Form Rekap Bulanan -->
      <div class="rekap-form" ref="rekapForm">
        <h2 class="report-header">Kantor Kementerian Agama Kabupaten Karo</h2>
        <h3 class="report-subtitle">Rekapitulasi Kehadiran Bulanan</h3>

        <div class="report-employee-info">
          <p><strong>Nama:</strong> {{ employee.nama }}</p>
          <p><strong>NIP:</strong> {{ employee.nik }}</p>
          <p><strong>Jabatan:</strong> {{ employee.jabatan }}</p>
          <p><strong>Bulan:</strong> {{ formatMonth(selectedMonth) }}</p>
        </div>

        <div class="rekap-inputs">
          <div class="rekap-row" v-for="(val, key) in rekapData" :key="key">
            <label :for="key">{{ key }}:</label>
            <input
              type="number"
              min="0"
              :id="key"
              v-model.number="rekapData[key]"
              placeholder="0"
            />
          </div>
        </div>

        <!-- 📎 Upload File PDF -->
        <div class="upload-section">
          <label for="pdfFile">📎 Upload Rekap Laporan Bulanan (PDF):</label>
          <input type="file" id="pdfFile" accept="application/pdf" @change="handleFileUpload" />
          <p v-if="uploadedFileName" class="uploaded-file">📄 {{ uploadedFileName }}</p>
          <p v-else class="uploaded-file">-</p>
        </div>
      </div>

      <!-- 💾 Tombol Simpan & Ekspor -->
      <div class="action-buttons">
        <button class="btn-save" @click="simpanData">💾 Simpan</button>
        <!-- <button class="btn-excel" @click="exportExcel">📊 Export Excel</button>
        <button class="btn-pdf" @click="exportPDF">📄 Export PDF</button> -->
      </div>

      <!-- 📋 Daftar Laporan Bulanan -->
      <div class="report-list" v-if="reports.length || loadingReports">
        <h2>📚 Daftar Laporan Bulanan Anda</h2>

        <div v-if="loadingReports">Memuat laporan...</div>

        <table v-else class="report-table" v-if="reports.length">
          <thead>
            <tr>
              <th>Bulan</th>
              <th>Hadir</th>
              <th>Izin</th>
              <th>Sakit</th>
              <th>Alpa</th>
              <th>File</th>
              <th>Tanggal Upload</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="report in reports" :key="report.id">
              <td>{{ formatMonthFromNumbers(report.month, report.year) }}</td>
              <td>{{ report.presentCount }}</td>
              <td>{{ report.permissionCount }}</td>
              <td>{{ report.sickCount }}</td>
              <td>{{ report.absentCount }}</td>
              <td>
                <button class="btn-view" @click="lihatPDF(report.id)">🔍 Lihat PDF</button>
              </td>
              <td>{{ formatDate(report.createdAt) }}</td>
            </tr>
          </tbody>
        </table>

        <div v-if="!loadingReports && !reports.length">Belum ada laporan.</div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import ExcelJS from 'exceljs'
import html2pdf from 'html2pdf.js'
import logoKemenag from '../img/logo-kemenag.png'

export default {
  name: 'KaryawanAbsenPage',
  data() {
    return {
      apiBase: 'https://worthy-healing-production.up.railway.app', // ubah kalau backend beda
      selectedMonth: new Date().toISOString().slice(0, 7),
      rekapData: {
        Hadir: 0,
        Izin: 0,
        Sakit: 0,
        Alpa: 0
      },
      uploadedFile: null,
      uploadedFileName: '',
      employee: {
        id: +localStorage.getItem('id'),
        nama: localStorage.getItem('nama'),
        nik: localStorage.getItem('nik'),
        jabatan: localStorage.getItem('jabatan')
      },
      reports: [],
      loadingReports: false
    }
  },

  async mounted() {
    await this.loadReports()
  },

  methods: {
    formatMonth(month) {
      // month is "YYYY-MM"
      if (!month) return ''
      const [y, m] = month.split('-')
      const d = new Date(y, parseInt(m, 10) - 1)
      return d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
    },

    formatMonthFromNumbers(month, year) {
      // month may be number or string (1..12)
      const m = parseInt(month, 10)
      const y = parseInt(year, 10)
      if (!m || !y) return `${month}/${year}`
      const d = new Date(y, m - 1)
      return d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
    },

    formatDate(dateStr) {
      if (!dateStr) return '-'
      return new Date(dateStr).toLocaleString('id-ID')
    },

    handleFileUpload(event) {
      const file = event.target.files[0]
      if (!file) return

      // 🔹 Validasi jenis file
      if (file.type !== 'application/pdf') {
        alert('❌ Hanya file PDF yang diperbolehkan!')
        event.target.value = '' // reset input
        return
      }

      // 🔹 Validasi ukuran maksimal 250MB (250 * 1024 * 1024 byte)
      const maxSize = 100 * 1024 * 1024
      if (file.size > maxSize) {
        alert('❌ Ukuran file terlalu besar! Maksimal 100 MB.')
        event.target.value = '' // reset input
        return
      }

      // 🔹 Jika lolos semua validasi
      this.uploadedFile = file
      this.uploadedFileName = file.name
    },

    async simpanData() {
      try {
        if (!this.uploadedFile) {
          alert('❌ Harap pilih file PDF sebelum menyimpan.')
          return
        }
        console.log('employee :', this.employee)

        const [year, month] = this.selectedMonth.split('-')
        const formData = new FormData()
        formData.append('employeeId', this.employee.id)
        formData.append('month', month) // month as number string
        formData.append('year', year)
        formData.append('presentCount', this.rekapData.Hadir)
        formData.append('permissionCount', this.rekapData.Izin)
        formData.append('sickCount', this.rekapData.Sakit)
        formData.append('absentCount', this.rekapData.Alpa)
        formData.append('file', this.uploadedFile)

        const res = await axios.post(`${this.apiBase}/report/upload`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })

        alert('✅ Laporan berhasil diunggah!')
        // reset input file (optional)
        this.uploadedFile = null
        this.uploadedFileName = ''
        // reload daftar laporan
        await this.loadReports()
      } catch (error) {
        console.error('Upload error:', error?.response?.data || error)
        alert('❌ Gagal mengunggah laporan!')
      }
    },

    async loadReports() {
      try {
        this.loadingReports = true
        const res = await axios.get(`${this.apiBase}/report/rekap/${this.employee.id}`)
        console.log(res, ' <<<<<<<<<<<<<<')
        // expecting { employee: {...}, reports: [...] }
        this.reports = res.data.data.MonthlyReports || []
      } catch (err) {
        console.error('Gagal memuat data laporan:', err?.response?.data || err)
        this.reports = []
      } finally {
        this.loadingReports = false
      }
    },

    lihatPDF(reportId) {
      const url = `${this.apiBase}/report/view/${reportId}`
      window.open(url, '_blank')
    },

    async exportExcel() {
      try {
        const workbook = new ExcelJS.Workbook()
        const sheet = workbook.addWorksheet('Rekap Absensi')

        // logo (async convert)
        if (logoKemenag) {
          try {
            const base64 = await this.convertImageToBase64(logoKemenag)
            const imageId = workbook.addImage({
              base64,
              extension: 'png'
            })
            sheet.addImage(imageId, { tl: { col: 0, row: 0 }, ext: { width: 80, height: 80 } })
            sheet.getRow(1).height = 60
          } catch (e) {
            // ignore logo error
            console.warn('Logo load failed:', e)
          }
        }

        sheet.mergeCells('B1:D1')
        const titleCell = sheet.getCell('B1')
        titleCell.value = 'KANTOR KEMENTERIAN AGAMA KABUPATEN KARO'
        titleCell.font = { name: 'Arial', size: 16, bold: true }
        titleCell.alignment = { horizontal: 'center', vertical: 'middle' }

        sheet.addRow([])
        sheet.addRow(['Nama', ': ' + this.employee.nama])
        sheet.addRow(['NIP', ': ' + this.employee.nik])
        sheet.addRow(['Jabatan', ': ' + this.employee.jabatan])
        sheet.addRow(['Bulan', ': ' + this.formatMonth(this.selectedMonth)])
        sheet.addRow([])

        const header = sheet.addRow(['Status Kehadiran', 'Jumlah'])
        header.eachCell((cell) => {
          cell.font = { bold: true }
          cell.alignment = { horizontal: 'center', vertical: 'middle' }
        })

        Object.entries(this.rekapData).forEach(([status, jumlah]) => {
          sheet.addRow([status, jumlah])
        })

        if (this.uploadedFileName) {
          sheet.addRow([])
          sheet.addRow(['File Rekap Manual:', this.uploadedFileName])
        }

        sheet.columns.forEach((col) => (col.width = 25))

        const buffer = await workbook.xlsx.writeBuffer()
        const blob = new Blob([buffer], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        })
        const link = document.createElement('a')
        link.href = URL.createObjectURL(blob)
        link.download = `Rekap_Absensi_${this.selectedMonth}.xlsx`
        link.click()
      } catch (e) {
        console.error('Export Excel error:', e)
        alert('Gagal export Excel')
      }
    },

    async convertImageToBase64(imgPath) {
      const response = await fetch(imgPath)
      const blob = await response.blob()
      return new Promise((resolve) => {
        const reader = new FileReader()
        reader.onloadend = () => resolve(reader.result.split(',')[1]) // return base64 string without prefix
        reader.readAsDataURL(blob)
      })
    },

    exportPDF() {
      const element = this.$refs.rekapForm
      const opt = {
        margin: 0.3,
        filename: `Rekap_Absensi_${this.selectedMonth}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
      }
      html2pdf().set(opt).from(element).save()
    },

    logout() {
      localStorage.clear()
      alert('Anda telah logout.')
      window.location.href = '/'
    }
  }
}
</script>

<style scoped>
.header-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.btn-logout {
  background: #d9534f;
  color: #fff;
  padding: 8px 15px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  font-weight: bold;
}

.btn-logout:hover {
  background: #c9302c;
}
.karyawan-absen-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #a8e6a3, #6abf69);
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 60px 0;
  font-family: 'Poppins', sans-serif;
}

.content-container {
  width: 700px;
  background: #fff;
  border-radius: 20px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  padding: 40px 50px;
}

.page-header {
  text-align: center;
  margin-bottom: 25px;
}

.employee-info {
  display: flex;
  justify-content: space-between;
  background: #f1f8f1;
  border-left: 5px solid #3c8d40;
  padding: 12px 18px;
  border-radius: 10px;
  margin-bottom: 20px;
}

.month-selector {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 25px;
}

.rekap-inputs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px 30px;
  margin: 20px 0;
}

.rekap-row {
  display: flex;
  flex-direction: column;
}

.rekap-row label {
  font-weight: 600;
  margin-bottom: 5px;
}

.rekap-row input {
  border: 1px solid #ccc;
  border-radius: 8px;
  padding: 8px 10px;
  font-size: 14px;
}

.upload-section {
  margin-top: 20px;
  text-align: left;
}

.uploaded-file {
  color: #3c8d40;
  font-weight: 500;
  margin-top: 8px;
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 15px;
  margin-top: 25px;
}

button {
  border: none;
  border-radius: 10px;
  padding: 10px 20px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.3s;
  color: white;
}

.btn-save {
  background: #3c8d40;
}
.btn-save:hover {
  background: #6abf69;
}

.btn-excel {
  background: #1d6f42;
}
.btn-excel:hover {
  background: #2e8b57;
}

.btn-pdf {
  background: #d9534f;
}
.btn-pdf:hover {
  background: #c9302c;
}

/* report list */
.report-list {
  margin-top: 40px;
}

.report-list h2 {
  margin-bottom: 15px;
  color: #1d6f42;
}

.report-table {
  width: 100%;
  border-collapse: collapse;
  text-align: center;
  background: #f9f9f9;
  border-radius: 10px;
  overflow: hidden;
}

.report-table th {
  background: #3c8d40;
  color: white;
  padding: 10px;
}

.report-table td {
  padding: 8px 10px;
  border-bottom: 1px solid #ddd;
}

.btn-view {
  background: #3c8d40;
  color: white;
  border: none;
  padding: 6px 10px;
  border-radius: 8px;
  cursor: pointer;
}

.btn-view:hover {
  background: #5abf5e;
}
</style>

<template>
  <div class="karyawan-absen-page">
    <div class="content-container">
      <header class="page-header">
        <h1>🗓️ Laporan Absensi Bulanan</h1>
        <p>Isi laporan kehadiran Anda selama satu bulan, kemudian unduh sebagai Excel atau PDF.</p>
      </header>

      <!-- 📋 Identitas Karyawan -->
      <div class="employee-info">
        <p><strong>Nama:</strong> {{ employee.nama }}</p>
        <p><strong>NIK:</strong> {{ employee.nik }}</p>
        <p><strong>Jabatan:</strong> {{ employee.jabatan }}</p>
      </div>

      <!-- 📆 Pilih Bulan -->
      <div class="month-selector">
        <label for="bulan">Pilih Bulan:</label>
        <input type="month" id="bulan" v-model="selectedMonth" />
      </div>

      <!-- 🧾 Tabel Absensi -->
      <div class="absen-table" ref="absenTable">
        <h2 class="report-header">Kantor Kementerian Agama Kabupaten Karo</h2>
        <h3 class="report-subtitle">Laporan Absensi Bulanan</h3>

        <div class="report-employee-info">
          <p><strong>Nama:</strong> {{ employee.nama }}</p>
          <p><strong>NIK:</strong> {{ employee.nik }}</p>
          <p><strong>Jabatan:</strong> {{ employee.jabatan }}</p>
          <p><strong>Bulan:</strong> {{ formatMonth(selectedMonth) }}</p>
        </div>

        <table>
          <thead>
            <tr>
              <th>No</th>
              <th>Tanggal</th>
              <th>Status Kehadiran</th>
              <th>Catatan</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(day, i) in daysInMonth" :key="i">
              <td>{{ i + 1 }}</td>
              <td>{{ day }}</td>
              <td>
                <select v-model="absenData[day].status">
                  <option value="Hadir">Hadir</option>
                  <option value="Izin">Izin</option>
                  <option value="Sakit">Sakit</option>
                  <option value="Alpa">Alpa</option>
                </select>
              </td>
              <td>
                <input type="text" v-model="absenData[day].catatan" placeholder="Catatan..." />
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 💾 Tombol Simpan & Ekspor -->
      <div class="action-buttons">
        <button class="btn-save" @click="simpanData">💾 Simpan</button>
        <button class="btn-excel" @click="exportExcel">📊 Export Excel</button>
        <button class="btn-pdf" @click="exportPDF">📄 Export PDF</button>
      </div>
    </div>
  </div>
</template>

<script>
import ExcelJS from 'exceljs'
import html2pdf from 'html2pdf.js'
import logoKemenag from '../img/logo-kemenag.png'

export default {
  name: 'KaryawanAbsenPage',
  data() {
    return {
      selectedMonth: new Date().toISOString().slice(0, 7),
      absenData: {},
      employee: {
        nama: 'Nurdiana Rizka',
        nik: '1987654321',
        jabatan: 'Staff IT'
      }
    }
  },
  computed: {
    daysInMonth() {
      const [year, month] = this.selectedMonth.split('-').map(Number)
      const lastDay = new Date(year, month, 0).getDate()
      const days = []
      for (let i = 1; i <= lastDay; i++) {
        const tanggal = `${String(i).padStart(2, '0')}-${String(month).padStart(2, '0')}-${year}`
        if (!this.absenData[tanggal]) {
          this.absenData[tanggal] = { status: 'Hadir', catatan: '' }
        }
        days.push(tanggal)
      }
      return days
    }
  },
  methods: {
    formatMonth(month) {
      const date = new Date(month)
      return date.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
    },

    simpanData() {
      localStorage.setItem(`absen_${this.selectedMonth}`, JSON.stringify(this.absenData))
      alert('✅ Data absensi berhasil disimpan!')
    },

    async exportExcel() {
      const workbook = new ExcelJS.Workbook()
      const sheet = workbook.addWorksheet('Laporan Absensi')

      // 🖼️ Tambahkan logo
      const imageId = workbook.addImage({
        base64: await this.convertImageToBase64(logoKemenag),
        extension: 'png'
      })
      sheet.addImage(imageId, {
        tl: { col: 0, row: 0 },
        ext: { width: 80, height: 80 }
      })
      // 🔧 Atur tinggi baris pertama agar sejajar dengan logo
      sheet.getRow(1).height = 60 // nilai antara 55–65 biasanya pas untuk tinggi ±80px logo

      // 🏛️ Header utama
      sheet.mergeCells('B1:D1')
      const titleCell = sheet.getCell('B1')
      titleCell.value = 'KANTOR KEMENTERIAN AGAMA KABUPATEN KARO'
      titleCell.font = { name: 'Arial', size: 16, bold: true, color: { argb: '006400' } }
      titleCell.alignment = { horizontal: 'center', vertical: 'middle' }

      // 👤 Info pegawai
      sheet.addRow([])
      sheet.addRow(['Nama', ': ' + this.employee.nama])
      sheet.addRow(['NIK', ': ' + this.employee.nik])
      sheet.addRow(['Jabatan', ': ' + this.employee.jabatan])
      sheet.addRow(['Bulan', ': ' + this.formatMonth(this.selectedMonth)])
      sheet.addRow([])

      // 📊 Header tabel
      const headerRow = sheet.addRow(['No', 'Tanggal', 'Status Kehadiran', 'Catatan'])
      headerRow.eachCell((cell) => {
        cell.font = { bold: true, color: { argb: 'FFFFFF' } }
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '3C8D40' } }
        cell.alignment = { horizontal: 'center', vertical: 'middle' }
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        }
      })

      // 🗓️ Isi tabel
      let i = 1
      for (const [tanggal, v] of Object.entries(this.absenData)) {
        const row = sheet.addRow([i++, tanggal, v.status, v.catatan])
        row.eachCell((cell) => {
          cell.alignment = { horizontal: 'center', vertical: 'middle' }
          cell.border = {
            top: { style: 'thin' },
            left: { style: 'thin' },
            bottom: { style: 'thin' },
            right: { style: 'thin' }
          }
        })
      }

      // 🔧 Lebar kolom otomatis
      sheet.columns.forEach((col) => {
        let max = 0
        col.eachCell({ includeEmpty: true }, (cell) => {
          const val = cell.value ? cell.value.toString().length : 10
          if (val > max) max = val
        })
        col.width = max + 5
      })

      // 💾 Simpan file
      const buffer = await workbook.xlsx.writeBuffer()
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = `Laporan_Absensi_${this.selectedMonth}.xlsx`
      link.click()
    },

    async convertImageToBase64(imgPath) {
      const response = await fetch(imgPath)
      const blob = await response.blob()
      return new Promise((resolve) => {
        const reader = new FileReader()
        reader.onloadend = () => resolve(reader.result)
        reader.readAsDataURL(blob)
      })
    },

    exportPDF() {
      const element = this.$refs.absenTable
      const opt = {
        margin: 0.3,
        filename: `Laporan_Absensi_${this.selectedMonth}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
      }
      html2pdf().set(opt).from(element).save()
    }
  },
  mounted() {
    const saved = localStorage.getItem(`absen_${this.selectedMonth}`)
    if (saved) this.absenData = JSON.parse(saved)
  }
}
</script>

<style scoped>
:root {
  --moss-green-light: #a8e6a3;
  --moss-green-medium: #6abf69;
  --moss-green-dark: #3c8d40;
  --gray-light: #f5f5f5;
  --white: #ffffff;
}

.karyawan-absen-page {
  min-height: 100vh;
  background: linear-gradient(135deg, var(--moss-green-light), var(--moss-green-medium));
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 60px 0;
  font-family: 'Poppins', sans-serif;
}

.content-container {
  width: 900px;
  background: rgba(255, 255, 255, 0.97);
  border-radius: 20px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  padding: 40px 50px;
}

.page-header {
  text-align: center;
  margin-bottom: 20px;
}

.employee-info {
  display: flex;
  justify-content: space-between;
  background: #f1f8f1;
  border-left: 5px solid var(--moss-green-dark);
  padding: 12px 18px;
  border-radius: 10px;
  margin-bottom: 20px;
}

.month-selector {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
}

.absen-table {
  overflow-x: auto;
  margin-bottom: 30px;
  text-align: center;
}

.report-header {
  text-align: center;
  font-weight: 700;
  color: var(--moss-green-dark);
  margin-bottom: 0;
}

.report-subtitle {
  text-align: center;
  margin: 0 0 15px 0;
  color: #333;
}

.report-employee-info {
  text-align: left;
  margin-bottom: 10px;
}

table {
  width: 100%;
  border-collapse: collapse;
  border: 1px solid #ccc;
}

th {
  background: var(--moss-green-dark);
  color: white;
  padding: 10px;
}

td {
  padding: 8px 10px;
  border: 1px solid #ccc;
  text-align: center;
}

td input,
td select {
  padding: 6px 10px;
  border: 1px solid #ccc;
  border-radius: 6px;
  width: 90%;
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 15px;
}

button {
  border: none;
  border-radius: 10px;
  padding: 10px 20px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-save {
  background: var(--moss-green-dark);
  color: white;
}

.btn-save:hover {
  background: var(--moss-green-medium);
}

.btn-excel {
  background: #1d6f42;
  color: white;
}

.btn-excel:hover {
  background: #2e8b57;
}

.btn-pdf {
  background: #d9534f;
  color: white;
}

.btn-pdf:hover {
  background: #c9302c;
}
</style>

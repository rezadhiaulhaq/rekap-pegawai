<template>
  <div class="rekap-page">
    <div class="rekap-container">
      <!-- 🏛️ Header dengan logo -->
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

        <button class="btn btn-green" @click="filterData">Tampilkan</button>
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
      <div class="table-wrapper">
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
              <th>Keterangan</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(emp, index) in filteredData" :key="emp.nik" class="hover-row">
              <td>{{ index + 1 }}</td>
              <td>{{ emp.nama }}</td>
              <td>{{ emp.nik }}</td>
              <td>{{ emp.jabatan }}</td>
              <td>{{ emp.hadir }}</td>
              <td>{{ emp.absen }}</td>
              <td>{{ emp.izin }}</td>
              <td>{{ emp.sakit }}</td>
              <td>{{ emp.keterangan }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script>
import ExcelJS from 'exceljs'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import logoKemenag from '@/img/logo-kemenag.png'

export default {
  data() {
    return {
      selectedMonth: '',
      employees: [
        {
          nama: 'Nur',
          nik: '123456789',
          jabatan: 'Staff IT',
          hadir: 20,
          absen: 2,
          izin: 1,
          sakit: 2,
          keterangan: 'Rajin dan disiplin'
        },
        {
          nama: 'Diana',
          nik: '987654321',
          jabatan: 'Kepala Bagian',
          hadir: 22,
          absen: 1,
          izin: 0,
          sakit: 2,
          keterangan: 'Cuti keluarga'
        }
      ],
      filteredData: []
    }
  },
  computed: {
    totalHadir() {
      return this.filteredData.reduce((sum, e) => sum + e.hadir, 0)
    },
    totalSakit() {
      return this.filteredData.reduce((sum, e) => sum + e.sakit, 0)
    },
    totalIzin() {
      return this.filteredData.reduce((sum, e) => sum + e.izin, 0)
    }
  },
  mounted() {
    const now = new Date()
    this.selectedMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    this.filterData()
  },
  methods: {
    filterData() {
      this.filteredData = this.employees
    },
    getMonthYearLabel() {
      if (!this.selectedMonth) return ''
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
      return `${monthNames[Number(month) - 1]} ${year}`
    },
    async exportExcel() {
      const workbook = new ExcelJS.Workbook()
      const sheet = workbook.addWorksheet('Rekap Kehadiran')

      // === 🏛️ Tambah Logo ===
      const imageId = workbook.addImage({
        base64: await this.convertImageToBase64(logoKemenag),
        extension: 'png'
      })
      sheet.addImage(imageId, { tl: { col: 0, row: 0 }, ext: { width: 80, height: 80 } })

      // === 🏷️ Header Kantor ===
      sheet.mergeCells('B1:I1')
      const titleCell = sheet.getCell('B1')
      titleCell.value = 'KANTOR KEMENTERIAN AGAMA KABUPATEN KARO'
      titleCell.font = { name: 'Arial', size: 16, bold: true, color: { argb: '006400' } }
      titleCell.alignment = { horizontal: 'center', vertical: 'middle' }
      sheet.getRow(1).height = 30

      // === 🗓️ Subjudul Bulan ===
      sheet.mergeCells('B2:I2')
      const subtitleCell = sheet.getCell('B2')
      subtitleCell.value = `Rekap Kehadiran Bulan ${this.getMonthYearLabel()}`
      subtitleCell.font = { name: 'Arial', size: 12, italic: true, color: { argb: '333333' } }
      subtitleCell.alignment = { horizontal: 'center', vertical: 'middle' }
      sheet.getRow(2).height = 22

      // === 👤 Info Admin ===
      sheet.mergeCells('B3:I3')
      const infoCell = sheet.getCell('B3')
      infoCell.value = 'Nama: Admin | NIK: 123456 | Jabatan: Administrator'
      infoCell.font = { name: 'Arial', size: 11, color: { argb: '555555' } }
      infoCell.alignment = { horizontal: 'center', vertical: 'middle' }
      sheet.getRow(3).height = 20

      // === Spasi ===
      sheet.addRow([])

      // === 🧾 Header Tabel ===
      const header = [
        'No',
        'Nama',
        'NIK',
        'Jabatan',
        'Hadir',
        'Absen',
        'Izin',
        'Sakit',
        'Keterangan'
      ]
      const headerRow = sheet.addRow(header)
      headerRow.height = 25
      headerRow.eachCell((cell) => {
        cell.font = { bold: true, color: { argb: 'FFFFFF' } }
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '2E7D32' } }
        cell.alignment = { horizontal: 'center', vertical: 'middle' }
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        }
      })

      // === 🧍‍♂️ Data Karyawan ===
      this.filteredData.forEach((emp, i) => {
        const row = sheet.addRow([
          i + 1,
          emp.nama,
          emp.nik,
          emp.jabatan,
          emp.hadir,
          emp.absen,
          emp.izin,
          emp.sakit,
          emp.keterangan
        ])
        row.eachCell((cell) => {
          cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }
          cell.border = {
            top: { style: 'thin' },
            left: { style: 'thin' },
            bottom: { style: 'thin' },
            right: { style: 'thin' }
          }
        })
      })

      // === ✏️ Lebar kolom proporsional (bukan auto penuh) ===
      const columnWidths = [
        5, // No
        20, // Nama
        15, // NIK
        18, // Jabatan
        15, // Hadir
        10, // Absen
        10, // Izin
        10, // Sakit
        25 // Keterangan
      ]
      sheet.columns.forEach((col, index) => {
        col.width = columnWidths[index] || 15
      })

      // === 📎 Footer ===
      sheet.addRow([])
      const footer = sheet.addRow([
        '',
        '',
        '',
        'Dicetak pada:',
        new Date().toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        }),
        '',
        '',
        '',
        ''
      ])
      footer.eachCell((cell) => {
        cell.font = { italic: true, size: 10, color: { argb: '666666' } }
        cell.alignment = { horizontal: 'right' }
      })

      // === 💾 Simpan File ===
      const buffer = await workbook.xlsx.writeBuffer()
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = `Rekap_Absensi_${this.getMonthYearLabel().replace(' ', '_')}.xlsx`
      link.click()
    },

    exportPDF() {
      const doc = new jsPDF('p', 'mm', 'a4')
      doc.addImage(logoKemenag, 'PNG', 15, 10, 25, 25)
      doc.setFontSize(14)
      doc.text('KANTOR KEMENTERIAN AGAMA KABUPATEN KARO', 50, 20)
      doc.setFontSize(10)
      doc.text(`Rekap Kehadiran Bulan ${this.getMonthYearLabel()}`, 50, 28)

      autoTable(doc, {
        startY: 40,
        head: [['No', 'Nama', 'NIK', 'Jabatan', 'Hadir', 'Absen', 'Izin', 'Sakit', 'Keterangan']],
        body: this.filteredData.map((emp, i) => [
          i + 1,
          emp.nama,
          emp.nik,
          emp.jabatan,
          emp.hadir,
          emp.absen,
          emp.izin,
          emp.sakit,
          emp.keterangan
        ]),
        styles: { fontSize: 9 },
        headStyles: { fillColor: [60, 141, 64] }
      })

      doc.save(`Rekap_Absensi_${this.getMonthYearLabel().replace(' ', '_')}.pdf`)
    },
    async convertImageToBase64(imgPath) {
      const response = await fetch(imgPath)
      const blob = await response.blob()
      return new Promise((resolve) => {
        const reader = new FileReader()
        reader.onloadend = () => resolve(reader.result)
        reader.readAsDataURL(blob)
      })
    }
  }
}
</script>

<style scoped>
.rekap-page {
  background: linear-gradient(135deg, #e8f5e9, #c8e6c9);
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 50px 20px;
  font-family: 'Poppins', sans-serif;
}

.rekap-container {
  width: 95%;
  max-width: 1100px;
  background: white;
  border-radius: 20px;
  box-shadow: 0 6px 25px rgba(0, 0, 0, 0.1);
  padding: 40px 50px;
}

.rekap-header {
  display: flex;
  align-items: center;
  border-bottom: 3px solid #2e7d32;
  padding-bottom: 15px;
  margin-bottom: 25px;
}

.logo {
  width: 70px;
  height: 70px;
  margin-right: 20px;
}

.title-section h1 {
  color: #2e7d32;
  font-size: 20px;
  margin: 0;
}

.title-section h2 {
  color: #388e3c;
  font-size: 18px;
  margin: 0;
}

.title-section p {
  color: #555;
  margin-top: 5px;
}

.filter-section {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 15px;
  margin-bottom: 25px;
}

.filter-label {
  font-weight: 600;
}

.filter-input {
  border: 1px solid #ccc;
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 15px;
}

.btn {
  border: none;
  padding: 8px 14px;
  font-weight: 600;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-green {
  background-color: #2e7d32;
  color: white;
}

.btn-green:hover {
  background-color: #388e3c;
}

.btn-blue {
  background-color: #1976d2;
  color: white;
}

.btn-blue:hover {
  background-color: #1565c0;
}

.btn-red {
  background-color: #d32f2f;
  color: white;
}

.btn-red:hover {
  background-color: #b71c1c;
}

.stats-section {
  display: flex;
  gap: 15px;
  margin-bottom: 25px;
  justify-content: space-around;
}

.stat-card {
  background: #f1f8f4;
  padding: 15px 25px;
  border-radius: 10px;
  text-align: center;
  flex: 1;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.stat-card h3 {
  color: #2e7d32;
  font-size: 14px;
  margin-bottom: 5px;
}

.stat-card p {
  font-size: 20px;
  font-weight: bold;
}

.table-wrapper {
  overflow-x: auto;
  border-radius: 10px;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

th {
  background-color: #2e7d32;
  color: white;
  padding: 10px;
  text-align: center;
}

td {
  padding: 8px;
  border-bottom: 1px solid #ddd;
  text-align: center;
}

.hover-row:hover {
  background-color: #f5f5f5;
}
</style>

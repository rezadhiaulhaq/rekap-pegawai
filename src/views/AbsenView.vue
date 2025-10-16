<template>
  <div class="absensi-page">
    <div class="absensi-container">
      <!-- Header -->
      <header class="absensi-header">
        <h1>📋 Halaman Absensi Pegawai</h1>
        <p>Selamat datang, <strong>{{ username }}</strong>. Silakan lakukan absensi harian Anda di bawah ini.</p>
      </header>

      <!-- Waktu Sekarang -->
      <div class="time-section">
        <h2>{{ formattedDate }}</h2>
        <h3 class="clock">{{ formattedTime }}</h3>
      </div>

      <!-- Tombol Absen -->
      <div class="absen-section">
        <button
          class="btn-absen"
          :disabled="hasAbsenToday"
          @click="handleAbsenMasuk"
        >
          {{ hasAbsenToday ? "✅ Sudah Absen Hari Ini" : "🕓 Absen Masuk Sekarang" }}
        </button>
      </div>

      <!-- Riwayat Absensi -->
      <div class="history-section">
        <h3>📅 Riwayat Absensi</h3>
        <table class="absensi-table">
          <thead>
            <tr>
              <th>Tanggal</th>
              <th>Jam Masuk</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in history" :key="index">
              <td>{{ item.tanggal }}</td>
              <td>{{ item.jam }}</td>
              <td>
                <span class="status" :class="item.status.toLowerCase()">
                  {{ item.status }}
                </span>
              </td>
            </tr>
            <tr v-if="history.length === 0">
              <td colspan="3" style="text-align: center; color: #777;">Belum ada data absensi</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "AbsensiPage",
  data() {
    return {
      username: "Karyawan Kemenag", // nanti bisa diambil dari login
      currentTime: new Date(),
      history: [],
      hasAbsenToday: false,
    };
  },
  computed: {
    formattedDate() {
      const options = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
      return this.currentTime.toLocaleDateString("id-ID", options);
    },
    formattedTime() {
      return this.currentTime.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    },
  },
  mounted() {
    // Update jam setiap detik
    setInterval(() => {
      this.currentTime = new Date();
    }, 1000);
  },
  methods: {
    handleAbsenMasuk() {
      const today = this.currentTime.toLocaleDateString("id-ID");
      const time = this.currentTime.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });

      this.history.unshift({
        tanggal: today,
        jam: time,
        status: "Hadir",
      });

      this.hasAbsenToday = true;
      alert("✅ Absen masuk berhasil!");
    },
  },
};
</script>

<style scoped>
:root {
  --moss-green-light: #9ccf98;
  --moss-green-medium: #6ca96c;
  --moss-green-dark: #3e7b47;
  --white: #ffffff;
  --gray-light: #f8f8f8;
}

.absensi-page {
  min-height: 100vh;
  background: linear-gradient(135deg, var(--moss-green-light), var(--moss-green-medium), var(--moss-green-dark));
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding-top: 50px;
  font-family: "Poppins", sans-serif;
}

.absensi-container {
  background: rgba(255, 255, 255, 0.96);
  padding: 40px 50px;
  border-radius: 20px;
  width: 600px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
}

.absensi-header {
  text-align: center;
  margin-bottom: 30px;
}

.absensi-header h1 {
  color: var(--moss-green-dark);
  margin-bottom: 8px;
}

.absensi-header p {
  color: #333;
}

.time-section {
  text-align: center;
  margin-bottom: 30px;
}

.time-section h2 {
  font-size: 1.1rem;
  color: var(--moss-green-dark);
}

.clock {
  font-size: 2.2rem;
  font-weight: 600;
  color: #111;
  letter-spacing: 1px;
}

.absen-section {
  text-align: center;
  margin-bottom: 40px;
}

.btn-absen {
  background: var(--moss-green-dark);
  color: white;
  border: none;
  padding: 18px 50px;
  border-radius: 14px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 6px 12px rgba(62, 123, 71, 0.4);
}

.btn-absen:hover {
  background: var(--moss-green-medium);
  transform: scale(1.05);
}

.btn-absen:disabled {
  background: gray;
  cursor: not-allowed;
  box-shadow: none;
  transform: none;
}

.history-section h3 {
  color: var(--moss-green-dark);
  margin-bottom: 12px;
}

.absensi-table {
  width: 100%;
  border-collapse: collapse;
  background: var(--gray-light);
  border-radius: 10px;
  overflow: hidden;
}

.absensi-table th,
.absensi-table td {
  padding: 10px 14px;
  border-bottom: 1px solid #ddd;
  text-align: left;
}

.absensi-table th {
  background: var(--moss-green-medium);
  color: white;
}

.status {
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 6px;
  color: white;
}

.status.hadir {
  background: var(--moss-green-dark);
}
</style>

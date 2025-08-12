// Data booking yang sudah ada (simulasi database)
let bookedDates = [
    { start: '2024-12-01', end: '2024-12-05', facility: 'tangki-2000' },
    { start: '2024-12-10', end: '2024-12-15', facility: 'tangki-3000' },
    { start: '2024-12-20', end: '2024-12-25', facility: 'loading-station' }
];

// Fungsi untuk membuat kalender
function createCalendar(year, month) {
    const calendar = document.getElementById('calendar');
    calendar.innerHTML = '';
    
    // Hari dalam seminggu
    const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    days.forEach(day => {
        const dayElement = document.createElement('div');
        dayElement.textContent = day;
        dayElement.classList.add('calendar-day', 'weekday');
        calendar.appendChild(dayElement);
    });
    
    // Dapatkan tanggal pertama dan terakhir bulan
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    // Dapatkan hari pertama bulan (0 = Minggu, 1 = Senin, dst)
    const firstDayOfWeek = firstDay.getDay();
    
    // Tambahkan spasi untuk hari-hari sebelum tanggal 1
    for (let i = 0; i < firstDayOfWeek; i++) {
        const emptyDay = document.createElement('div');
        calendar.appendChild(emptyDay);
    }
    
    // Tambahkan semua tanggal dalam bulan
    for (let date = 1; date <= lastDay.getDate(); date++) {
        const dateElement = document.createElement('div');
        dateElement.classList.add('calendar-day');
        
        const currentDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(date).padStart(2, '0')}`;
        
        // Tandai akhir pekan
        const dayOfWeek = new Date(year, month, date).getDay();
        if (dayOfWeek === 0 || dayOfWeek === 6) {
            dateElement.classList.add('weekend');
        }
        
        // Tandai tanggal hari ini
        const today = new Date();
        if (date === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
            dateElement.classList.add('current');
        }
        
        // Periksa apakah tanggal ini sudah dipesan
        const isBooked = bookedDates.some(booking => {
            const bookingStart = new Date(booking.start);
            const bookingEnd = new Date(booking.end);
            const currentDateObj = new Date(currentDate);
            return currentDateObj >= bookingStart && currentDateObj <= bookingEnd;
        });
        
        if (isBooked) {
            dateElement.classList.add('booked');
        } else {
            dateElement.classList.add('available');
            dateElement.addEventListener('click', function() {
                // Isi otomatis tanggal di form
                document.getElementById('start-date').value = currentDate;
                showNotification('Tanggal mulai telah diisi. Silakan isi tanggal selesai.', 'success');
            });
        }
        
        dateElement.innerHTML = `<strong>${date}</strong>`;
        calendar.appendChild(dateElement);
    }
    
    // Update judul bulan
    const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
                       'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    document.getElementById('current-month').textContent = `${monthNames[month]} ${year}`;
}

// Navigasi kalender
let currentYear = new Date().getFullYear();
let currentMonth = new Date().getMonth();

document.getElementById('prev-month').addEventListener('click', function() {
    currentMonth--;
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }
    createCalendar(currentYear, currentMonth);
});

document.getElementById('next-month').addEventListener('click', function() {
    currentMonth++;
    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }
    createCalendar(currentYear, currentMonth);
});

// Inisialisasi kalender
createCalendar(currentYear, currentMonth);

// Fungsi untuk menampilkan notifikasi
function showNotification(message, type) {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type}`;
    notification.style.display = 'block';
    
    // Sembunyikan notifikasi setelah 5 detik
    setTimeout(() => {
        notification.style.display = 'none';
    }, 5000);
}

// Validasi form dan kirim data
document.getElementById('booking-form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const formData = new FormData(this);
    const data = Object.fromEntries(formData);
    
    // Validasi tanggal
    if (data['start-date'] > data['end-date']) {
        showNotification('Tanggal selesai tidak boleh lebih awal dari tanggal mulai.', 'error');
        return;
    }
    
    // Simulasi pemeriksaan ketersediaan
    const startDate = new Date(data['start-date']);
    const endDate = new Date(data['end-date']);
    
    const isConflict = bookedDates.some(booking => {
        const bookingStart = new Date(booking.start);
        const bookingEnd = new Date(booking.end);
        
        // Cek apakah ada tumpang tindih
        return (startDate <= bookingEnd && endDate >= bookingStart);
    });
    
    if (isConflict) {
        showNotification('Maaf, tanggal yang Anda pilih sudah dipesan. Silakan pilih tanggal lain.', 'error');
        return;
    }
    
    // Simpan data booking
    bookedDates.push({
        start: data['start-date'],
        end: data['end-date'],
        facility: data['facility']
    });
    
    // Perbarui kalender
    createCalendar(currentYear, currentMonth);
    
    // Kirim notifikasi WhatsApp
    sendWhatsAppNotification(data);
    
    // Kirim email (simulasi)
    sendEmailNotification(data);
    
    // Reset form
    this.reset();
    
    // Tampilkan pesan sukses
    showNotification('Permintaan booking Anda telah berhasil dikirim. Kami akan segera menghubungi Anda.', 'success');
});

// Fungsi untuk mengirim notifikasi WhatsApp
function sendWhatsAppNotification(data) {
    const facilityNames = {
        'tangki-2000': 'Tangki Timbun 2000 Ton',
        'tangki-3000': 'Tangki Timbun 3000 Ton',
        'tangki-5000': 'Tangki Timbun 5000 Ton',
        'loading-station': 'Loading/Unloading Station',
        'timbangan': 'Timbangan 70 Ton',
        'dermaga': 'Dermaga',
        'boiler': 'Boiler & Pendingin',
        'lainnya': data['other-facility'] || 'Lainnya'
    };
    
    const facilityName = facilityNames[data['facility']] || data['facility'];
    
    const message = `*Permintaan Booking Baru*\n\n` +
                   `*Nama:* ${data['name']}\n` +
                   `*Perusahaan:* ${data['company']}\n` +
                   `*Email:* ${data['email']}\n` +
                   `*WhatsApp:* ${data['phone']}\n` +
                   `*Fasilitas:* ${facilityName}\n` +
                   `*Tanggal:* ${data['start-date']} s/d ${data['end-date']}\n` +
                   `*Jenis Produk:* ${data['product'] || 'Tidak disebutkan'}\n` +
                   `*Pesan:* ${data['message'] || 'Tidak ada pesan tambahan'}`;
    
    // Encode message untuk URL
    const encodedMessage = encodeURIComponent(message);
    
    // Buka WhatsApp dengan pesan (untuk admin)
    window.open(`https://wa.me/6281234567890?text=${encodedMessage}`, '_blank');
}

// Fungsi untuk mengirim notifikasi email (simulasi)
function sendEmailNotification(data) {
    // Dalam implementasi nyata, ini akan mengirim ke server
    console.log('Email notification sent:', data);
}

// Tampilkan/sembunyikan field "lainnya" jika dipilih
document.getElementById('facility').addEventListener('change', function() {
    const otherField = document.getElementById('other-facility');
    if (this.value === 'lainnya') {
        otherField.parentElement.style.display = 'block';
    } else {
        otherField.parentElement.style.display = 'none';
        otherField.value = '';
    }
});

// Smooth scrolling untuk navigasi
document.querySelectorAll('nav a').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        const targetElement = document.querySelector(targetId);
        
        window.scrollTo({
            top: targetElement.offsetTop - 70,
            behavior: 'smooth'
        });
    });
});
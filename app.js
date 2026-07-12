// app.js - StaySerene SPA Engine & Interactive Business Logic

// --- Global Utilities & Navigation ---
let currentRoute = 'dashboard';

// Dynamic route mapping
const routes = {
    dashboard: renderDashboard,
    properties: renderProperties,
    bookings: renderBookings,
    checkins: renderCheckIns,
    cleaning: renderCleaning,
    maintenance: renderMaintenance
};

function initApp() {
    // Register routing
    window.addEventListener('hashchange', handleHashRoute);
    handleHashRoute(); // Initial load

    // Form Event Listeners
    document.getElementById('form-add-booking').addEventListener('submit', handleAddBooking);
    document.getElementById('form-add-property').addEventListener('submit', handleAddProperty);
    document.getElementById('form-add-cleaning').addEventListener('submit', handleAddCleaning);
    document.getElementById('form-add-maintenance').addEventListener('submit', handleAddMaintenance);

    // Initial setup of properties selectors in modals
    populatePropertySelectors();
}

function handleHashRoute() {
    const hash = window.location.hash.replace('#', '') || 'dashboard';
    if (routes[hash]) {
        navigateTo(hash, false);
    } else {
        navigateTo('dashboard', false);
    }
}

function navigateTo(route, updateHash = true) {
    currentRoute = route;
    if (updateHash) {
        window.location.hash = route;
        return;
    }

    // Update Navigation UI
    const navItems = ['dashboard', 'properties', 'bookings', 'checkins', 'cleaning', 'maintenance'];
    navItems.forEach(item => {
        // Desktop nav update
        const navEl = document.getElementById(`nav-${item}`);
        if (navEl) {
            if (item === route) {
                navEl.classList.add('text-primary', 'font-bold');
                navEl.classList.remove('text-on-surface-variant');
            } else {
                navEl.classList.remove('text-primary', 'font-bold');
                navEl.classList.add('text-on-surface-variant');
            }
        }

        // Mobile nav update
        const mobEl = document.getElementById(`mob-${item}`);
        if (mobEl) {
            if (item === route) {
                mobEl.classList.add('text-primary', 'bg-primary-container/20');
                mobEl.classList.remove('text-on-surface-variant');
            } else {
                mobEl.classList.remove('text-primary', 'bg-primary-container/20');
                mobEl.classList.add('text-on-surface-variant');
            }
        }
    });

    // Render page
    const contentArea = document.getElementById('main-content');
    contentArea.innerHTML = `<div class="page-fade-in">${routes[route]()}</div>`;
    
    // Attach event listeners for dynamic page elements
    attachPageEventListeners(route);

    // Re-populate modal options when data changes
    populatePropertySelectors();
}

// --- Modals Controller ---
function openModal(name) {
    const modal = document.getElementById(`modal-${name}`);
    if (modal) {
        modal.classList.add('show');
    }
}

function closeModal(name) {
    const modal = document.getElementById(`modal-${name}`);
    if (modal) {
        modal.classList.remove('show');
    }
}

// --- Toast System ---
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let iconName = 'info';
    if (type === 'success') iconName = 'check_circle';
    if (type === 'error') iconName = 'error';
    if (type === 'warning') iconName = 'warning';

    toast.innerHTML = `
        <span class="material-symbols-outlined">${iconName}</span>
        <div class="text-sm font-semibold">${message}</div>
    `;

    container.appendChild(toast);

    // Auto fade out
    setTimeout(() => {
        toast.classList.add('fade-out');
        toast.addEventListener('animationend', () => toast.remove());
    }, 4000);
}

// --- Dynamic Modal Pre-population ---
function populatePropertySelectors() {
    const properties = window.ssState.getProperties();
    const bookingSelect = document.getElementById('bk-property-select');
    const cleaningSelect = document.getElementById('clean-property-select');

    if (bookingSelect) {
        bookingSelect.innerHTML = properties.map(p => 
            `<option value="${p.id}" data-price="${p.price}" data-room="${p.roomNumber}" data-type="${p.type}">${p.name} (${p.roomNumber} - ${p.type}) • ฿${p.price.toLocaleString()}/คืน</option>`
        ).join('');

        // Trigger price change visually on first select item
        const updateNightlyPrice = () => {
            const selectedOpt = bookingSelect.options[bookingSelect.selectedIndex];
            if (selectedOpt) {
                const price = parseFloat(selectedOpt.getAttribute('data-price'));
                document.getElementById('bk-price-night').value = `฿${price.toLocaleString()}`;
            }
        };
        bookingSelect.onchange = updateNightlyPrice;
        updateNightlyPrice();
    }

    if (cleaningSelect) {
        cleaningSelect.innerHTML = properties.map(p => 
            `<option value="${p.roomNumber}" data-type="${p.type}">${p.roomNumber} - ${p.name} (${p.type})</option>`
        ).join('');
    }

    const maintSelect = document.getElementById('maint-property-select');
    if (maintSelect) {
        maintSelect.innerHTML = properties.map(p => 
            `<option value="${p.roomNumber}" data-name="${p.name}" data-type="${p.type}">${p.roomNumber} - ${p.name} (${p.type})</option>`
        ).join('');
    }
}

// --- Action & Form Handlers ---

function handleAddBooking(e) {
    e.preventDefault();
    
    const customerName = document.getElementById('bk-customer-name').value;
    const propertySelect = document.getElementById('bk-property-select');
    const selectedOpt = propertySelect.options[propertySelect.selectedIndex];
    
    const propertyId = selectedOpt.value;
    const propertyName = selectedOpt.text.split(' (')[0];
    const roomNumber = selectedOpt.getAttribute('data-room');
    const type = selectedOpt.getAttribute('data-type');
    const price = parseFloat(selectedOpt.getAttribute('data-price'));
    
    const checkInDate = document.getElementById('bk-checkin-date').value;
    const checkOutDate = document.getElementById('bk-checkout-date').value;
    const checkInTime = document.getElementById('bk-checkin-time').value;
    const paymentStatus = document.getElementById('bk-payment-status').value;
    const bookingStatus = document.getElementById('bk-status').value;

    // Date validations
    if (new Date(checkInDate) >= new Date(checkOutDate)) {
        showToast('วันเช็คเอาท์ต้องอยู่หลังวันเช็คอิน 📅', 'error');
        return;
    }

    // Check if room is currently under maintenance (blocked)
    const targetProperty = window.ssState.getProperties().find(p => p.id === propertyId);
    if (targetProperty && targetProperty.status === 'Maintenance') {
        showToast(`ห้องพัก ${roomNumber} อยู่ระหว่างการซ่อมบำรุง ไม่สามารถบันทึกการจองได้ในขณะนี้! 🛠`, 'error');
        return;
    }

    // Rule 1: Overbooking Check
    const conflict = window.ssState.isOverbooked(roomNumber, checkInDate, checkOutDate);
    if (conflict) {
        showToast(`ห้องพัก ${roomNumber} ถูกจองซ้อนทับ! (โดยการจอง ${conflict.id} ของ ${conflict.customerName}) ⚠️`, 'error');
        return;
    }

    // Calculate total price
    const nights = Math.ceil((new Date(checkOutDate) - new Date(checkInDate)) / (1000 * 60 * 60 * 24));
    const totalPrice = price * nights;

    // Add to State
    window.ssState.addBooking({
        customerName,
        propertyId,
        propertyName,
        roomNumber,
        type,
        checkInDate,
        checkOutDate,
        checkInTime,
        price,
        totalPrice,
        paymentStatus,
        bookingStatus
    });

    showToast(`สร้างรายการจองเรียบร้อยแล้ว! รหัสการจองชั่วคราวออกแล้ว ✨`, 'success');
    closeModal('add-booking');
    document.getElementById('form-add-booking').reset();
    navigateTo('bookings');
}

function handleAddProperty(e) {
    e.preventDefault();

    const name = document.getElementById('prop-name-input').value;
    const roomNumber = document.getElementById('prop-room-num').value;
    const type = document.getElementById('prop-type-input').value;
    const location = document.getElementById('prop-location').value;
    const price = parseFloat(document.getElementById('prop-price').value);
    const beds = parseInt(document.getElementById('prop-beds').value);
    const baths = parseInt(document.getElementById('prop-baths').value);
    const area = parseInt(document.getElementById('prop-area').value);
    const category = document.getElementById('prop-category').value;
    
    let image = document.getElementById('prop-image').value.trim();
    if (!image) {
        // Random fallbacks from unsplash
        image = "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80";
    }

    window.ssState.addProperty({
        name,
        roomNumber,
        type,
        location,
        price,
        beds,
        baths,
        area,
        category,
        image
    });

    showToast(`เพิ่มบ้านพัก ${name} (${roomNumber}) สำเร็จ! 🏡`, 'success');
    closeModal('add-property');
    document.getElementById('form-add-property').reset();
    navigateTo('properties');
}

function handleAddCleaning(e) {
    e.preventDefault();

    const select = document.getElementById('clean-property-select');
    const selectedOpt = select.options[select.selectedIndex];
    
    const roomNumber = selectedOpt.value;
    const roomType = selectedOpt.getAttribute('data-type');
    const guestName = document.getElementById('clean-staff').value;
    const notes = document.getElementById('clean-notes').value;

    window.ssState.addCleaningTask({
        roomNumber,
        roomType,
        status: "รอทำความสะอาด",
        guestName,
        notes
    });

    showToast(`เพิ่มรายการดูแลทำความสะอาดห้อง ${roomNumber} แล้ว 🧹`, 'success');
    closeModal('add-cleaning');
    document.getElementById('form-add-cleaning').reset();
    navigateTo('cleaning');
}

function handleAddMaintenance(e) {
    e.preventDefault();

    const select = document.getElementById('maint-property-select');
    const selectedOpt = select.options[select.selectedIndex];
    
    const roomNumber = selectedOpt.value;
    const propertyName = selectedOpt.getAttribute('data-name');
    const roomType = selectedOpt.getAttribute('data-type');
    const issue = document.getElementById('maint-issue').value;
    const priority = document.getElementById('maint-priority').value;
    const dateReported = document.getElementById('maint-date').value;
    const notes = document.getElementById('maint-notes').value;

    window.ssState.addMaintenance({
        roomNumber,
        propertyName,
        roomType,
        issue,
        priority,
        status: "รอดำเนินการ",
        dateReported,
        notes
    });

    showToast(`ส่งซ่อมห้อง ${roomNumber} เรียบร้อยแล้ว! สถานะห้องเปลี่ยนเป็น "ซ่อมบำรุง" 🛠`, 'success');
    closeModal('add-maintenance');
    document.getElementById('form-add-maintenance').reset();
    navigateTo('maintenance');
}


// --- Template Renderers ---

// 1. DASHBOARD VIEW
function renderDashboard() {
    const props = window.ssState.getProperties();
    const bookings = window.ssState.getBookings();
    const cleaning = window.ssState.getCleaningTasks();

    // Stats compilation
    const totalBookings = bookings.length;
    const inHouseCount = bookings.filter(b => b.bookingStatus === 'In House').length;
    const pendingCleaning = cleaning.filter(c => c.status === 'รอทำความสะอาด').length;
    const maintenanceCount = props.filter(p => p.status === 'Maintenance').length || 1; // seed fallback
    const availableRooms = props.filter(p => p.status === 'Available').length;

    return `
        <!-- Image Hero Slider Section -->
        <section class="relative w-full overflow-hidden rounded-2xl shadow-sm group h-[220px] md:h-[350px] mb-8">
            <div class="flex h-full w-[300%] hero-slider transition-transform duration-700 ease-in-out">
                <div class="w-1/3 h-full relative">
                    <img alt="Modern minimalist house exterior" class="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBkFDup1LIve-qsEjZpn6B_S_9sK3WZi2wHvFRoQf3nQgG9zoXU97sE68VV26VyBRsFnYv6u1YdhhMDtCQxamLEfxjYT6BsFmi5qKK3LIxEr037toYR3-vF_nYawnTwrsKR5Yv1Zzyyt32YNQAyGwCRcls5k9hF6DzmZ14ToPPfga7N0wngywWJTqKbZ9QBwXs92TjOzLL-M0DvnLhULg3H6C5TIrLXfOF3QFMHJxRJpO1LHm1eewc-6-FH4tn2tShaH8hdjDtMC5g"/>
                    <div class="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
                </div>
                <div class="w-1/3 h-full relative">
                    <img alt="Elegant minimalist lobby" class="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBBZ25mz0PXRgKsgt3g5B81r4V2RrNJfZq-PxYdCkEMAz55_EXUopkr5R1_jyHNhVDya926hqMCe0-MSQj7nT4862SoDZbTg6xBRbAVh6SJGOogSj-PUuhE3Q5Mmzh7s1Qy_dIzrzVSWj-F7cJ9wEBu6bsXVFq0T4KI6lx0Ev4CYaDfR8m1rpAd5S79cakxvHmVUVnWTapb-bjaTvI0_IenyNOJTJRpXG3duMG5yKIkQNIljN6B4W65z3iADk7NbfxdC3BVEE7gXUU"/>
                    <div class="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
                </div>
                <div class="w-1/3 h-full relative">
                    <img alt="Cozy Scandinavian hotel room" class="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDqeeoeUFS7xZ67xRMfJJ7A_YZXTWWZI_0WZ2OaSMXYQPaUjpFwugX6XASvktMi4s4GsTdttI_su2WlrLnKD6A8LnNnhiaw3V6i5Qm2A6hFifCp4InTxSWVyS41SS0vUkOm80xdzpa-rFU5OOYyeO7KJkB9ErQ13pyOhGf10qKrqYLDlVEHcxFfs8f0k8cK2n-kJtZcncXv7hXUCpk-yj5RIH9celQLs5nT4AW22kKC04-Kk8QbyjloMMC7LaHOvaOFu4QVWyvKOX0"/>
                    <div class="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
                </div>
            </div>
            <div class="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                <div class="w-2.5 h-2.5 rounded-full bg-white shadow-sm"></div>
                <div class="w-2.5 h-2.5 rounded-full bg-white/50 shadow-sm"></div>
                <div class="w-2.5 h-2.5 rounded-full bg-white/50 shadow-sm"></div>
            </div>
        </section>

        <!-- Welcome Section -->
        <section class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-2 mb-8">
            <div class="flex flex-col gap-1">
                <h2 class="text-2xl md:text-3xl font-bold text-on-surface font-headline-lg">สวัสดีตอนเช้า, คุณผู้จัดการ</h2>
                <p class="text-sm md:text-base text-on-surface-variant">นี่คือภาพรวมความเคลื่อนไหวของที่พัก StaySerene ในวันนี้ ✨</p>
            </div>
            <div class="flex gap-2">
                <button class="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-container text-on-primary-container font-semibold text-sm hover:opacity-90 transition-all active:scale-95 shadow-sm squishy-button" onclick="openModal('add-booking')">
                    <span class="material-symbols-outlined text-[20px]">calendar_today</span>
                    <span>จองด่วน</span>
                </button>
                <button class="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white font-semibold text-sm hover:opacity-95 transition-all active:scale-95 shadow-sm squishy-button" onclick="openModal('add-property')">
                    <span class="material-symbols-outlined text-[20px]">add_home</span>
                    <span>เพิ่มห้อง</span>
                </button>
            </div>
        </section>

        <!-- Metric Cards Grid -->
        <section class="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
            <!-- Card 1: Total Bookings -->
            <div class="soft-card p-5 flex flex-col justify-between h-[140px] cursor-pointer" onclick="navigateTo('bookings')">
                <div class="flex justify-between items-start">
                    <div class="bg-primary-container/40 p-2.5 rounded-xl text-primary">
                        <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">book_online</span>
                    </div>
                    <span class="text-primary text-xs font-semibold">+12%</span>
                </div>
                <div>
                    <p class="text-outline text-[13px] font-medium">การจองทั้งหมด</p>
                    <h3 class="text-2xl font-bold text-primary mt-0.5">${totalBookings}</h3>
                </div>
            </div>
            <!-- Card 2: In-Progress -->
            <div class="soft-card p-5 flex flex-col justify-between h-[140px] cursor-pointer" onclick="navigateTo('checkins')">
                <div class="flex justify-between items-start">
                    <div class="bg-secondary-container/40 p-2.5 rounded-xl text-secondary">
                        <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">group</span>
                    </div>
                    <span class="text-secondary text-xs font-semibold">เข้าพักอยู่</span>
                </div>
                <div>
                    <p class="text-outline text-[13px] font-medium">กำลังเข้าพัก</p>
                    <h3 class="text-2xl font-bold text-on-surface mt-0.5">${inHouseCount}</h3>
                </div>
            </div>
            <!-- Card 3: Cleaning -->
            <div class="soft-card p-5 flex flex-col justify-between h-[140px] cursor-pointer" onclick="navigateTo('cleaning')">
                <div class="flex justify-between items-start">
                    <div class="bg-error-container/40 p-2.5 rounded-xl text-error">
                        <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">cleaning_services</span>
                    </div>
                    <span class="text-error text-xs font-semibold">ด่วน ${pendingCleaning}</span>
                </div>
                <div>
                    <p class="text-outline text-[13px] font-medium">รอทำความสะอาด</p>
                    <h3 class="text-2xl font-bold text-error mt-0.5">${pendingCleaning}</h3>
                </div>
            </div>
            <!-- Card 4: Maintenance -->
            <div class="soft-card p-5 flex flex-col justify-between h-[140px] cursor-pointer" onclick="showToast('การแจ้งบำรุงรักษาปกติดี 🛠️', 'success')">
                <div class="flex justify-between items-start">
                    <div class="bg-tertiary-container/40 p-2.5 rounded-xl text-tertiary">
                        <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">build</span>
                    </div>
                    <span class="text-tertiary text-xs font-semibold">รอดำเนินการ</span>
                </div>
                <div>
                    <p class="text-outline text-[13px] font-medium">การซ่อมบำรุง</p>
                    <h3 class="text-2xl font-bold text-on-surface mt-0.5">${maintenanceCount}</h3>
                </div>
            </div>
            <!-- Card 5: Available Rooms -->
            <div class="soft-card p-5 flex flex-col justify-between h-[140px] cursor-pointer col-span-2 md:col-span-1" onclick="navigateTo('properties')">
                <div class="flex justify-between items-start">
                    <div class="bg-secondary-container/40 p-2.5 rounded-xl text-secondary">
                        <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">meeting_room</span>
                    </div>
                    <span class="text-secondary text-xs font-semibold">พร้อมขาย</span>
                </div>
                <div>
                    <p class="text-outline text-[13px] font-medium">ห้องว่างพร้อมใช้</p>
                    <h3 class="text-2xl font-bold text-on-surface mt-0.5">${availableRooms}</h3>
                </div>
            </div>
        </section>

        <!-- Quick Links / Shortcuts Section -->
        <section class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="bg-white rounded-2xl p-6 border border-surface-container cute-shadow">
                <h3 class="font-bold text-lg text-primary mb-4 flex items-center gap-2">
                    <span class="material-symbols-outlined">schedule</span>
                    <span>รายการจองล่าสุด</span>
                </h3>
                <div class="space-y-4 divide-y divide-surface-container-low max-h-[250px] overflow-y-auto custom-scrollbar">
                    ${bookings.slice(-3).reverse().map(b => `
                        <div class="flex items-center justify-between pt-3 first:pt-0">
                            <div class="flex items-center gap-3">
                                <img src="${b.customerImage}" class="w-10 h-10 rounded-full object-cover"/>
                                <div>
                                    <h4 class="font-semibold text-sm">${b.customerName}</h4>
                                    <p class="text-xs text-outline">${b.propertyName} (${b.roomNumber})</p>
                                </div>
                            </div>
                            <div class="text-right">
                                <p class="font-bold text-sm text-primary">฿${b.totalPrice.toLocaleString()}</p>
                                <span class="text-[10px] px-2 py-0.5 rounded-full ${b.paymentStatus === 'จ่ายแล้ว' ? 'bg-secondary-container text-on-secondary-container' : 'bg-primary-container text-on-primary-container'}">${b.paymentStatus}</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div class="bg-white rounded-2xl p-6 border border-surface-container cute-shadow flex flex-col justify-between">
                <div>
                    <h3 class="font-bold text-lg text-secondary mb-3 flex items-center gap-2">
                        <span class="material-symbols-outlined">tips_and_updates</span>
                        <span>คู่มือผู้จัดการ & เคล็ดลับด่วน</span>
                    </h3>
                    <ul class="space-y-3 text-sm text-on-surface-variant">
                        <li class="flex items-start gap-2">
                            <span class="material-symbols-outlined text-[18px] text-primary mt-0.5">check_circle</span>
                            <span><strong>ความปลอดภัยในการจองซ้อน:</strong> ระบบจะบล็อกการบันทึกการจองโดยอัตโนมัติหากพบห้องและวันที่ซ้อนทับกัน</span>
                        </li>
                        <li class="flex items-start gap-2">
                            <span class="material-symbols-outlined text-[18px] text-secondary mt-0.5">check_circle</span>
                            <span><strong>ระบบเชื่อมงานทำความสะอาด:</strong> เมื่อลูกค้าเช็คเอาท์ ห้องจะถูกส่งไปที่ระบบทำความสะอาดทันที เพื่อให้แม่บ้านเห็นเรียลไทม์</span>
                        </li>
                    </ul>
                </div>
                <div class="mt-6 pt-4 border-t border-surface-container flex justify-between items-center text-xs text-outline">
                    <span>แอปพลิเคชันเวอร์ชัน 1.0 (No-Framework SPA)</span>
                    <button class="text-primary font-semibold hover:underline" onclick="localStorage.clear(); window.location.reload();">ล้างข้อมูลใหม่</button>
                </div>
            </div>
        </section>
    `;
}

// 2. PROPERTIES VIEW
function renderProperties() {
    const props = window.ssState.getProperties();
    
    return `
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
                <h2 class="text-2xl md:text-3xl font-bold text-on-surface font-headline-lg">รายการบ้านพัก</h2>
                <p class="text-sm md:text-base text-on-surface-variant">ค้นหาและจัดการข้อมูลบ้านพัก ความพร้อมจำหน่าย และการทำความสะอาด</p>
            </div>
            <button class="flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-white font-semibold text-sm hover:opacity-95 transition-all active:scale-95 shadow-md shadow-primary/15 squishy-button self-start md:self-auto" onclick="openModal('add-property')">
                <span class="material-symbols-outlined text-[20px]">add_home</span>
                <span>เพิ่มบ้านพักใหม่</span>
            </button>
        </div>

        <!-- Search Bar and Category Filters -->
        <div class="flex flex-col gap-4 mb-6">
            <div class="relative w-full max-w-xl">
                <span class="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline">search</span>
                <input id="prop-search" class="w-full pl-12 pr-4 py-3.5 bg-white border border-outline-variant rounded-xl focus:border-primary focus:ring-0 outline-none text-sm transition-all" placeholder="ค้นหาตามชื่อที่พัก, หมายเลขห้อง, ทำเล..." type="text">
            </div>
            <div class="flex gap-2 overflow-x-auto no-scrollbar py-1">
                <button class="prop-cat-btn whitespace-nowrap px-6 py-2 rounded-full bg-primary text-white font-semibold text-sm shadow-sm transition-all" data-category="ทั้งหมด">ทั้งหมด</button>
                <button class="prop-cat-btn whitespace-nowrap px-6 py-2 rounded-full bg-white text-on-surface border border-outline-variant hover:border-primary hover:text-primary font-semibold text-sm transition-all" data-category="วิลล่า">วิลล่า</button>
                <button class="prop-cat-btn whitespace-nowrap px-6 py-2 rounded-full bg-white text-on-surface border border-outline-variant hover:border-primary hover:text-primary font-semibold text-sm transition-all" data-category="อพาร์ตเมนต์">อพาร์ตเมนต์</button>
                <button class="prop-cat-btn whitespace-nowrap px-6 py-2 rounded-full bg-white text-on-surface border border-outline-variant hover:border-primary hover:text-primary font-semibold text-sm transition-all" data-category="สตูดิโอ">สตูดิโอ</button>
                <button class="prop-cat-btn whitespace-nowrap px-6 py-2 rounded-full bg-white text-on-surface border border-outline-variant hover:border-primary hover:text-primary font-semibold text-sm transition-all" data-category="บ้านไม้">บ้านไม้</button>
            </div>
        </div>

        <!-- Property Grid -->
        <div id="property-grid" class="grid grid-cols-1 md:grid-cols-3 gap-6">
            ${renderPropertyGridItems(props)}
        </div>
    `;
}

function renderPropertyGridItems(properties) {
    if (properties.length === 0) {
        return `
            <div class="col-span-full py-12 flex flex-col items-center justify-center text-outline">
                <span class="material-symbols-outlined text-[64px] mb-2">home_work</span>
                <p>ไม่พบรายการบ้านพักที่ค้นหา</p>
            </div>
        `;
    }

    return properties.map(p => {
        let statusBadgeClass = '';
        let statusText = '';
        if (p.status === 'Available') { statusBadgeClass = 'badge-available'; statusText = 'ว่างพร้อมอยู่'; }
        else if (p.status === 'Occupied') { statusBadgeClass = 'badge-occupied'; statusText = 'มีผู้เข้าพัก'; }
        else if (p.status === 'Cleaning') { statusBadgeClass = 'badge-cleaning'; statusText = 'กำลังทำความสะอาด'; }
        else if (p.status === 'Needs Cleaning') { statusBadgeClass = 'badge-needs-cleaning'; statusText = 'รอทำความสะอาด'; }

        return `
            <div class="soft-card flex flex-col overflow-hidden group">
                <div class="relative h-56 overflow-hidden bg-surface-container">
                    <img class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" src="${p.image}" alt="${p.name}">
                    <div class="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1.5 rounded-full shadow-sm">
                        <span class="font-bold text-xs text-primary">★ ${p.rating.toFixed(1)}</span>
                    </div>
                    <div class="absolute top-4 left-4">
                        <span class="badge-status ${statusBadgeClass} shadow-sm">${statusText}</span>
                    </div>
                </div>
                <div class="p-5 flex flex-col gap-4 flex-grow justify-between">
                    <div class="space-y-1">
                        <div class="flex justify-between items-start gap-2">
                            <h3 class="font-bold text-lg text-on-surface truncate group-hover:text-primary transition-colors">${p.name}</h3>
                            <span class="text-xs font-bold text-secondary px-2.5 py-1 bg-secondary-container rounded-lg shrink-0">${p.roomNumber}</span>
                        </div>
                        <p class="text-xs text-on-surface-variant flex items-center gap-1">
                            <span class="material-symbols-outlined text-[16px]">location_on</span>
                            <span>${p.location}</span>
                        </p>
                    </div>

                    <div class="flex items-center justify-between border-y border-surface-container py-3 text-xs text-on-surface-variant font-medium">
                        <span class="flex items-center gap-1"><span class="material-symbols-outlined text-[18px]">bed</span>${p.beds} เตียง</span>
                        <span class="flex items-center gap-1"><span class="material-symbols-outlined text-[18px]">bathtub</span>${p.baths} ห้องน้ำ</span>
                        <span class="flex items-center gap-1"><span class="material-symbols-outlined text-[18px]">square_foot</span>${p.area} ตร.ม.</span>
                    </div>

                    <div class="flex justify-between items-center pt-1">
                        <div class="flex flex-col">
                            <span class="text-[10px] font-semibold text-outline tracking-wider">ราคาต่อคืน</span>
                            <span class="text-xl font-bold text-primary">฿${p.price.toLocaleString()} <span class="text-xs font-normal text-on-surface-variant">/ คืน</span></span>
                        </div>
                        <button class="bg-primary-container text-on-primary-container font-bold text-xs px-4 py-2.5 rounded-xl hover:opacity-90 transition-opacity squishy-button" onclick="openAddBookingWithProp('${p.id}')">จองด่วน</button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Shortcut to open booking form pre-populated
function openAddBookingWithProp(propertyId) {
    openModal('add-booking');
    const select = document.getElementById('bk-property-select');
    select.value = propertyId;
    // Trigger selector onchange event manually
    select.dispatchEvent(new Event('change'));
}
window.openAddBookingWithProp = openAddBookingWithProp;


// 3. BOOKINGS VIEW
function renderBookings() {
    const bookings = window.ssState.getBookings();
    
    // Quick calculations
    const todayCount = 12; // Design visual
    const pendingCount = bookings.filter(b => b.bookingStatus === 'Confirmed').length;
    const inHouseCount = bookings.filter(b => b.bookingStatus === 'In House').length;
    const totalTodayRevenue = 42500;

    return `
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
                <h2 class="text-2xl md:text-3xl font-bold text-on-surface font-headline-lg">รายการจองทั้งหมด</h2>
                <p class="text-sm md:text-base text-on-surface-variant">บริหารจัดการข้อมูลการจอง ตารางเวลา และข้อมูลสถานะการจ่ายเงิน</p>
            </div>
            <button class="flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-white font-semibold text-sm hover:opacity-95 transition-all active:scale-95 shadow-md shadow-primary/15 squishy-button self-start md:self-auto" onclick="openModal('add-booking')">
                <span class="material-symbols-outlined text-[20px]">calendar_today</span>
                <span>สร้างการจองใหม่</span>
            </button>
        </div>

        <!-- Search Bar -->
        <div class="flex flex-col md:flex-row items-center gap-3 mb-6 w-full">
            <div class="relative flex-grow w-full md:max-w-md">
                <span class="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline">search</span>
                <input id="booking-search" class="w-full pl-12 pr-4 py-3 bg-white border border-outline-variant rounded-xl focus:border-primary focus:ring-0 outline-none text-sm transition-all" placeholder="ค้นหาชื่อลูกค้า, รหัสการจอง หรือประเภทห้อง..." type="text">
            </div>
            <div class="flex items-center gap-2 w-full md:w-auto shrink-0 overflow-x-auto no-scrollbar">
                <button class="booking-filter-btn px-4 py-2 bg-primary text-white font-semibold text-xs rounded-full transition-all" data-filter="ทั้งหมด">ทั้งหมด</button>
                <button class="booking-filter-btn px-4 py-2 bg-white border border-outline-variant hover:border-primary text-on-surface font-semibold text-xs rounded-full transition-all" data-filter="Confirmed">ยืนยันแล้ว</button>
                <button class="booking-filter-btn px-4 py-2 bg-white border border-outline-variant hover:border-primary text-on-surface font-semibold text-xs rounded-full transition-all" data-filter="In House">เข้าพักอยู่</button>
                <button class="booking-filter-btn px-4 py-2 bg-white border border-outline-variant hover:border-primary text-on-surface font-semibold text-xs rounded-full transition-all" data-filter="Checked Out">เช็คเอาท์แล้ว</button>
            </div>
        </div>

        <!-- Quick Stats Cards -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div class="bg-primary-container/20 p-5 rounded-2xl border border-primary-container/30 flex items-center gap-4">
                <div class="bg-white p-3 rounded-full text-primary shadow-sm hidden sm:block">
                    <span class="material-symbols-outlined">calendar_month</span>
                </div>
                <div>
                    <p class="text-[11px] font-bold text-on-primary-container/80 tracking-wider">วันนี้</p>
                    <p class="text-lg font-bold text-on-primary-container">${todayCount} รายการ</p>
                </div>
            </div>
            <div class="bg-secondary-container/20 p-5 rounded-2xl border border-secondary-container/30 flex items-center gap-4">
                <div class="bg-white p-3 rounded-full text-secondary shadow-sm hidden sm:block">
                    <span class="material-symbols-outlined">pending_actions</span>
                </div>
                <div>
                    <p class="text-[11px] font-bold text-on-secondary-container/80 tracking-wider">รอยืนยันเข้าพัก</p>
                    <p class="text-lg font-bold text-on-secondary-container">${pendingCount} รายการ</p>
                </div>
            </div>
            <div class="bg-tertiary-container/20 p-5 rounded-2xl border border-tertiary-container/30 flex items-center gap-4">
                <div class="bg-white p-3 rounded-full text-tertiary shadow-sm hidden sm:block">
                    <span class="material-symbols-outlined">check_circle</span>
                </div>
                <div>
                    <p class="text-[11px] font-bold text-on-tertiary-container/80 tracking-wider">กำลังเข้าพัก</p>
                    <p class="text-lg font-bold text-on-tertiary-container">${inHouseCount} รายการ</p>
                </div>
            </div>
            <div class="bg-surface-container-highest/20 p-5 rounded-2xl border border-surface-container-highest/30 flex items-center gap-4">
                <div class="bg-white p-3 rounded-full text-outline shadow-sm hidden sm:block">
                    <span class="material-symbols-outlined">payments</span>
                </div>
                <div>
                    <p class="text-[11px] font-bold text-outline-variant tracking-wider">ยอดรวมวันนี้</p>
                    <p class="text-lg font-bold text-on-surface">฿${totalTodayRevenue.toLocaleString()}</p>
                </div>
            </div>
        </div>

        <!-- Bookings List Frame -->
        <div class="bg-white rounded-2xl cute-shadow overflow-hidden border border-surface-container">
            <!-- Table Header Desktop -->
            <div class="hidden md:grid grid-cols-12 gap-4 px-6 py-4 bg-surface-container-low border-b border-surface-container text-xs font-bold text-outline tracking-wider">
                <div class="col-span-3">ชื่อลูกค้า / รหัสการจอง</div>
                <div class="col-span-2">วันเช็คอิน</div>
                <div class="col-span-2">วันเช็คเอาท์</div>
                <div class="col-span-2">บ้านพัก / ห้องพัก</div>
                <div class="col-span-1 text-right">ยอดรวม</div>
                <div class="col-span-1.5 text-center">สถานะชำระเงิน</div>
                <div class="col-span-0.5"></div>
            </div>

            <!-- Booking Cards Container -->
            <div id="booking-list-container" class="divide-y divide-surface-container-low">
                ${renderBookingItems(bookings)}
            </div>
        </div>
    `;
}

function renderBookingItems(bookings) {
    if (bookings.length === 0) {
        return `
            <div class="py-12 flex flex-col items-center justify-center text-outline">
                <span class="material-symbols-outlined text-[64px] mb-2">calendar_today</span>
                <p>ไม่พบประวัติการจองห้องพัก</p>
            </div>
        `;
    }

    return bookings.map(b => {
        let paymentBadgeClass = '';
        if (b.paymentStatus === 'จ่ายแล้ว') paymentBadgeClass = 'bg-secondary-container text-on-secondary-container';
        else paymentBadgeClass = 'bg-primary-container text-on-primary-container';

        let statusText = '';
        let statusColor = '';
        if (b.bookingStatus === 'Confirmed') { statusText = 'ยืนยันแล้ว'; statusColor = 'text-primary'; }
        else if (b.bookingStatus === 'In House') { statusText = 'กำลังเข้าพัก'; statusColor = 'text-secondary'; }
        else if (b.bookingStatus === 'Checked Out') { statusText = 'เช็คเอาท์แล้ว'; statusColor = 'text-outline'; }
        else if (b.bookingStatus === 'Cancelled') { statusText = 'ยกเลิกแล้ว'; statusColor = 'text-error'; }

        return `
            <div class="grid grid-cols-1 md:grid-cols-12 gap-4 px-6 py-5 items-center hover:bg-surface-container-lowest transition-colors group">
                <div class="col-span-3 flex items-center gap-3">
                    <img src="${b.customerImage}" class="w-11 h-11 rounded-full object-cover shrink-0 bg-surface-container-high" alt="${b.customerName}"/>
                    <div class="overflow-hidden">
                        <p class="font-bold text-sm text-on-surface truncate">${b.customerName}</p>
                        <p class="text-[11px] font-semibold text-outline mt-0.5">${b.id} • <span class="${statusColor}">${statusText}</span></p>
                    </div>
                </div>
                <div class="col-span-2">
                    <div class="flex flex-col text-xs md:text-sm">
                        <span class="font-medium text-on-surface">${formatThaiDate(b.checkInDate)}</span>
                        <span class="text-[11px] text-outline mt-0.5">${b.checkInTime}</span>
                    </div>
                </div>
                <div class="col-span-2">
                    <div class="flex flex-col text-xs md:text-sm">
                        <span class="font-medium text-on-surface">${formatThaiDate(b.checkOutDate)}</span>
                        <span class="text-[11px] text-outline mt-0.5">12:00 น.</span>
                    </div>
                </div>
                <div class="col-span-2">
                    <div class="flex items-center gap-1.5 text-xs md:text-sm">
                        <span class="material-symbols-outlined text-secondary text-[18px]">king_bed</span>
                        <span class="font-medium text-on-surface-variant truncate">${b.propertyName} (${b.roomNumber})</span>
                    </div>
                </div>
                <div class="col-span-1 text-left md:text-right">
                    <p class="font-bold text-sm text-primary">฿${b.totalPrice.toLocaleString()}</p>
                </div>
                <div class="col-span-2 flex justify-start md:justify-center items-center gap-2">
                    <span class="px-3.5 py-1.5 rounded-full font-bold text-xs ${paymentBadgeClass} shrink-0">${b.paymentStatus}</span>
                    
                    <!-- Context Actions (Checkin / Checkout) -->
                    ${b.bookingStatus === 'Confirmed' ? `
                        <button class="bg-secondary text-white font-bold text-xs px-2.5 py-1.5 rounded-lg hover:opacity-90 active:scale-95 transition-all" onclick="changeBookingStatus('${b.id}', 'In House')">เช็คอิน</button>
                    ` : ''}
                    ${b.bookingStatus === 'In House' ? `
                        <button class="bg-primary text-white font-bold text-xs px-2.5 py-1.5 rounded-lg hover:opacity-90 active:scale-95 transition-all" onclick="changeBookingStatus('${b.id}', 'Checked Out')">เช็คเอาท์</button>
                    ` : ''}
                </div>
            </div>
        `;
    }).join('');
}

// Global actions triggers
function changeBookingStatus(bookingId, status) {
    window.ssState.updateBookingStatus(bookingId, status);
    showToast(`อัปเดตสถานะการจอง ${bookingId} เป็น ${status === 'In House' ? 'เช็คอินสำเร็จ' : 'เช็คเอาท์สำเร็จ'} แล้ว ✨`, 'success');
    navigateTo(currentRoute); // Refresh page view
}
window.changeBookingStatus = changeBookingStatus;


// 4. CHECK-INS VIEW
function renderCheckIns() {
    const bookings = window.ssState.getBookings().filter(b => b.bookingStatus === 'In House');

    return `
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
                <h2 class="text-2xl md:text-3xl font-bold text-on-surface font-headline-lg">รายการผู้เข้าพักปัจจุบัน (In-House)</h2>
                <p class="text-sm md:text-base text-on-surface-variant">ดูแลข้อมูลการลงทะเบียนเข้าพัก การบริการ และการเช็คเอาท์ลูกค้า</p>
            </div>
        </div>

        <!-- Search Area -->
        <div class="mb-6 space-y-4 max-w-2xl">
            <div class="relative">
                <span class="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline">search</span>
                <input id="guest-search" class="w-full pl-12 pr-4 py-3.5 bg-white border border-outline-variant rounded-xl focus:border-primary focus:ring-0 outline-none text-sm transition-all" placeholder="ค้นหารายชื่อแขก หรือเลขห้องพัก..." type="text"/>
            </div>
        </div>

        <!-- Guest Cards Grid -->
        <div id="guest-grid" class="grid grid-cols-1 md:grid-cols-2 gap-6">
            ${renderGuestCards(bookings)}
        </div>
    `;
}

function renderGuestCards(guests) {
    if (guests.length === 0) {
        return `
            <div class="col-span-full py-12 flex flex-col items-center justify-center text-outline">
                <span class="material-symbols-outlined text-[64px] mb-2">group</span>
                <p>ขณะนี้ไม่มีแขกที่กำลังพักอาศัยอยู่</p>
            </div>
        `;
    }

    return guests.map(g => {
        // Find if check-out date is today
        const todayStr = new Date().toISOString().split('T')[0];
        const isCheckoutToday = g.checkOutDate <= todayStr;

        return `
            <div class="bg-white rounded-3xl p-6 cute-shadow flex flex-col gap-5 border border-surface-variant/30 hover:scale-[1.01] transition-transform duration-300 relative overflow-hidden">
                ${isCheckoutToday ? `
                    <div class="absolute top-0 right-0 w-24 h-24 bg-primary-container/20 rounded-bl-[4rem] -mr-8 -mt-8"></div>
                ` : ''}
                
                <div class="flex justify-between items-start z-10 gap-2">
                    <div class="flex items-center gap-4">
                        <img src="${g.customerImage}" class="w-14 h-14 rounded-2xl object-cover bg-surface-container-high shrink-0" alt="${g.customerName}"/>
                        <div class="overflow-hidden">
                            <h3 class="font-bold text-primary text-[18px] truncate">${g.customerName}</h3>
                            <div class="flex items-center gap-1 text-on-surface-variant">
                                <span class="material-symbols-outlined text-[16px]">meeting_room</span>
                                <span class="text-xs font-semibold">${g.propertyName} • ห้อง ${g.roomNumber}</span>
                            </div>
                        </div>
                    </div>
                    
                    <span class="px-3.5 py-1 rounded-full text-[11px] font-bold shrink-0 flex items-center gap-1.5 ${isCheckoutToday ? 'bg-error-container text-on-error-container' : 'bg-secondary-container text-on-secondary-container'}">
                        <span class="w-1.5 h-1.5 rounded-full ${isCheckoutToday ? 'bg-error' : 'bg-secondary animate-pulse'}"></span>
                        ${isCheckoutToday ? 'เตรียมเช็คเอาท์วันนี้' : 'กำลังเข้าพัก'}
                    </span>
                </div>

                <div class="grid grid-cols-2 gap-4 bg-background rounded-2xl p-4 z-10 text-xs">
                    <div class="space-y-1">
                        <p class="text-outline font-bold uppercase tracking-wider">เช็คอิน</p>
                        <p class="font-semibold text-on-surface flex items-center gap-1.5">
                            <span class="material-symbols-outlined text-primary text-[16px]">login</span>
                            ${formatThaiDate(g.checkInDate)} • ${g.checkInTime}
                        </p>
                    </div>
                    <div class="space-y-1">
                        <p class="text-outline font-bold uppercase tracking-wider">เช็คเอาท์</p>
                        <p class="font-semibold text-on-surface flex items-center gap-1.5">
                            <span class="material-symbols-outlined text-primary text-[16px]">logout</span>
                            ${formatThaiDate(g.checkOutDate)} • 12:00 น.
                        </p>
                    </div>
                </div>

                <div class="flex gap-2 z-10 mt-1">
                    <button class="flex-1 py-3 bg-primary-container text-on-primary-container font-bold text-xs rounded-xl hover:opacity-90 active:scale-95 transition-all squishy-button" onclick="showGuestDetails('${g.id}')">ดูรายละเอียด</button>
                    <button class="flex-1 py-3 bg-primary text-white font-bold text-xs rounded-xl hover:opacity-95 shadow-md shadow-primary/10 active:scale-95 transition-all squishy-button" onclick="changeBookingStatus('${g.id}', 'Checked Out')">เช็คเอาท์</button>
                </div>
            </div>
        `;
    }).join('');
}

function showGuestDetails(bookingId) {
    const bookings = window.ssState.getBookings();
    const b = bookings.find(x => x.id === bookingId);
    if (b) {
        showToast(`ใบจอง ${b.id}: พักอาศัย ฿${b.price.toLocaleString()}/คืน ยอดรวม ฿${b.totalPrice.toLocaleString()} ชำระผ่าน ${b.paymentStatus}`, 'warning');
    }
}
window.showGuestDetails = showGuestDetails;


// 5. CLEANING VIEW
function renderCleaning() {
    const tasks = window.ssState.getCleaningTasks();
    const pendingTasks = tasks.filter(t => t.status === 'รอทำความสะอาด').length;

    return `
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
                <h2 class="text-2xl md:text-3xl font-bold text-on-surface font-headline-lg">รายการดูแลทำความสะอาด</h2>
                <p class="text-sm md:text-base text-on-surface-variant">ติดตามสถานะการทำความสะอาดห้องพัก มอบหมายพนักงาน และบันทึกหมายเหตุ</p>
            </div>
        </div>

        <!-- Summary Banner Card -->
        <section class="mb-8">
            <div class="bg-primary-container p-6 rounded-2xl shadow-sm relative overflow-hidden flex items-center justify-between">
                <div class="absolute -top-10 -right-10 w-32 h-32 bg-on-primary-container opacity-5 rounded-full blur-2xl"></div>
                <div class="z-10">
                    <h2 class="text-xs font-bold text-on-primary-container opacity-80 uppercase tracking-wider mb-1">สรุปสถานะวันนี้</h2>
                    <p class="text-base font-semibold text-on-primary-container">ห้องที่กำลังต้องการแม่บ้านเร่งด่วน</p>
                </div>
                <div class="z-10 flex items-baseline gap-1 bg-white px-5 py-2.5 rounded-2xl shadow-sm">
                    <span class="text-3xl font-bold text-primary">${pendingTasks}</span>
                    <span class="text-xs font-bold text-on-surface-variant">ห้อง</span>
                </div>
            </div>
        </section>

        <!-- Two Columns Layout for Cleaning and New Task form -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <!-- Left Side: Task list queue (2 cols width) -->
            <div class="lg:col-span-2 space-y-4">
                <div class="flex justify-between items-center px-1">
                    <h3 class="text-lg font-bold text-on-surface">คิวทำความสะอาดห้องพัก</h3>
                    <span class="text-[11px] font-bold text-secondary px-3 py-1 bg-secondary-container rounded-full animate-pulse">อัปเดตเรียลไทม์</span>
                </div>
                
                <div id="cleaning-list-container" class="space-y-3">
                    ${renderCleaningTaskItems(tasks)}
                </div>
            </div>

            <!-- Right Side: Fast Quick Form -->
            <div class="bg-tertiary-container/30 p-6 rounded-2xl border border-tertiary-container/20 space-y-5 h-fit">
                <div class="flex items-center gap-2">
                    <span class="material-symbols-outlined text-tertiary">add_circle</span>
                    <h3 class="text-lg font-bold text-tertiary">สร้างงานด่วน</h3>
                </div>
                <div class="space-y-4 text-xs font-medium text-on-surface-variant">
                    <div class="space-y-1">
                        <label class="font-bold" for="quick-clean-select">เลือกห้องพัก</label>
                        <select class="w-full h-12 px-4 bg-white border border-outline-variant rounded-xl focus:ring-0 focus:border-primary outline-none transition-all" id="quick-clean-select">
                            <!-- Injected via JS -->
                        </select>
                    </div>
                    <div class="space-y-1">
                        <label class="font-bold" for="quick-clean-staff">ผู้รับผิดชอบ / ลูกค้าล่าสุด</label>
                        <input class="w-full h-12 px-4 bg-white border border-outline-variant rounded-xl focus:ring-0 focus:border-primary outline-none transition-all" id="quick-clean-staff" placeholder="เช่น คุณสมศรี สุขใจ" type="text"/>
                    </div>
                    <div class="space-y-1">
                        <label class="font-bold" for="quick-clean-notes">หมายเหตุ</label>
                        <textarea class="w-full p-4 bg-white border border-outline-variant rounded-xl focus:ring-0 focus:border-primary outline-none transition-all" id="quick-clean-notes" placeholder="รายละเอียดอื่นๆ เช่น ต้องการผ้าเช็ดตัวใหม่..." rows="3"></textarea>
                    </div>
                    <button class="w-full h-12 bg-primary text-white font-bold rounded-xl squishy-button shadow-md shadow-primary/10 flex items-center justify-center gap-2 hover:opacity-95" onclick="triggerQuickCleanTask()">
                        <span class="material-symbols-outlined">save</span>
                        <span>บันทึกข้อมูลคิวทำความสะอาด</span>
                    </button>
                </div>
            </div>
        </div>
    `;
}

function renderCleaningTaskItems(tasks) {
    if (tasks.length === 0) {
        return `
            <div class="py-12 bg-white rounded-2xl cute-shadow flex flex-col items-center justify-center text-outline">
                <span class="material-symbols-outlined text-[64px] mb-2">mop</span>
                <p>ไม่มีคิวทำความสะอาดในขณะนี้</p>
            </div>
        `;
    }

    return tasks.map(t => {
        let statusBadgeClass = '';
        if (t.status === 'รอทำความสะอาด') statusBadgeClass = 'bg-error-container text-on-error-container';
        else if (t.status === 'กำลังทำความสะอาด') statusBadgeClass = 'bg-tertiary-container text-on-tertiary-container';
        else if (t.status === 'เสร็จสิ้น') statusBadgeClass = 'bg-secondary-container text-on-secondary-container';

        return `
            <div class="bg-white p-5 rounded-2xl border border-surface-container cute-shadow flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-surface-container-low transition-colors">
                <div class="flex items-center gap-4">
                    <div class="w-12 h-12 bg-secondary-container rounded-xl flex-shrink-0 flex items-center justify-center text-on-secondary-container font-bold text-base shadow-sm">
                        ${t.roomNumber}
                    </div>
                    <div class="overflow-hidden">
                        <p class="font-bold text-sm text-on-surface truncate">${t.roomType}</p>
                        <div class="flex items-center gap-1.5 text-xs text-outline mt-0.5">
                            <span class="material-symbols-outlined text-[15px]">person</span>
                            <span class="font-semibold truncate">${t.guestName}</span>
                            <span>•</span>
                            <span>${t.updatedAt}</span>
                        </div>
                    </div>
                </div>
                
                <div class="flex items-center gap-3 w-full sm:w-auto shrink-0 justify-between sm:justify-start">
                    <span class="px-3.5 py-1.5 rounded-full text-xs font-bold ${statusBadgeClass}">${t.status}</span>
                    
                    <!-- Quick Dropdown Action to change status -->
                    <div class="relative">
                        <select class="bg-surface-container text-on-surface border-none rounded-xl text-xs font-bold py-2 px-3 pr-8 focus:ring-0 active:scale-95 transition-transform" onchange="triggerUpdateCleaningStatus('${t.id}', this.value)">
                            <option value="">เปลี่ยนสถานะ...</option>
                            <option value="รอทำความสะอาด" ${t.status === 'รอทำความสะอาด' ? 'disabled' : ''}>รอทำความสะอาด</option>
                            <option value="กำลังทำความสะอาด" ${t.status === 'กำลังทำความสะอาด' ? 'disabled' : ''}>กำลังทำความสะอาด</option>
                            <option value="เสร็จสิ้น" ${t.status === 'เสร็จสิ้น' ? 'disabled' : ''}>ทำความสะอาดแล้ว (ว่างพร้อมใช้)</option>
                        </select>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function triggerUpdateCleaningStatus(taskId, status) {
    if (!status) return;
    window.ssState.updateCleaningStatus(taskId, status);
    
    let msg = `ห้องได้รับการเปลี่ยนสถานะเป็น ${status} แล้ว`;
    if (status === 'เสร็จสิ้น') msg = `ทำความสะอาดห้องพักเสร็จสิ้น! ห้องพร้อมสำหรับการขายและเปิดให้เช็คอินต่อได้ทันที 🏡`;
    
    showToast(msg, 'success');
    navigateTo('cleaning');
}
window.triggerUpdateCleaningStatus = triggerUpdateCleaningStatus;

function triggerQuickCleanTask() {
    const select = document.getElementById('quick-clean-select');
    const selectedOpt = select.options[select.selectedIndex];
    
    const roomNumber = selectedOpt.value;
    const roomType = selectedOpt.getAttribute('data-type');
    const guestName = document.getElementById('quick-clean-staff').value;
    const notes = document.getElementById('quick-clean-notes').value;

    if (!guestName) {
        showToast('กรุณาระบุผู้รับผิดชอบ ⚠️', 'error');
        return;
    }

    window.ssState.addCleaningTask({
        roomNumber,
        roomType,
        status: "รอทำความสะอาด",
        guestName,
        notes
    });

    showToast(`เพิ่มคิวทำความสะอาดห้องพัก ${roomNumber} ด่วนแล้ว! 🧹`, 'success');
    
    // Clear quick form
    document.getElementById('quick-clean-staff').value = '';
    document.getElementById('quick-clean-notes').value = '';
    
    navigateTo('cleaning');
}
window.triggerQuickCleanTask = triggerQuickCleanTask;


// --- Event Attachments per page ---
function attachPageEventListeners(route) {
    if (route === 'properties') {
        const searchInput = document.getElementById('prop-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                const query = e.target.value.toLowerCase().trim();
                filterProperties(query);
            });
        }

        // Category filter buttons
        document.querySelectorAll('.prop-cat-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                // Remove primary class from other category buttons
                document.querySelectorAll('.prop-cat-btn').forEach(b => {
                    b.className = 'prop-cat-btn whitespace-nowrap px-6 py-2 rounded-full bg-white text-on-surface border border-outline-variant hover:border-primary hover:text-primary font-semibold text-sm transition-all';
                });
                
                // Add active style to this button
                this.className = 'prop-cat-btn whitespace-nowrap px-6 py-2 rounded-full bg-primary text-white font-semibold text-sm shadow-sm transition-all';
                
                const category = this.getAttribute('data-category');
                filterProperties(null, category);
            });
        });
    }

    if (route === 'bookings') {
        const searchInput = document.getElementById('booking-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                const query = e.target.value.toLowerCase().trim();
                filterBookings(query);
            });
        }

        // Filter status buttons
        document.querySelectorAll('.booking-filter-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                document.querySelectorAll('.booking-filter-btn').forEach(b => {
                    b.className = 'booking-filter-btn px-4 py-2 bg-white border border-outline-variant hover:border-primary text-on-surface font-semibold text-xs rounded-full transition-all';
                });
                this.className = 'booking-filter-btn px-4 py-2 bg-primary text-white font-semibold text-xs rounded-full transition-all';

                const filterValue = this.getAttribute('data-filter');
                filterBookings(null, filterValue);
            });
        });
    }

    if (route === 'checkins') {
        const searchInput = document.getElementById('guest-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                const query = e.target.value.toLowerCase().trim();
                filterGuests(query);
            });
        }
    }

    if (route === 'cleaning') {
        // Prepopulate the quick clean select dropdown
        const properties = window.ssState.getProperties();
        const quickCleanSelect = document.getElementById('quick-clean-select');
        if (quickCleanSelect) {
            quickCleanSelect.innerHTML = properties.map(p => 
                `<option value="${p.roomNumber}" data-type="${p.type}">${p.roomNumber} - ${p.name}</option>`
            ).join('');
        }
    }

    if (route === 'maintenance') {
        const searchInput = document.getElementById('maint-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                const query = e.target.value.toLowerCase().trim();
                filterMaintenance(query);
            });
        }

        // Status filter buttons
        document.querySelectorAll('.maint-filter-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                document.querySelectorAll('.maint-filter-btn').forEach(b => {
                    b.className = 'maint-filter-btn px-4 py-2 bg-white border border-outline-variant hover:border-primary text-on-surface font-semibold text-xs rounded-full transition-all';
                });
                this.className = 'maint-filter-btn px-4 py-2 bg-primary text-white font-semibold text-xs rounded-full transition-all';
                
                const filterValue = this.getAttribute('data-filter');
                filterMaintenance(null, filterValue);
            });
        });

        // Priority filter buttons
        document.querySelectorAll('.maint-priority-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                document.querySelectorAll('.maint-priority-btn').forEach(b => {
                    b.className = 'maint-priority-btn px-3 py-1 bg-white border border-outline-variant text-on-surface font-semibold rounded-lg transition-all';
                });
                this.className = 'maint-priority-btn px-3 py-1 bg-surface-container font-semibold rounded-lg hover:bg-surface-container-high transition-all';
                
                const priority = this.getAttribute('data-priority');
                if (priority === 'ด่วนมาก') this.className = 'maint-priority-btn px-3 py-1 bg-[#ffdad6] text-[#93000a] border border-[#ffb4ab] font-bold rounded-lg transition-all';
                else if (priority === 'ปานกลาง') this.className = 'maint-priority-btn px-3 py-1 bg-[#e8e2d0] text-[#4a4739] border border-[#ccc6b5] font-bold rounded-lg transition-all';
                else if (priority === 'ทั่วไป') this.className = 'maint-priority-btn px-3 py-1 bg-surface-container border border-outline-variant text-on-surface font-bold rounded-lg transition-all';
                
                filterMaintenance(null, null, priority);
            });
        });

        // Default set date in the add-maintenance modal date input to today
        const maintDateInput = document.getElementById('maint-date');
        if (maintDateInput) {
            maintDateInput.value = new Date().toISOString().split('T')[0];
        }
    }
}

// --- Filtering Logic Functions ---

function filterProperties(query = null, category = null) {
    let properties = window.ssState.getProperties();
    const searchVal = query || document.getElementById('prop-search').value.toLowerCase().trim();
    
    // Find active category
    let activeCat = category;
    if (!activeCat) {
        const activeBtn = Array.from(document.querySelectorAll('.prop-cat-btn')).find(b => b.classList.contains('bg-primary'));
        activeCat = activeBtn ? activeBtn.getAttribute('data-category') : 'ทั้งหมด';
    }

    if (activeCat !== 'ทั้งหมด') {
        properties = properties.filter(p => p.category === activeCat);
    }

    if (searchVal) {
        properties = properties.filter(p => 
            p.name.toLowerCase().includes(searchVal) ||
            p.roomNumber.toLowerCase().includes(searchVal) ||
            p.location.toLowerCase().includes(searchVal) ||
            p.type.toLowerCase().includes(searchVal)
        );
    }

    const grid = document.getElementById('property-grid');
    if (grid) {
        grid.innerHTML = renderPropertyGridItems(properties);
    }
}

function filterBookings(query = null, filterValue = null) {
    let bookings = window.ssState.getBookings();
    const searchVal = query || document.getElementById('booking-search').value.toLowerCase().trim();
    
    let activeFilter = filterValue;
    if (!activeFilter) {
        const activeBtn = Array.from(document.querySelectorAll('.booking-filter-btn')).find(b => b.classList.contains('bg-primary'));
        activeFilter = activeBtn ? activeBtn.getAttribute('data-filter') : 'ทั้งหมด';
    }

    if (activeFilter !== 'ทั้งหมด') {
        bookings = bookings.filter(b => b.bookingStatus === activeFilter);
    }

    if (searchVal) {
        bookings = bookings.filter(b => 
            b.customerName.toLowerCase().includes(searchVal) ||
            b.id.toLowerCase().includes(searchVal) ||
            b.propertyName.toLowerCase().includes(searchVal) ||
            b.roomNumber.toLowerCase().includes(searchVal)
        );
    }

    const container = document.getElementById('booking-list-container');
    if (container) {
        container.innerHTML = renderBookingItems(bookings);
    }
}

function filterGuests(query) {
    let guests = window.ssState.getBookings().filter(b => b.bookingStatus === 'In House');
    
    if (query) {
        guests = guests.filter(g => 
            g.customerName.toLowerCase().includes(query) ||
            g.roomNumber.toLowerCase().includes(query) ||
            g.propertyName.toLowerCase().includes(query)
        );
    }

    const grid = document.getElementById('guest-grid');
    if (grid) {
        grid.innerHTML = renderGuestCards(guests);
    }
}

// --- Thai Date Formatter Helper ---
function formatThaiDate(dateString) {
    const dates = new Date(dateString);
    const months = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
    const day = dates.getDate();
    const month = months[dates.getMonth()];
    const year = dates.getFullYear() + 543 - 2500; // short year format
    return `${day} ${month} ${year}`;
}

// 6. MAINTENANCE VIEW
function renderMaintenance() {
    const tasks = window.ssState.getMaintenance();
    
    // Stats calculation
    const total = tasks.length;
    const pending = tasks.filter(t => t.status === 'รอดำเนินการ').length;
    const inProgress = tasks.filter(t => t.status === 'กำลังดำเนินการ').length;
    const completed = tasks.filter(t => t.status === 'เสร็จสิ้น').length;

    return `
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
                <h2 class="text-2xl md:text-3xl font-bold text-on-surface font-headline-lg">ระบบซ่อมแซมและบำรุงรักษา</h2>
                <p class="text-sm md:text-base text-on-surface-variant">บันทึกแจ้งซ่อมห้องพัก ติดตามสถานะงานช่าง และประวัติการซ่อมบำรุง</p>
            </div>
            <button class="flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-white font-semibold text-sm hover:opacity-95 transition-all active:scale-95 shadow-md shadow-primary/15 squishy-button self-start md:self-auto" onclick="openModal('add-maintenance')">
                <span class="material-symbols-outlined text-[20px]">build</span>
                <span>บันทึกแจ้งซ่อมใหม่</span>
            </button>
        </div>

        <!-- Quick Stats Grid -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div class="bg-primary-container/20 p-5 rounded-2xl border border-primary-container/30 flex items-center gap-4">
                <div class="bg-white p-3 rounded-full text-primary shadow-sm hidden sm:block">
                    <span class="material-symbols-outlined">build</span>
                </div>
                <div>
                    <p class="text-[11px] font-bold text-on-primary-container/80 tracking-wider">แจ้งซ่อมทั้งหมด</p>
                    <p class="text-lg font-bold text-on-primary-container">${total} รายการ</p>
                </div>
            </div>
            <div class="bg-error-container/20 p-5 rounded-2xl border border-error-container/30 flex items-center gap-4">
                <div class="bg-white p-3 rounded-full text-error shadow-sm hidden sm:block">
                    <span class="material-symbols-outlined">report</span>
                </div>
                <div>
                    <p class="text-[11px] font-bold text-on-error-container/80 tracking-wider">รอดำเนินการ</p>
                    <p class="text-lg font-bold text-error">${pending} รายการ</p>
                </div>
            </div>
            <div class="bg-tertiary-container/20 p-5 rounded-2xl border border-tertiary-container/30 flex items-center gap-4">
                <div class="bg-white p-3 rounded-full text-tertiary shadow-sm hidden sm:block">
                    <span class="material-symbols-outlined">engineering</span>
                </div>
                <div>
                    <p class="text-[11px] font-bold text-on-tertiary-container/80 tracking-wider">กำลังดำเนินการ</p>
                    <p class="text-lg font-bold text-on-tertiary-container">${inProgress} รายการ</p>
                </div>
            </div>
            <div class="bg-secondary-container/20 p-5 rounded-2xl border border-secondary-container/30 flex items-center gap-4">
                <div class="bg-white p-3 rounded-full text-secondary shadow-sm hidden sm:block">
                    <span class="material-symbols-outlined">check_circle</span>
                </div>
                <div>
                    <p class="text-[11px] font-bold text-on-secondary-container/80 tracking-wider">ซ่อมเสร็จสิ้น</p>
                    <p class="text-lg font-bold text-on-secondary-container">${completed} รายการ</p>
                </div>
            </div>
        </div>

        <!-- Search Bar and Category Filters -->
        <div class="flex flex-col gap-4 mb-6">
            <div class="flex flex-col md:flex-row items-center gap-3 w-full">
                <div class="relative flex-grow w-full md:max-w-md">
                    <span class="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline">search</span>
                    <input id="maint-search" class="w-full pl-12 pr-4 py-3 bg-white border border-outline-variant rounded-xl focus:border-primary focus:ring-0 outline-none text-sm transition-all" placeholder="ค้นหาห้องพัก หรืออาการชำรุด..." type="text">
                </div>
                <div class="flex items-center gap-2 w-full md:w-auto shrink-0 overflow-x-auto no-scrollbar py-1">
                    <button class="maint-filter-btn px-4 py-2 bg-primary text-white font-semibold text-xs rounded-full transition-all" data-filter="ทั้งหมด">ทั้งหมด</button>
                    <button class="maint-filter-btn px-4 py-2 bg-white border border-outline-variant hover:border-primary text-on-surface font-semibold text-xs rounded-full transition-all" data-filter="รอดำเนินการ">รอดำเนินการ</button>
                    <button class="maint-filter-btn px-4 py-2 bg-white border border-outline-variant hover:border-primary text-on-surface font-semibold text-xs rounded-full transition-all" data-filter="กำลังดำเนินการ">กำลังดำเนินการ</button>
                    <button class="maint-filter-btn px-4 py-2 bg-white border border-outline-variant hover:border-primary text-on-surface font-semibold text-xs rounded-full transition-all" data-filter="เสร็จสิ้น">เสร็จสิ้น</button>
                </div>
            </div>
            
            <div class="flex items-center gap-3 text-xs text-on-surface-variant">
                <span class="font-bold shrink-0">ระดับความเร่งด่วน:</span>
                <div class="flex gap-2">
                    <button class="maint-priority-btn px-3 py-1 bg-surface-container font-semibold rounded-lg hover:bg-surface-container-high transition-all" data-priority="ทั้งหมด">ทั้งหมด</button>
                    <button class="maint-priority-btn px-3 py-1 bg-white border border-outline-variant text-error font-semibold rounded-lg hover:border-error transition-all" data-priority="ด่วนมาก">ด่วนมาก</button>
                    <button class="maint-priority-btn px-3 py-1 bg-white border border-outline-variant text-tertiary font-semibold rounded-lg hover:border-tertiary transition-all" data-priority="ปานกลาง">ปานกลาง</button>
                    <button class="maint-priority-btn px-3 py-1 bg-white border border-outline-variant text-outline font-semibold rounded-lg hover:border-outline transition-all" data-priority="ทั่วไป">ทั่วไป</button>
                </div>
            </div>
        </div>

        <!-- Maintenance Task Cards List -->
        <div id="maintenance-list-container" class="grid grid-cols-1 md:grid-cols-2 gap-6">
            ${renderMaintenanceTaskItems(tasks)}
        </div>
    `;
}

function renderMaintenanceTaskItems(tasks) {
    if (tasks.length === 0) {
        return `
            <div class="col-span-full py-12 bg-white rounded-2xl cute-shadow flex flex-col items-center justify-center text-outline text-center">
                <span class="material-symbols-outlined text-[64px] mb-2 text-outline-variant">engineering</span>
                <p>ไม่พบรายการแจ้งซ่อมบำรุงรักษา</p>
            </div>
        `;
    }

    return tasks.map(t => {
        let statusBadgeClass = '';
        if (t.status === 'รอดำเนินการ') statusBadgeClass = 'bg-error-container text-on-error-container';
        else if (t.status === 'กำลังดำเนินการ') statusBadgeClass = 'bg-tertiary-container text-on-tertiary-container';
        else if (t.status === 'เสร็จสิ้น') statusBadgeClass = 'bg-secondary-container text-on-secondary-container';

        let priorityBadgeClass = '';
        if (t.priority === 'ด่วนมาก') priorityBadgeClass = 'bg-[#ffdad6] text-[#93000a] border border-[#ffb4ab]';
        else if (t.priority === 'ปานกลาง') priorityBadgeClass = 'bg-[#e8e2d0] text-[#4a4739] border border-[#ccc6b5]';
        else if (t.priority === 'ทั่วไป') priorityBadgeClass = 'bg-surface-container text-on-surface border border-outline-variant';

        return `
            <div class="bg-white rounded-3xl p-6 cute-shadow flex flex-col gap-4 border border-surface-variant/30 hover:shadow-md transition-shadow relative overflow-hidden">
                <div class="flex justify-between items-start gap-3">
                    <div class="flex items-center gap-3">
                        <div class="w-12 h-12 bg-primary-container text-on-primary-container rounded-2xl flex-shrink-0 flex items-center justify-center font-bold text-base shadow-sm">
                            ${t.roomNumber}
                        </div>
                        <div>
                            <h3 class="font-bold text-primary text-base truncate max-w-[180px]">${t.propertyName || t.roomType}</h3>
                            <p class="text-[11px] font-semibold text-outline mt-0.5">${formatThaiDate(t.dateReported)}</p>
                        </div>
                    </div>
                    <span class="px-2.5 py-1 rounded-lg text-[10px] font-bold ${priorityBadgeClass}">${t.priority}</span>
                </div>

                <div class="bg-background rounded-2xl p-4 text-sm text-on-surface space-y-2">
                    <p class="font-semibold text-on-surface flex items-start gap-2">
                        <span class="material-symbols-outlined text-[20px] text-primary shrink-0">build_circle</span>
                        <span>${t.issue}</span>
                    </p>
                    ${t.notes ? `
                        <p class="text-xs text-on-surface-variant pl-7 italic border-t border-surface-container pt-2 mt-1">
                            หมายเหตุ: ${t.notes}
                        </p>
                    ` : ''}
                </div>

                <div class="flex items-center justify-between gap-3 pt-2">
                    <span class="px-3.5 py-1.5 rounded-full text-xs font-bold ${statusBadgeClass}">${t.status}</span>
                    
                    <div class="flex items-center gap-2">
                        <!-- Dropdown Status Changer -->
                        <div class="relative">
                            <select class="bg-surface-container text-on-surface border-none rounded-xl text-xs font-bold py-2 px-3 pr-8 focus:ring-0 active:scale-95 transition-transform" onchange="triggerUpdateMaintenanceStatus('${t.id}', this.value)">
                                <option value="">เปลี่ยนสถานะ...</option>
                                <option value="รอดำเนินการ" ${t.status === 'รอดำเนินการ' ? 'disabled' : ''}>รอดำเนินการ</option>
                                <option value="กำลังดำเนินการ" ${t.status === 'กำลังดำเนินการ' ? 'disabled' : ''}>กำลังดำเนินการ</option>
                                <option value="เสร็จสิ้น" ${t.status === 'เสร็จสิ้น' ? 'disabled' : ''}>เสร็จสิ้น (แจ้งแม่บ้านตรวจ)</option>
                            </select>
                        </div>
                        <!-- Delete Button -->
                        <button class="w-9 h-9 bg-error-container text-error rounded-xl hover:bg-error/20 flex items-center justify-center active:scale-90 transition-transform" onclick="triggerDeleteMaintenance('${t.id}')">
                            <span class="material-symbols-outlined text-[20px]">delete</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function triggerUpdateMaintenanceStatus(taskId, status) {
    if (!status) return;
    window.ssState.updateMaintenanceStatus(taskId, status);
    
    let msg = `อัปเดตงานซ่อมเป็น "${status}" เรียบร้อยแล้ว`;
    if (status === 'เสร็จสิ้น') {
        msg = `การซ่อมแซมเสร็จสิ้น! ห้องพักถูกเปลี่ยนสถานะเป็น "รอทำความสะอาด" และคิวแจ้งความสะอาดถูกสร้างโดยอัตโนมัติแล้ว 🧹`;
    }
    
    showToast(msg, 'success');
    navigateTo('maintenance');
}
window.triggerUpdateMaintenanceStatus = triggerUpdateMaintenanceStatus;

function triggerDeleteMaintenance(taskId) {
    if (confirm('คุณแน่ใจหรือไม่ว่าต้องการลบรายการแจ้งซ่อมนี้?')) {
        window.ssState.deleteMaintenance(taskId);
        showToast('ลบรายการแจ้งซ่อมเรียบร้อยแล้ว', 'success');
        navigateTo('maintenance');
    }
}
window.triggerDeleteMaintenance = triggerDeleteMaintenance;

function filterMaintenance(query = null, status = null, priority = null) {
    let tasks = window.ssState.getMaintenance();
    
    // Find active search query
    const searchVal = query !== null ? query : document.getElementById('maint-search').value.toLowerCase().trim();
    
    // Find active status filter
    let activeStatus = status;
    if (activeStatus === null) {
        const activeBtn = Array.from(document.querySelectorAll('.maint-filter-btn')).find(b => b.classList.contains('bg-primary'));
        activeStatus = activeBtn ? activeBtn.getAttribute('data-filter') : 'ทั้งหมด';
    }

    // Find active priority filter
    let activePriority = priority;
    if (activePriority === null) {
        const activeBtn = Array.from(document.querySelectorAll('.maint-priority-btn')).find(b => b.className.includes('font-bold') || b.classList.contains('bg-surface-container'));
        activePriority = activeBtn ? activeBtn.getAttribute('data-priority') : 'ทั้งหมด';
    }

    if (activeStatus && activeStatus !== 'ทั้งหมด') {
        tasks = tasks.filter(t => t.status === activeStatus);
    }

    if (activePriority && activePriority !== 'ทั้งหมด') {
        tasks = tasks.filter(t => t.priority === activePriority);
    }

    if (searchVal) {
        tasks = tasks.filter(t => 
            t.roomNumber.toLowerCase().includes(searchVal) ||
            t.issue.toLowerCase().includes(searchVal) ||
            t.propertyName.toLowerCase().includes(searchVal) ||
            t.roomType.toLowerCase().includes(searchVal)
        );
    }

    const container = document.getElementById('maintenance-list-container');
    if (container) {
        container.innerHTML = renderMaintenanceTaskItems(tasks);
    }
}

// Start application on load
window.addEventListener('DOMContentLoaded', initApp);

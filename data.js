// data.js - StaySerene Mock Data & LocalStorage State Management

const INITIAL_PROPERTIES = [
    {
        id: "prop-1",
        name: "Serene Villa",
        roomNumber: "A-101",
        type: "Deluxe Suite",
        location: "เขาใหญ่, นครราชสีมา",
        beds: 3,
        baths: 2,
        area: 180,
        price: 4500,
        rating: 4.9,
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuD_8NBM4WTqcx6osBaM9HNlnVBQNvTyQDYfl1wXB3-GhO24mxIU8M4r1ze0O83twokRKreUwh-rIDVHcq7xyX1IR3fSdGhy6ulMVXfMYIKRyi2GgsjVBioygpuexQ5jPXKuaqpaUU5lgsu_jw1lLf9pnoq2sy0JNmeukOOluZzhXOK9gO0EY55Ny7c3inSyHZWThdffWGpm8Xl9s2nbj_LuO59tow-EeiE0PQ8iQ_3QqV1_kgaK-XAg9wEpxw6IoUw3YWYqK9UDCRs",
        status: "Occupied", // A-101 has an In-House guest initially
        isFavorite: true,
        category: "วิลล่า"
    },
    {
        id: "prop-2",
        name: "Pastel Loft",
        roomNumber: "B-304",
        type: "Penthouse",
        location: "ทองหล่อ, กรุงเทพฯ",
        beds: 1,
        baths: 1,
        area: 55,
        price: 2200,
        rating: 4.8,
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAT2Oo2XtPaHqMTJDKN28eo0PHQhl4ubLf2rziO6iKboVxKLTaE9BG77Yxuzq7HHFtMnGOxGHqmDPQHzPoB4DkstK-x3QSTbfYCxtDBcuTRQDH2cmWvpm6mi_FX_O7p763u9yvMF9uE28dkaMDUIyzpGGcfnHZo7FKf84OsdhqKNjXd-2ggps_uf-x-_4L932dl3zsHP83ILAyjBCAxBeMtlTRIMTKEPxsryL0kMRm__qUL8WfthLbYmpip3KbFiQKuEb4ospyPxWY",
        status: "Occupied", // B-304 has a guest checking out today
        isFavorite: true,
        category: "อพาร์ตเมนต์"
    },
    {
        id: "prop-3",
        name: "Minimalist Retreat",
        roomNumber: "C-305",
        type: "Suite Room",
        location: "นิมมานฯ, เชียงใหม่",
        beds: 2,
        baths: 2,
        area: 120,
        price: 3800,
        rating: 5.0,
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBGvMffMpPvM_4ffCoj3UmJrplbYBtrl4RAdSvEpdt-JScFM21KET4lJ_EgTalj9lk9rpWe-mzDDd8a-6uGvpUkhlDRJghwkaEIqWX2nQVgzWXgAv8dGuzn3ItpnwKuSMmOBomzYvXkVw9GnxHEdlnVUKgRCNDxGsob2Ni8FJOx6LWUaX9FwElbg40EIRzAh0WfHwYBmOdvqIgyyOGjfgl4rRYmAW1BCarmlvc35zd1IT9UgYBOA5By7r10rxIKmXSoCiHP_EVfKsI",
        status: "Cleaning", // C-305 is currently being cleaned
        isFavorite: false,
        category: "สวีท"
    },
    {
        id: "prop-4",
        name: "Cozy Pine Studio",
        roomNumber: "B-202",
        type: "Studio Room",
        location: "สะเมิง, เชียงใหม่",
        beds: 1,
        baths: 1,
        area: 35,
        price: 1500,
        rating: 4.7,
        image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=600&q=80",
        status: "Needs Cleaning", // B-202 needs cleaning initially
        isFavorite: false,
        category: "สตูดิโอ"
    },
    {
        id: "prop-5",
        name: "Eco Bamboo Cabin",
        roomNumber: "D-102",
        type: "Family Cabin",
        location: "แม่ริม, เชียงใหม่",
        beds: 2,
        baths: 1,
        area: 75,
        price: 2800,
        rating: 4.8,
        image: "https://images.unsplash.com/photo-1583037189850-1921ae7c6c22?auto=format&fit=crop&w=600&q=80",
        status: "Available",
        isFavorite: false,
        category: "บ้านไม้"
    }
];

const INITIAL_BOOKINGS = [
    {
        id: "BK-10294",
        customerName: "คุณนรินทร์ พงษ์ศิริ",
        customerImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuBomiC-APVPnBDdCq9Xgsb2HF_VrZ4qYSWs1DxN1ffyBd0-1_tbh_tg8IjDHpWkdBpcxGeU6ZTIifaWF8oRqJrLSXvUkduprJKVfO28If_TkFaoJ_kYQzBepngLv-8FDtjxCbQ6DDi5B-xreJwuAmSmw2bmARjUi3SXo-cEUxqdYw4KVCGyBj1yr6aH5q5XzQSQG54gdwXzURuOhSvYJMIA_mtodgZYB1Q4DhB3PY7_cTIq7FHufEUQ5fkGOb-UW5CqpO7QNscn2OM",
        propertyId: "prop-1",
        propertyName: "Serene Villa",
        roomNumber: "A-101",
        type: "Deluxe Suite",
        checkInDate: "2026-10-15",
        checkOutDate: "2026-10-18",
        checkInTime: "14:00 น.",
        price: 3500, // For the booked duration
        totalPrice: 10500,
        paymentStatus: "จ่ายแล้ว", // จ่ายแล้ว, ยังไม่จ่าย
        bookingStatus: "In House", // Confirmed, In House, Checked Out, Cancelled
        dateCreated: "2026-07-10"
    },
    {
        id: "BK-10295",
        customerName: "คุณอาทิตย์ เจริญผล",
        customerImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuCsdhIrUWwfFXMwj7J-rOX4-SsdPTHEFe6zH6Avb00NvXi7axsjYrbqVACa0qXtQY5Y9n5Uii-h4q5mV1RDsRGJJwWKsVWm17AyysOwoG-21rkt_rBzw8ycdVJ6Zk5cOHNMj-VrukcsaQCOxRT1hGzIIPNBHU0BzqTA5vVg8gG1KVst8OKWI11fdMul7l09OJ_R7zM7R3WN1DM3I-uj4oIe5jvLT73kVqD21gRNC2Wxo9hxOJ8S3JnGi2GHyuTu0D_ER1Gc4raXBKQ",
        propertyId: "prop-2",
        propertyName: "Pastel Loft",
        roomNumber: "B-304",
        type: "Penthouse",
        checkInDate: "2026-10-10",
        checkOutDate: "2026-07-12", // Checks out today (matches current system date)
        checkInTime: "15:30 น.",
        price: 8900,
        totalPrice: 17800,
        paymentStatus: "ยังไม่จ่าย",
        bookingStatus: "In House", // Checking out today
        dateCreated: "2026-07-09"
    },
    {
        id: "BK-10296",
        customerName: "คุณวิมลวรรณ สุขุม",
        customerImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuB5QCgguiiNb84kvym70oIcejqFE_65sDN0SuBFDQo_AvrxOVi6N15IGIv6xqmUqrsglA4cJxKSasiQU3C2R6De4oA_wvewqEuKJfMevb2hc12YkgFaNST9kmux63N1CLXhguL8TJ5AZL9p5KyeqoecW0bEcSJqKQbprjoUdjfyq7k7H39W-a8MEI89LeBuP-t3SvKuCNNGJCBpKUb39GcjhSVyoZjyCtUxgCkRxAzH0Kx8dKEt0ELgJGTwuY6k-egPqa6TsF8P8e8",
        propertyId: "prop-3",
        propertyName: "Minimalist Retreat",
        roomNumber: "C-305",
        type: "Suite Room",
        checkInDate: "2026-10-16",
        checkOutDate: "2026-10-19",
        checkInTime: "10:00 น.",
        price: 5200,
        totalPrice: 15600,
        paymentStatus: "จ่ายแล้ว",
        bookingStatus: "Confirmed",
        dateCreated: "2026-07-11"
    },
    {
        id: "BK-10297",
        customerName: "คุณพงศธร ใจงาม",
        customerImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuCVeUjVLStQae5rOYqKjdXz8uqQdFrYNeKe5c9TNBukT0xKKwl-VlanErUadMOgxCLtq7HAAV_OI_VElrD8QG50W2CtfyS0eGDtquW8zl57UDOhtTeyMbWLAYvwrmRy7xUaaaunHS1YO5KX8H-CZMNewU0KHxLaZoAxIQfkJG2CykiiEbfxkSzz7SvIR_w5xUPbtRM23iAmNwvKRMnBMAem4BgGL2R9U_Uri8lZyvIKyA2FJ7BMCORdneEQdG2RfR3A1g8Y2sNK04U",
        propertyId: "prop-4",
        propertyName: "Cozy Pine Studio",
        roomNumber: "B-202",
        type: "Studio Room",
        checkInDate: "2026-10-16",
        checkOutDate: "2026-10-20",
        checkInTime: "11:30 น.",
        price: 2800,
        totalPrice: 11200,
        paymentStatus: "จ่ายแล้ว",
        bookingStatus: "Confirmed",
        dateCreated: "2026-07-11"
    },
    {
        id: "BK-10298",
        customerName: "คุณกมลฉัตร & เพื่อน",
        customerImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuDs6ujfsL4kN6tnWaDFNV6T9brXEGnOjas8_CzzqcfVsy29hvcld9Y1UsG06T1Fw0bB5yfO2MJNt6cAtTyft0mMK79H5SaFeBqi_74ZuH8EqSA5KH4U7geCZdNTE6_hVofcPzbu5cKRUd_zJzT2yJg2tVm3xfumel2cglQI310oGuhq2dtMtxNAWjXdUqIv4vx404wVpwPf5JPi_nPsxmeHXjW6Wgg4YQ2mtwCgvC7UaYQzmLxBupEUPaOtCbExL9bgfl-Mcmaj01g",
        propertyId: "prop-5",
        propertyName: "Eco Bamboo Cabin",
        roomNumber: "D-102",
        type: "Family Cabin",
        checkInDate: "2026-10-17",
        checkOutDate: "2026-10-21",
        checkInTime: "09:00 น.",
        price: 6500,
        totalPrice: 26000,
        paymentStatus: "ยังไม่จ่าย",
        bookingStatus: "Confirmed",
        dateCreated: "2026-07-12"
    }
];

const INITIAL_CLEANING_TASKS = [
    {
        id: "clean-1",
        roomNumber: "A-101",
        roomType: "Deluxe Suite",
        status: "กำลังทำความสะอาด", // รอทำความสะอาด, กำลังทำความสะอาด, เสร็จสิ้น
        guestName: "สมศรี สุขใจ",
        notes: "เช็คเอ้าท์เมื่อเช้า ฝุ่นที่ระเบียงเยอะพิเศษ",
        updatedAt: "2 นาทีที่แล้ว"
    },
    {
        id: "clean-2",
        roomNumber: "B-202",
        roomType: "Studio Room",
        status: "รอทำความสะอาด",
        guestName: "มานะ รุ่งเรือง",
        notes: "ขอผ้าเช็ดตัวเพิ่ม 2 ผืนสำหรับรอบใหม่",
        updatedAt: "10 นาทีที่แล้ว"
    },
    {
        id: "clean-3",
        roomNumber: "C-305",
        roomType: "Suite Room",
        status: "กำลังทำความสะอาด",
        guestName: "วิภา ใจดี",
        notes: "เปลี่ยนหลอดไฟห้องน้ำด้วย",
        updatedAt: "1 ชั่วโมงที่แล้ว"
    }
];

const INITIAL_MAINTENANCE = [
    {
        id: "maint-1",
        roomNumber: "A-101",
        propertyName: "Serene Villa",
        roomType: "Deluxe Suite",
        issue: "เครื่องปรับอากาศห้องรับแขกไม่มีความเย็น มีน้ำหยด",
        priority: "ด่วนมาก", // ด่วนมาก, ปานกลาง, ทั่วไป
        status: "กำลังดำเนินการ", // รอดำเนินการ, กำลังดำเนินการ, เสร็จสิ้น
        dateReported: "2026-07-10",
        notes: "ช่างแอร์กำลังเดินทางเข้ามาซ่อมรอบบ่าย"
    },
    {
        id: "maint-2",
        roomNumber: "B-202",
        propertyName: "Cozy Pine Studio",
        roomType: "Studio Room",
        issue: "ก๊อกน้ำอ่างล้างจานชำรุด มีน้ำรั่วซึมตลอดเวลา",
        priority: "ปานกลาง",
        status: "รอดำเนินการ",
        dateReported: "2026-07-12",
        notes: "เตรียมแจ้งช่างประปาเข้ามาดูพร้อมกัน"
    },
    {
        id: "maint-3",
        roomNumber: "C-305",
        propertyName: "Minimalist Retreat",
        roomType: "Suite Room",
        issue: "ลูกบิดประตูห้องนอนบิดยาก ติดขัดบ่อยครั้ง",
        priority: "ทั่วไป",
        status: "เสร็จสิ้น",
        dateReported: "2026-07-08",
        notes: "ดำเนินการหยอดน้ำมันหล่อลื่นและขันน็อตให้แน่นขึ้นแล้ว"
    }
];

class StateManager {
    constructor() {
        this.init();
    }

    init() {
        if (!localStorage.getItem("ss_properties")) {
            localStorage.setItem("ss_properties", JSON.stringify(INITIAL_PROPERTIES));
        }
        if (!localStorage.getItem("ss_bookings")) {
            localStorage.setItem("ss_bookings", JSON.stringify(INITIAL_BOOKINGS));
        }
        if (!localStorage.getItem("ss_cleaning")) {
            localStorage.setItem("ss_cleaning", JSON.stringify(INITIAL_CLEANING_TASKS));
        }
        if (!localStorage.getItem("ss_maintenance")) {
            localStorage.setItem("ss_maintenance", JSON.stringify(INITIAL_MAINTENANCE));
        }
    }

    // --- Properties ---
    getProperties() {
        return JSON.parse(localStorage.getItem("ss_properties"));
    }

    saveProperties(properties) {
        localStorage.setItem("ss_properties", JSON.stringify(properties));
    }

    addProperty(property) {
        const properties = this.getProperties();
        property.id = "prop-" + (properties.length + 1);
        property.rating = 5.0; // New properties start with 5.0
        property.status = "Available";
        property.isFavorite = false;
        properties.push(property);
        this.saveProperties(properties);
        return property;
    }

    updatePropertyStatus(roomNumber, status) {
        const properties = this.getProperties();
        const prop = properties.find(p => p.roomNumber === roomNumber);
        if (prop) {
            prop.status = status;
            this.saveProperties(properties);
        }
    }

    // --- Bookings ---
    getBookings() {
        return JSON.parse(localStorage.getItem("ss_bookings"));
    }

    saveBookings(bookings) {
        localStorage.setItem("ss_bookings", JSON.stringify(bookings));
    }

    addBooking(booking) {
        const bookings = this.getBookings();
        // Generate random ID
        booking.id = "BK-" + Math.floor(10000 + Math.random() * 90000);
        booking.dateCreated = new Date().toISOString().split('T')[0];
        booking.customerImage = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"; // default avatar
        bookings.push(booking);
        this.saveBookings(bookings);

        // If checked in immediately (In House), mark property as occupied
        if (booking.bookingStatus === "In House") {
            this.updatePropertyStatus(booking.roomNumber, "Occupied");
        }
        return booking;
    }

    updateBookingStatus(bookingId, status) {
        const bookings = this.getBookings();
        const booking = bookings.find(b => b.id === bookingId);
        if (booking) {
            booking.bookingStatus = status;
            this.saveBookings(bookings);

            // Side-effects of status change
            if (status === "In House") {
                this.updatePropertyStatus(booking.roomNumber, "Occupied");
            } else if (status === "Checked Out") {
                this.updatePropertyStatus(booking.roomNumber, "Needs Cleaning");
                // Rule 2 Trigger: Auto add to cleaning queue
                this.addCleaningTask({
                    roomNumber: booking.roomNumber,
                    roomType: booking.type,
                    status: "รอทำความสะอาด",
                    guestName: booking.customerName,
                    notes: `เช็คเอาท์อัตโนมัติจากใบจอง ${booking.id}`
                });
            } else if (status === "Cancelled") {
                this.updatePropertyStatus(booking.roomNumber, "Available");
            }
        }
    }

    // --- Cleaning Tasks ---
    getCleaningTasks() {
        return JSON.parse(localStorage.getItem("ss_cleaning"));
    }

    saveCleaningTasks(tasks) {
        localStorage.setItem("ss_cleaning", JSON.stringify(tasks));
    }

    addCleaningTask(task) {
        const tasks = this.getCleaningTasks();
        task.id = "clean-" + (tasks.length + 1);
        task.updatedAt = "เมื่อสักครู่";
        tasks.unshift(task); // Add to top of the list
        this.saveCleaningTasks(tasks);

        // Update room status
        if (task.status === "กำลังทำความสะอาด") {
            this.updatePropertyStatus(task.roomNumber, "Cleaning");
        } else if (task.status === "รอทำความสะอาด") {
            this.updatePropertyStatus(task.roomNumber, "Needs Cleaning");
        }
        return task;
    }

    updateCleaningStatus(taskId, status) {
        const tasks = this.getCleaningTasks();
        const task = tasks.find(t => t.id === taskId);
        if (task) {
            task.status = status;
            task.updatedAt = "เมื่อสักครู่";
            this.saveCleaningTasks(tasks);

            // Update room status based on cleaning state
            if (status === "เสร็จสิ้น") {
                this.updatePropertyStatus(task.roomNumber, "Available");
            } else if (status === "กำลังทำความสะอาด") {
                this.updatePropertyStatus(task.roomNumber, "Cleaning");
            } else if (status === "รอทำความสะอาด") {
                this.updatePropertyStatus(task.roomNumber, "Needs Cleaning");
            }
        }
    }

    // --- Overbooking Check ---
    isOverbooked(roomNumber, checkIn, checkOut, excludeBookingId = null) {
        const bookings = this.getBookings().filter(b => b.bookingStatus !== "Cancelled" && b.id !== excludeBookingId);
        
        const targetCheckIn = new Date(checkIn);
        const targetCheckOut = new Date(checkOut);

        for (const b of bookings) {
            if (b.roomNumber === roomNumber) {
                const bCheckIn = new Date(b.checkInDate);
                const bCheckOut = new Date(b.checkOutDate);

                // Overlap formula: StartA < EndB and StartB < EndA
                if (targetCheckIn < bCheckOut && bCheckIn < targetCheckOut) {
                    return b; // Returns the conflicting booking object
                }
            }
        }
        return null;
    }

    // --- Maintenance Tasks ---
    getMaintenance() {
        return JSON.parse(localStorage.getItem("ss_maintenance"));
    }

    saveMaintenance(tasks) {
        localStorage.setItem("ss_maintenance", JSON.stringify(tasks));
    }

    addMaintenance(task) {
        const tasks = this.getMaintenance();
        task.id = "maint-" + (tasks.length + 1);
        if (!task.dateReported) {
            task.dateReported = new Date().toISOString().split('T')[0];
        }
        tasks.unshift(task);
        this.saveMaintenance(tasks);

        // Rule: update room status to Maintenance
        this.updatePropertyStatus(task.roomNumber, "Maintenance");
        return task;
    }

    updateMaintenanceStatus(taskId, status) {
        const tasks = this.getMaintenance();
        const task = tasks.find(t => t.id === taskId);
        if (task) {
            task.status = status;
            this.saveMaintenance(tasks);

            // Rule: update room status based on maintenance state
            if (status === "เสร็จสิ้น") {
                // When marked completed, set room status back to Needs Cleaning
                this.updatePropertyStatus(task.roomNumber, "Needs Cleaning");
                // Automatically add a cleaning task
                this.addCleaningTask({
                    roomNumber: task.roomNumber,
                    roomType: task.roomType,
                    status: "รอทำความสะอาด",
                    guestName: "ช่างซ่อมบำรุง (ซ่อมเสร็จแล้ว)",
                    notes: `ทำความสะอาดหลังซ่อมบำรุง: ${task.issue}`
                });
            } else {
                // Still in progress/pending
                this.updatePropertyStatus(task.roomNumber, "Maintenance");
            }
        }
    }

    deleteMaintenance(taskId) {
        let tasks = this.getMaintenance();
        const task = tasks.find(t => t.id === taskId);
        
        // If task was active/pending, reset property status back to Available
        if (task && task.status !== "เสร็จสิ้น") {
            this.updatePropertyStatus(task.roomNumber, "Available");
        }
        
        tasks = tasks.filter(t => t.id !== taskId);
        this.saveMaintenance(tasks);
    }
}

// Global state instance
const state = new StateManager();
window.ssState = state;

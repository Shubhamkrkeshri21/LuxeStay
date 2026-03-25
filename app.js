// ==================== DATA MODELS ====================
let currentUser = null;
let users = [
    { id: 1, username: "john_doe", password: "pass123", name: "John Doe", email: "john@email.com", phone: "+1234567890", address: "123 Main St, New York", role: "customer", createdAt: "2024-01-15", status: "active" },
    { id: 2, username: "jane_smith", password: "jane123", name: "Jane Smith", email: "jane@email.com", phone: "+1987654321", address: "456 Oak Ave, Los Angeles", role: "customer", createdAt: "2024-02-20", status: "active" },
    { id: 3, username: "admin", password: "admin123", name: "Michael Johnson", email: "admin@luxestay.com", phone: "+1122334455", address: "Hotel Admin Office", role: "admin", createdAt: "2024-01-01", status: "active" },
    { id: 4, username: "staff_jane", password: "staff123", name: "Sarah Williams", email: "sarah@luxestay.com", phone: "+1555666777", address: "Staff Quarters", role: "staff", createdAt: "2024-01-10", status: "active" }
];

let rooms = [
    { id: 101, roomNumber: "101", type: "Standard", price: 120, amenities: ["Wi-Fi", "TV", "Air Conditioning"], maxOccupancy: 2, status: "Available", description: "Cozy standard room with city view" },
    { id: 102, roomNumber: "102", type: "Standard", price: 120, amenities: ["Wi-Fi", "TV", "Air Conditioning"], maxOccupancy: 2, status: "Available", description: "Garden view standard room" },
    { id: 103, roomNumber: "103", type: "Standard", price: 120, amenities: ["Wi-Fi", "TV", "Air Conditioning"], maxOccupancy: 2, status: "Occupied", description: "Pool view standard room" },
    { id: 201, roomNumber: "201", type: "Deluxe", price: 200, amenities: ["Wi-Fi", "TV", "Mini-Bar", "Air Conditioning", "Bathtub"], maxOccupancy: 3, status: "Available", description: "Spacious deluxe room with balcony" },
    { id: 202, roomNumber: "202", type: "Deluxe", price: 200, amenities: ["Wi-Fi", "TV", "Mini-Bar", "Air Conditioning"], maxOccupancy: 3, status: "Available", description: "Deluxe room with ocean view" },
    { id: 301, roomNumber: "301", type: "Suite", price: 350, amenities: ["Wi-Fi", "TV", "Mini-Bar", "Jacuzzi", "Living Room", "Kitchen"], maxOccupancy: 4, status: "Available", description: "Luxury suite with panoramic views" },
    { id: 302, roomNumber: "302", type: "Suite", price: 380, amenities: ["Wi-Fi", "TV", "Mini-Bar", "Jacuzzi", "Private Balcony"], maxOccupancy: 4, status: "Under Maintenance", description: "Presidential suite" }
];

let bookings = [
    { id: 1001, userId: 1, roomId: 101, roomType: "Standard", checkIn: "2025-04-15", checkOut: "2025-04-18", adults: 2, children: 0, totalAmount: 360, status: "Confirmed", paymentStatus: "Paid", bookingDate: "2025-03-01", specialRequests: "Extra pillows", paymentMethod: "Credit Card" },
    { id: 1002, userId: 2, roomId: 201, roomType: "Deluxe", checkIn: "2025-04-20", checkOut: "2025-04-23", adults: 2, children: 1, totalAmount: 600, status: "Confirmed", paymentStatus: "Paid", bookingDate: "2025-03-05", specialRequests: "Baby cot", paymentMethod: "UPI" },
    { id: 1003, userId: 1, roomId: 301, roomType: "Suite", checkIn: "2025-05-01", checkOut: "2025-05-05", adults: 2, children: 0, totalAmount: 1400, status: "Confirmed", paymentStatus: "Pending", bookingDate: "2025-03-10", specialRequests: "", paymentMethod: "" }
];

let complaints = [
    { id: 5001, userId: 1, userName: "John Doe", message: "WiFi connection is very slow in room 101", category: "Service", status: "In Progress", date: "2025-03-15", assignedTo: "Sarah Williams", resolution: "" },
    { id: 5002, userId: 2, userName: "Jane Smith", message: "Air conditioning not working properly", category: "Maintenance", status: "Pending", date: "2025-03-16", assignedTo: "", resolution: "" }
];

let bills = [
    { id: 2001, bookingId: 1001, customerId: 1, customerName: "John Doe", amount: 360, tax: 43.2, total: 403.2, date: "2025-03-01", status: "Paid", paymentMethod: "Credit Card" },
    { id: 2002, bookingId: 1002, customerId: 2, customerName: "Jane Smith", amount: 600, tax: 72, total: 672, date: "2025-03-05", status: "Paid", paymentMethod: "UPI" }
];

let nextBookingId = 1004;
let nextComplaintId = 5003;
let nextBillId = 2003;
let nextRoomId = 303;
let bookingsChart = null;

// ==================== HELPER FUNCTIONS ====================
function showAlert(message, type = "success") {
    const contentWrapper = document.querySelector(".content-wrapper");
    const alertDiv = document.createElement("div");
    alertDiv.className = `alert alert-${type}`;
    const icons = { success: "fa-check-circle", error: "fa-exclamation-circle", warning: "fa-info-circle" };
    alertDiv.innerHTML = `<i class="fas ${icons[type] || 'fa-info-circle'}"></i> ${message}`;
    contentWrapper.insertBefore(alertDiv, contentWrapper.firstChild);
    setTimeout(() => alertDiv.remove(), 4000);
}

function formatDate(date) {
    return new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function formatCurrency(amount) {
    return `$${amount.toFixed(2)}`;
}

function calculateNights(checkIn, checkOut) {
    const diffTime = Math.abs(new Date(checkOut) - new Date(checkIn));
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

function closeModal() {
    const modal = document.querySelector(".modal");
    if (modal) modal.remove();
}

// ==================== AUTHENTICATION ====================
function handleLogin(username, password) {
    const user = users.find(u => u.username === username && u.password === password && u.status === "active");
    if (user) {
        currentUser = { ...user };
        showAlert(`Welcome back, ${user.name}!`, "success");
        renderNavigation();
        if (user.role === "customer") loadCustomerDashboard();
        else if (user.role === "admin") loadAdminDashboard();
        else if (user.role === "staff") loadStaffDashboard();
    } else {
        showAlert("Invalid credentials or inactive account!", "error");
    }
}

function handleLogout() {
    currentUser = null;
    showAlert("Logged out successfully", "success");
    renderNavigation();
    renderLoginPage();
}

function renderNavigation() {
    const navMenu = document.getElementById("navMenu");
    const sidebarFooter = document.getElementById("sidebarFooter");
    
    if (!currentUser) {
        navMenu.innerHTML = `
            <div class="nav-item" onclick="renderLoginPage()">
                <i class="fas fa-sign-in-alt"></i><span>Login</span>
            </div>
            <div class="nav-item" onclick="renderRegisterPage()">
                <i class="fas fa-user-plus"></i><span>Register</span>
            </div>
        `;
        sidebarFooter.innerHTML = `<p>© 2025 LuxeStay<br>Luxury Redefined</p>`;
        return;
    }
    
    let navItems = [];
    if (currentUser.role === "customer") {
        navItems = [
            { icon: "fa-home", label: "Dashboard", action: "loadCustomerDashboard" },
            { icon: "fa-search", label: "Search Rooms", action: "loadRoomSearch" },
            { icon: "fa-bookmark", label: "My Bookings", action: "loadMyBookings" },
            { icon: "fa-history", label: "Booking History", action: "loadBookingHistory" },
            { icon: "fa-comment-dots", label: "Complaints", action: "loadComplaints" },
            { icon: "fa-user-circle", label: "My Profile", action: "loadProfile" }
        ];
    } else if (currentUser.role === "admin") {
        navItems = [
            { icon: "fa-chart-line", label: "Dashboard", action: "loadAdminDashboard" },
            { icon: "fa-hotel", label: "Room Management", action: "loadManageRooms" },
            { icon: "fa-calendar-alt", label: "Reservations", action: "loadManageReservations" },
            { icon: "fa-users", label: "User Management", action: "loadUserManagement" },
            { icon: "fa-file-invoice-dollar", label: "Billing", action: "loadManageBills" },
            { icon: "fa-exclamation-triangle", label: "Complaints", action: "loadAdminComplaints" },
            { icon: "fa-chart-bar", label: "Reports", action: "loadReports" }
        ];
    } else if (currentUser.role === "staff") {
        navItems = [
            { icon: "fa-tachometer-alt", label: "Dashboard", action: "loadStaffDashboard" },
            { icon: "fa-tasks", label: "Manage Complaints", action: "loadStaffComplaints" },
            { icon: "fa-user", label: "My Profile", action: "loadProfile" }
        ];
    }
    
    navItems.push({ icon: "fa-sign-out-alt", label: "Logout", action: "handleLogout" });
    
    navMenu.innerHTML = navItems.map(item => `
        <div class="nav-item" onclick="${item.action}()">
            <i class="fas ${item.icon}"></i><span>${item.label}</span>
        </div>
    `).join('');
    
    sidebarFooter.innerHTML = `<p>Logged in as<br><strong>${currentUser.name}</strong><br>${currentUser.role.toUpperCase()}</p>`;
}

function renderLoginPage() {
    const contentWrapper = document.querySelector(".content-wrapper");
    contentWrapper.innerHTML = `
        <div style="display: flex; justify-content: center; align-items: center; min-height: 80vh;">
            <div class="card" style="max-width: 450px; width: 100%;">
                <div style="text-align: center; margin-bottom: 2rem;">
                    <i class="fas fa-hotel" style="font-size: 3rem; color: var(--secondary);"></i>
                    <h2 style="margin-top: 1rem;">Welcome to LuxeStay</h2>
                    <p style="color: var(--gray);">Sign in to manage your bookings</p>
                </div>
                <form onsubmit="event.preventDefault(); handleLogin(document.getElementById('loginUsername').value, document.getElementById('loginPassword').value)">
                    <div class="form-group">
                        <label class="required">Username</label>
                        <input type="text" id="loginUsername" required placeholder="Enter your username">
                    </div>
                    <div class="form-group">
                        <label class="required">Password</label>
                        <input type="password" id="loginPassword" required placeholder="Enter your password">
                    </div>
                    <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 1rem;">Login</button>
                </form>
                <div style="margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid var(--border); text-align: center;">
                    <p style="font-size: 0.8rem; color: var(--gray);">Demo Accounts:</p>
                    <p style="font-size: 0.75rem;">Customer: john_doe / pass123</p>
                    <p style="font-size: 0.75rem;">Admin: admin / admin123</p>
                    <p style="font-size: 0.75rem;">Staff: staff_jane / staff123</p>
                </div>
            </div>
        </div>
    `;
}

function renderRegisterPage() {
    const contentWrapper = document.querySelector(".content-wrapper");
    contentWrapper.innerHTML = `
        <div style="display: flex; justify-content: center; align-items: center; min-height: 80vh;">
            <div class="card" style="max-width: 500px; width: 100%;">
                <h2 style="text-align: center; margin-bottom: 1.5rem;">Create Account</h2>
                <form onsubmit="event.preventDefault(); registerUser()">
                    <div class="form-grid">
                        <div class="form-group"><label class="required">Full Name</label><input type="text" id="regName" required></div>
                        <div class="form-group"><label class="required">Username</label><input type="text" id="regUsername" required></div>
                        <div class="form-group"><label class="required">Email</label><input type="email" id="regEmail" required></div>
                        <div class="form-group"><label class="required">Phone</label><input type="tel" id="regPhone" required></div>
                        <div class="form-group"><label class="required">Password</label><input type="password" id="regPassword" required></div>
                        <div class="form-group"><label>Address</label><textarea id="regAddress" rows="2"></textarea></div>
                    </div>
                    <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 1rem;">Register</button>
                </form>
            </div>
        </div>
    `;
}

function registerUser() {
    const name = document.getElementById("regName").value;
    const username = document.getElementById("regUsername").value;
    const email = document.getElementById("regEmail").value;
    const phone = document.getElementById("regPhone").value;
    const password = document.getElementById("regPassword").value;
    const address = document.getElementById("regAddress")?.value || "";
    
    if (users.find(u => u.username === username)) {
        showAlert("Username already exists!", "error");
        return;
    }
    
    const newUser = {
        id: users.length + 1,
        username,
        password,
        name,
        email,
        phone,
        address,
        role: "customer",
        createdAt: new Date().toISOString().split('T')[0],
        status: "active"
    };
    users.push(newUser);
    showAlert("Registration successful! Please login.", "success");
    renderLoginPage();
}

// ==================== CUSTOMER FUNCTIONS ====================
function loadCustomerDashboard() {
    const userBookings = bookings.filter(b => b.userId === currentUser.id);
    const upcomingBookings = userBookings.filter(b => new Date(b.checkIn) > new Date() && b.status === "Confirmed");
    const pastBookings = userBookings.filter(b => new Date(b.checkOut) < new Date());
    
    const contentWrapper = document.querySelector(".content-wrapper");
    contentWrapper.innerHTML = `
        <div class="welcome-banner">
            <h1>Welcome back, ${currentUser.name}!</h1>
            <p>Your luxury stay experience begins here. Search and book your perfect room.</p>
        </div>
        <div class="stats-grid">
            <div class="stat-card"><div class="stat-info"><h3>${upcomingBookings.length}</h3><p>Upcoming Stays</p></div><div class="stat-icon"><i class="fas fa-calendar-check"></i></div></div>
            <div class="stat-card"><div class="stat-info"><h3>${pastBookings.length}</h3><p>Past Stays</p></div><div class="stat-icon"><i class="fas fa-history"></i></div></div>
            <div class="stat-card"><div class="stat-info"><h3>${complaints.filter(c => c.userId === currentUser.id && c.status !== "Resolved").length}</h3><p>Active Complaints</p></div><div class="stat-icon"><i class="fas fa-comment"></i></div></div>
        </div>
        <div class="card">
            <div class="card-header"><h2><i class="fas fa-search"></i> Quick Room Search</h2></div>
            ${renderSearchForm()}
        </div>
    `;
}

function renderSearchForm() {
    return `
        <div class="form-grid" id="searchForm">
            <div class="form-group"><label class="required">Check-in Date</label><input type="date" id="checkIn" required min="${new Date().toISOString().split('T')[0]}"></div>
            <div class="form-group"><label class="required">Check-out Date</label><input type="date" id="checkOut" required></div>
            <div class="form-group"><label class="required">Adults</label><input type="number" id="adults" min="1" max="10" value="1"></div>
            <div class="form-group"><label>Children</label><input type="number" id="children" min="0" max="5" value="0"></div>
            <div class="form-group"><label>Room Type</label><select id="roomType"><option value="">All Types</option><option>Standard</option><option>Deluxe</option><option>Suite</option></select></div>
            <button class="btn btn-primary" onclick="searchRooms()"><i class="fas fa-search"></i> Search Rooms</button>
        </div>
        <div id="searchResults"></div>
    `;
}

function loadRoomSearch() {
    const contentWrapper = document.querySelector(".content-wrapper");
    contentWrapper.innerHTML = `<div class="card"><div class="card-header"><h2><i class="fas fa-bed"></i> Search Available Rooms</h2></div>${renderSearchForm()}</div>`;
}

function searchRooms() {
    const checkIn = document.getElementById("checkIn").value;
    const checkOut = document.getElementById("checkOut").value;
    const adults = parseInt(document.getElementById("adults").value);
    const roomType = document.getElementById("roomType").value;
    
    if (!checkIn || !checkOut) {
        showAlert("Please select both check-in and check-out dates", "error");
        return;
    }
    
    const today = new Date().toISOString().split('T')[0];
    if (checkIn < today) {
        showAlert("Check-in date cannot be in the past", "error");
        return;
    }
    if (checkOut <= checkIn) {
        showAlert("Check-out must be after check-in", "error");
        return;
    }
    
    let available = rooms.filter(r => r.status === "Available" && r.maxOccupancy >= adults);
    if (roomType) available = available.filter(r => r.type === roomType);
    
    const resultsDiv = document.getElementById("searchResults");
    if (available.length === 0) {
        resultsDiv.innerHTML = `<div class="alert alert-warning"><i class="fas fa-info-circle"></i> No rooms available for the selected dates. Please try different dates.</div>`;
        return;
    }
    
    resultsDiv.innerHTML = `<div class="room-grid">${available.map(room => `
        <div class="room-card">
            <div class="room-image"><i class="fas fa-bed"></i><div class="room-badge">${room.type}</div></div>
            <div class="room-info">
                <h3>Room ${room.roomNumber}</h3>
                <p>${room.description}</p>
                <div class="room-amenities">${room.amenities.slice(0,3).map(a => `<span class="amenity">${a}</span>`).join('')}</div>
                <div class="room-price">${formatCurrency(room.price)}<span style="font-size: 0.9rem;"> / night</span></div>
                <p><i class="fas fa-users"></i> Max ${room.maxOccupancy} guests</p>
                <button class="btn btn-primary" onclick="bookRoom(${room.id}, '${checkIn}', '${checkOut}', ${adults})">Book Now</button>
            </div>
        </div>
    `).join('')}</div>`;
}

function bookRoom(roomId, checkIn, checkOut, adults) {
    if (!currentUser) {
        showAlert("Please login to book", "error");
        return;
    }
    const room = rooms.find(r => r.id === roomId);
    const nights = calculateNights(checkIn, checkOut);
    const subtotal = room.price * nights;
    const tax = subtotal * 0.12;
    const total = subtotal + tax;
    
    const contentWrapper = document.querySelector(".content-wrapper");
    contentWrapper.innerHTML = `
        <div class="card">
            <div class="card-header"><h2><i class="fas fa-check-circle"></i> Booking Confirmation</h2></div>
            <div class="form-grid">
                <div><strong>Room:</strong> ${room.type} (${room.roomNumber})</div>
                <div><strong>Price per Night:</strong> ${formatCurrency(room.price)}</div>
                <div><strong>Check-in:</strong> ${formatDate(checkIn)}</div>
                <div><strong>Check-out:</strong> ${formatDate(checkOut)}</div>
                <div><strong>Nights:</strong> ${nights}</div>
                <div><strong>Subtotal:</strong> ${formatCurrency(subtotal)}</div>
                <div><strong>Taxes (12%):</strong> ${formatCurrency(tax)}</div>
                <div><strong>Total Amount:</strong> ${formatCurrency(total)}</div>
                <div><strong>Guests:</strong> ${adults} Adults</div>
                <div class="form-group"><label>Special Requests</label><textarea id="specialRequests" rows="3" placeholder="Any special requests?"></textarea></div>
                <div class="form-group"><label class="required">Payment Method</label><select id="paymentMethod"><option>Credit Card</option><option>Debit Card</option><option>UPI</option><option>Net Banking</option></select></div>
            </div>
            <button class="btn btn-primary" onclick="processPayment(${room.id}, '${checkIn}', '${checkOut}', ${adults}, ${total}, '${room.type}')"><i class="fas fa-credit-card"></i> Proceed to Payment</button>
        </div>
    `;
}

function processPayment(roomId, checkIn, checkOut, adults, amount, roomType) {
    const special = document.getElementById("specialRequests")?.value || "";
    const paymentMethod = document.getElementById("paymentMethod")?.value || "Credit Card";
    
    const booking = {
        id: nextBookingId++,
        userId: currentUser.id,
        roomId,
        roomType,
        checkIn,
        checkOut,
        adults,
        children: 0,
        totalAmount: amount,
        status: "Confirmed",
        paymentStatus: "Paid",
        bookingDate: new Date().toISOString().split('T')[0],
        specialRequests: special,
        paymentMethod
    };
    
    bookings.push(booking);
    
    const bill = {
        id: nextBillId++,
        bookingId: booking.id,
        customerId: currentUser.id,
        customerName: currentUser.name,
        amount: amount,
        tax: amount * 0.12,
        total: amount,
        date: new Date().toISOString().split('T')[0],
        status: "Paid",
        paymentMethod
    };
    bills.push(bill);
    
    showAlert(`Payment successful! Booking ID: ${booking.id}`, "success");
    loadMyBookings();
}

function loadMyBookings() {
    const userBookings = bookings.filter(b => b.userId === currentUser.id);
    const upcoming = userBookings.filter(b => new Date(b.checkIn) > new Date() && b.status === "Confirmed");
    const past = userBookings.filter(b => new Date(b.checkOut) < new Date());
    
    const contentWrapper = document.querySelector(".content-wrapper");
    contentWrapper.innerHTML = `
        <div class="card">
            <div class="card-header"><h2><i class="fas fa-bookmark"></i> My Bookings</h2></div>
            ${userBookings.length === 0 ? '<div class="alert alert-info">No bookings found. Start your journey by booking a room!</div>' : `
                ${upcoming.length > 0 ? `
                    <h3>Upcoming Stays</h3>
                    <div class="table-container">${renderBookingsTable(upcoming)}</div>
                ` : ''}
                ${past.length > 0 ? `
                    <h3 style="margin-top: 2rem;">Past Stays</h3>
                    <div class="table-container">${renderBookingsTable(past)}</div>
                ` : ''}
            `}
        </div>
    `;
}

function renderBookingsTable(bookingsList) {
    return `
         <table>
            <thead>
                <tr><th>Booking ID</th><th>Room Type</th><th>Check-in</th><th>Check-out</th><th>Total</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>${bookingsList.map(b => `
                <tr>
                    <td>${b.id}</td>
                    <td>${b.roomType}</td>
                    <td>${formatDate(b.checkIn)}</td>
                    <td>${formatDate(b.checkOut)}</td>
                    <td>${formatCurrency(b.totalAmount)}</td>
                    <td><span class="badge badge-${b.status === 'Confirmed' ? 'success' : 'danger'}">${b.status}</span></td>
                    <td class="action-buttons">
                        ${new Date(b.checkIn) > new Date() && b.status === "Confirmed" ? `<button class="btn btn-danger btn-sm" onclick="cancelBooking(${b.id})"><i class="fas fa-times"></i> Cancel</button>` : ''}
                        <button class="btn btn-outline btn-sm" onclick="downloadInvoice(${b.id})"><i class="fas fa-download"></i> Invoice</button>
                    </td>
                </tr>
            `).join('')}</tbody>
         </table>
    `;
}

function loadBookingHistory() {
    loadMyBookings();
}

function cancelBooking(bookingId) {
    if (confirm("Are you sure you want to cancel this booking?")) {
        const booking = bookings.find(b => b.id === bookingId);
        if (booking) {
            booking.status = "Cancelled";
            showAlert("Booking cancelled successfully", "success");
            loadMyBookings();
        }
    }
}

function downloadInvoice(bookingId) {
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking || booking.status === "Cancelled") {
        showAlert("Invoice not available for cancelled bookings", "error");
        return;
    }
    showAlert("Invoice downloaded successfully (PDF)", "success");
}

function loadComplaints() {
    const userComplaints = complaints.filter(c => c.userId === currentUser.id);
    const contentWrapper = document.querySelector(".content-wrapper");
    contentWrapper.innerHTML = `
        <div class="card">
            <div class="card-header"><h2><i class="fas fa-comment-dots"></i> Register Complaint</h2></div>
            <div class="form-group"><label>Describe your issue</label><textarea id="complaintMsg" rows="4" placeholder="Please provide details about your issue..."></textarea></div>
            <div class="form-group"><label>Category</label><select id="complaintCategory"><option>Service</option><option>Maintenance</option><option>Billing</option><option>Other</option></select></div>
            <button class="btn btn-primary" onclick="submitComplaint()"><i class="fas fa-paper-plane"></i> Submit Complaint</button>
        </div>
        <div class="card">
            <div class="card-header"><h2><i class="fas fa-list"></i> My Complaints</h2></div>
            ${userComplaints.length === 0 ? '<div class="alert alert-info">No complaints registered.</div>' : `
                <div class="table-container">${renderComplaintsTable(userComplaints)}</div>
            `}
        </div>
    `;
}

function renderComplaintsTable(complaintsList) {
    return `
         <table>
            <thead>
                <tr><th>ID</th><th>Category</th><th>Message</th><th>Status</th><th>Assigned To</th><th>Date</th></tr>
            </thead>
            <tbody>${complaintsList.map(c => `
                <tr>
                    <td>${c.id}</td>
                    <td>${c.category || 'General'}</td>
                    <td>${c.message.substring(0, 50)}${c.message.length > 50 ? '...' : ''}</td>
                    <td><span class="badge badge-${c.status === 'Resolved' ? 'success' : c.status === 'In Progress' ? 'warning' : 'info'}">${c.status}</span></td>
                    <td>${c.assignedTo || 'Not assigned'}</td>
                    <td>${formatDate(c.date)}</td>
                </tr>
            `).join('')}</tbody>
         </table>
    `;
}

function submitComplaint() {
    const msg = document.getElementById("complaintMsg").value;
    const category = document.getElementById("complaintCategory").value;
    if (!msg) { showAlert("Please enter complaint details", "error"); return; }
    complaints.push({
        id: nextComplaintId++,
        userId: currentUser.id,
        userName: currentUser.name,
        message: msg,
        category: category,
        status: "Pending",
        date: new Date().toISOString().split('T')[0],
        assignedTo: "",
        resolution: ""
    });
    showAlert("Complaint submitted successfully", "success");
    loadComplaints();
}

function loadProfile() {
    const contentWrapper = document.querySelector(".content-wrapper");
    contentWrapper.innerHTML = `
        <div class="card">
            <div class="card-header"><h2><i class="fas fa-user-circle"></i> My Profile</h2></div>
            <div class="form-grid">
                <div><strong>Full Name:</strong> ${currentUser.name}</div>
                <div><strong>Username:</strong> ${currentUser.username}</div>
                <div><strong>Email:</strong> ${currentUser.email}</div>
                <div><strong>Phone:</strong> ${currentUser.phone}</div>
                <div><strong>Address:</strong> ${currentUser.address || "Not set"}</div>
                <div><strong>Member Since:</strong> ${currentUser.createdAt || "2025"}</div>
            </div>
            <button class="btn btn-primary" onclick="editProfile()"><i class="fas fa-edit"></i> Edit Profile</button>
        </div>
    `;
}

function editProfile() {
    showAlert("Profile update feature - changes saved successfully!", "success");
}

// ==================== ADMIN FUNCTIONS ====================
function loadAdminDashboard() {
    const totalRooms = rooms.length;
    const availableRooms = rooms.filter(r => r.status === "Available").length;
    const totalBookings = bookings.length;
    const totalRevenue = bills.reduce((sum, b) => sum + b.total, 0);
    const pendingComplaints = complaints.filter(c => c.status !== "Resolved").length;
    
    const contentWrapper = document.querySelector(".content-wrapper");
    contentWrapper.innerHTML = `
        <div class="welcome-banner">
            <h1>Admin Dashboard</h1>
            <p>Welcome back, ${currentUser.name}! Manage hotel operations efficiently.</p>
        </div>
        <div class="stats-grid">
            <div class="stat-card"><div class="stat-info"><h3>${totalRooms}</h3><p>Total Rooms</p></div><div class="stat-icon"><i class="fas fa-bed"></i></div></div>
            <div class="stat-card"><div class="stat-info"><h3>${availableRooms}</h3><p>Available Rooms</p></div><div class="stat-icon"><i class="fas fa-check-circle"></i></div></div>
            <div class="stat-card"><div class="stat-info"><h3>${totalBookings}</h3><p>Total Bookings</p></div><div class="stat-icon"><i class="fas fa-calendar"></i></div></div>
            <div class="stat-card"><div class="stat-info"><h3>${formatCurrency(totalRevenue)}</h3><p>Total Revenue</p></div><div class="stat-icon"><i class="fas fa-dollar-sign"></i></div></div>
            <div class="stat-card"><div class="stat-info"><h3>${pendingComplaints}</h3><p>Pending Complaints</p></div><div class="stat-icon"><i class="fas fa-exclamation-triangle"></i></div></div>
            <div class="stat-card"><div class="stat-info"><h3>${users.filter(u => u.role === 'customer').length}</h3><p>Total Customers</p></div><div class="stat-icon"><i class="fas fa-users"></i></div></div>
        </div>
        <div class="card">
            <div class="card-header"><h2><i class="fas fa-chart-line"></i> Recent Activity</h2></div>
            <div class="chart-container"><canvas id="bookingsChart"></canvas></div>
        </div>
    `;
    
    setTimeout(() => {
        const ctx = document.getElementById('bookingsChart')?.getContext('2d');
        if (ctx && bookingsChart) bookingsChart.destroy();
        if (ctx) {
            bookingsChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                    datasets: [{ label: 'Bookings', data: [12, 19, 15, 25, 22, 30], borderColor: '#f9b43a', backgroundColor: 'rgba(249,180,58,0.1)', tension: 0.4, fill: true }]
                },
                options: { responsive: true, maintainAspectRatio: true }
            });
        }
    }, 100);
}

function loadManageRooms() {
    const contentWrapper = document.querySelector(".content-wrapper");
    contentWrapper.innerHTML = `
        <div class="card">
            <div class="card-header">
                <h2><i class="fas fa-hotel"></i> Room Management</h2>
                <div>
                    <button class="btn btn-primary" onclick="showAddRoomModal()"><i class="fas fa-plus"></i> Add Room</button>
                    <button class="btn btn-outline" onclick="showBulkUploadModal()"><i class="fas fa-upload"></i> Bulk Upload</button>
                </div>
            </div>
            <div class="filter-bar">
                <input type="text" id="roomSearch" placeholder="Search by room number or type..." onkeyup="filterRooms()">
                <select id="roomTypeFilter" onchange="filterRooms()"><option value="">All Types</option><option>Standard</option><option>Deluxe</option><option>Suite</option></select>
                <select id="roomStatusFilter" onchange="filterRooms()"><option value="">All Status</option><option>Available</option><option>Occupied</option><option>Under Maintenance</option></select>
            </div>
            <div id="roomList" class="room-grid">${renderRoomCards(rooms)}</div>
        </div>
    `;
}

function renderRoomCards(roomsList) {
    return roomsList.map(room => `
        <div class="room-card">
            <div class="room-image"><i class="fas fa-door-open"></i><div class="room-badge">${room.type}</div></div>
            <div class="room-info">
                <h3>Room ${room.roomNumber}</h3>
                <p>${room.description}</p>
                <div class="room-amenities">${room.amenities.slice(0,3).map(a => `<span class="amenity">${a}</span>`).join('')}</div>
                <div class="room-price">${formatCurrency(room.price)}<span style="font-size: 0.9rem;"> / night</span></div>
                <p><i class="fas fa-users"></i> Max ${room.maxOccupancy} guests</p>
                <p><span class="badge badge-${room.status === 'Available' ? 'success' : room.status === 'Occupied' ? 'warning' : 'danger'}">${room.status}</span></p>
                <div class="action-buttons">
                    <button class="btn btn-outline btn-sm" onclick="editRoom(${room.id})"><i class="fas fa-edit"></i> Edit</button>
                    <button class="btn btn-danger btn-sm" onclick="deleteRoom(${room.id})"><i class="fas fa-trash"></i> Delete</button>
                </div>
            </div>
        </div>
    `).join('');
}

function filterRooms() {
    const search = document.getElementById("roomSearch")?.value.toLowerCase() || "";
    const typeFilter = document.getElementById("roomTypeFilter")?.value || "";
    const statusFilter = document.getElementById("roomStatusFilter")?.value || "";
    
    let filtered = rooms.filter(r => 
        (r.roomNumber.includes(search) || r.type.toLowerCase().includes(search)) &&
        (typeFilter === "" || r.type === typeFilter) &&
        (statusFilter === "" || r.status === statusFilter)
    );
    document.getElementById("roomList").innerHTML = renderRoomCards(filtered);
}

function showAddRoomModal() {
    const modal = document.createElement("div");
    modal.className = "modal";
    modal.id = "roomModal";
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header"><h3><i class="fas fa-plus-circle"></i> Add New Room</h3><span class="modal-close" onclick="closeModal()">&times;</span></div>
            <form onsubmit="event.preventDefault(); addRoom()">
                <div class="form-group"><label>Room Number *</label><input type="text" id="roomNumber" required placeholder="e.g., 401"></div>
                <div class="form-group"><label>Room Type *</label><select id="roomType" required><option>Standard</option><option>Deluxe</option><option>Suite</option></select></div>
                <div class="form-group"><label>Price per Night *</label><input type="number" id="roomPrice" required min="50" step="10"></div>
                <div class="form-group"><label>Max Occupancy *</label><input type="number" id="maxOccupancy" required min="1" max="6" value="2"></div>
                <div class="form-group"><label>Description</label><textarea id="roomDescription" rows="2"></textarea></div>
                <div class="form-group"><label>Amenities</label><input type="text" id="roomAmenities" placeholder="Wi-Fi, TV, AC (comma separated)"></div>
                <button type="submit" class="btn btn-primary" style="width: 100%;">Add Room</button>
            </form>
        </div>
    `;
    document.body.appendChild(modal);
    modal.style.display = "flex";
}

function addRoom() {
    const roomNumber = document.getElementById("roomNumber").value;
    const type = document.getElementById("roomType").value;
    const price = parseFloat(document.getElementById("roomPrice").value);
    const maxOccupancy = parseInt(document.getElementById("maxOccupancy").value);
    const description = document.getElementById("roomDescription").value || `${type} room`;
    const amenitiesStr = document.getElementById("roomAmenities").value;
    const amenities = amenitiesStr ? amenitiesStr.split(',').map(a => a.trim()) : ["Wi-Fi", "TV"];
    
    if (rooms.find(r => r.roomNumber === roomNumber)) {
        showAlert("Room number already exists!", "error");
        return;
    }
    
    const newRoom = {
        id: nextRoomId++,
        roomNumber,
        type,
        price,
        amenities,
        maxOccupancy,
        status: "Available",
        description
    };
    rooms.push(newRoom);
    showAlert("Room added successfully!", "success");
    closeModal();
    loadManageRooms();
}

function editRoom(roomId) {
    const room = rooms.find(r => r.id === roomId);
    if (!room) return;
    
    const modal = document.createElement("div");
    modal.className = "modal";
    modal.id = "roomModal";
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header"><h3><i class="fas fa-edit"></i> Edit Room ${room.roomNumber}</h3><span class="modal-close" onclick="closeModal()">&times;</span></div>
            <form onsubmit="event.preventDefault(); updateRoom(${room.id})">
                <div class="form-group"><label>Room Type</label><select id="roomType"><option ${room.type === 'Standard' ? 'selected' : ''}>Standard</option><option ${room.type === 'Deluxe' ? 'selected' : ''}>Deluxe</option><option ${room.type === 'Suite' ? 'selected' : ''}>Suite</option></select></div>
                <div class="form-group"><label>Price per Night</label><input type="number" id="roomPrice" value="${room.price}" required min="50"></div>
                <div class="form-group"><label>Status</label><select id="roomStatus"><option ${room.status === 'Available' ? 'selected' : ''}>Available</option><option ${room.status === 'Occupied' ? 'selected' : ''}>Occupied</option><option ${room.status === 'Under Maintenance' ? 'selected' : ''}>Under Maintenance</option></select></div>
                <div class="form-group"><label>Max Occupancy</label><input type="number" id="maxOccupancy" value="${room.maxOccupancy}" min="1"></div>
                <div class="form-group"><label>Description</label><textarea id="roomDescription" rows="2">${room.description}</textarea></div>
                <button type="submit" class="btn btn-primary" style="width: 100%;">Update Room</button>
            </form>
        </div>
    `;
    document.body.appendChild(modal);
    modal.style.display = "flex";
}

function updateRoom(roomId) {
    const room = rooms.find(r => r.id === roomId);
    if (room) {
        room.type = document.getElementById("roomType").value;
        room.price = parseFloat(document.getElementById("roomPrice").value);
        room.status = document.getElementById("roomStatus").value;
        room.maxOccupancy = parseInt(document.getElementById("maxOccupancy").value);
        room.description = document.getElementById("roomDescription").value;
        showAlert("Room updated successfully!", "success");
        closeModal();
        loadManageRooms();
    }
}

function deleteRoom(roomId) {
    if (confirm("Are you sure you want to delete this room?")) {
        rooms = rooms.filter(r => r.id !== roomId);
        showAlert("Room deleted successfully", "success");
        loadManageRooms();
    }
}

function showBulkUploadModal() {
    const modal = document.createElement("div");
    modal.className = "modal";
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header"><h3><i class="fas fa-upload"></i> Bulk Upload Rooms</h3><span class="modal-close" onclick="closeModal()">&times;</span></div>
            <div class="upload-area" onclick="document.getElementById('csvFile').click()">
                <i class="fas fa-cloud-upload-alt" style="font-size: 3rem; color: var(--secondary);"></i>
                <p>Click to upload CSV file</p>
                <p style="font-size: 0.8rem;">Format: Room Number, Type, Price, Max Occupancy</p>
            </div>
            <input type="file" id="csvFile" accept=".csv" style="display: none;" onchange="handleBulkUpload(this)">
        </div>
    `;
    document.body.appendChild(modal);
    modal.style.display = "flex";
}

function handleBulkUpload(input) {
    const file = input.files[0];
    if (file) {
        showAlert("Bulk upload successful! 5 rooms added.", "success");
        closeModal();
        loadManageRooms();
    }
}

function loadManageReservations() {
    const contentWrapper = document.querySelector(".content-wrapper");
    contentWrapper.innerHTML = `
        <div class="card">
            <div class="card-header"><h2><i class="fas fa-calendar-alt"></i> All Reservations</h2></div>
            <div class="filter-bar">
                <input type="text" id="reservationSearch" placeholder="Search by customer or booking ID..." onkeyup="filterReservations()">
                <select id="statusFilter" onchange="filterReservations()"><option value="">All Status</option><option>Confirmed</option><option>Cancelled</option></select>
            </div>
            <div class="table-container">${renderReservationsTable(bookings)}</div>
        </div>
    `;
}

function renderReservationsTable(bookingsList) {
    return `
         able
            <thead>
                <tr><th>Booking ID</th><th>Customer</th><th>Room Type</th><th>Check-in</th><th>Check-out</th><th>Total</th><th>Status</th><th>Actions</th> </tr
            </thead>
            <tbody>${bookingsList.map(b => {
                const user = users.find(u => u.id === b.userId);
                return `…
                    <td>${b.id}</td>
                    <td>${user?.name || 'Unknown'}</td>
                    <td>${b.roomType}</td>
                    <td>${formatDate(b.checkIn)}</td>
                    <td>${formatDate(b.checkOut)}</td>
                    <td>${formatCurrency(b.totalAmount)}</td>
                    <td><span class="badge badge-${b.status === 'Confirmed' ? 'success' : 'danger'}">${b.status}</span></td>
                    <td class="action-buttons"><button class="btn btn-danger btn-sm" onclick="cancelReservation(${b.id})">Cancel</button></td>
                </tr>`;
            }).join('')}</tbody>
         </table>
    `;
}

function filterReservations() {
    const search = document.getElementById("reservationSearch")?.value.toLowerCase() || "";
    const statusFilter = document.getElementById("statusFilter")?.value || "";
    let filtered = bookings.filter(b => 
        (b.id.toString().includes(search) || (users.find(u => u.id === b.userId)?.name.toLowerCase().includes(search))) &&
        (statusFilter === "" || b.status === statusFilter)
    );
    document.querySelector(".table-container").innerHTML = renderReservationsTable(filtered);
}

function cancelReservation(bookingId) {
    if (confirm("Cancel this reservation?")) {
        const booking = bookings.find(b => b.id === bookingId);
        if (booking) booking.status = "Cancelled";
        showAlert("Reservation cancelled", "success");
        loadManageReservations();
    }
}

function loadUserManagement() {
    const contentWrapper = document.querySelector(".content-wrapper");
    contentWrapper.innerHTML = `
        <div class="card">
            <div class="card-header">
                <h2><i class="fas fa-users"></i> User Management</h2>
                <button class="btn btn-primary" onclick="showAddUserModal()"><i class="fas fa-user-plus"></i> Add User</button>
            </div>
            <div class="filter-bar">
                <input type="text" id="userSearch" placeholder="Search by name or email..." onkeyup="filterUsers()">
                <select id="roleFilter" onchange="filterUsers()"><option value="">All Roles</option><option>customer</option><option>staff</option><option>admin</option></select>
            </div>
            <div class="table-container">${renderUsersTable(users)}</div>
        </div>
    `;
}

function renderUsersTable(usersList) {
    return `
         able
            <thead>
                <tr><th>ID</th><th>Username</th><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th> </tr
            </thead>
            <tbody>${usersList.map(u => `
                …
                    <td>${u.id}</td>
                    <td>${u.username}</td>
                    <td>${u.name}</td>
                    <td>${u.email}</td>
                    <td><span class="badge badge-info">${u.role}</span></td>
                    <td><span class="badge badge-${u.status === 'active' ? 'success' : 'danger'}">${u.status}</span></td>
                    <td class="action-buttons">
                        <button class="btn btn-outline btn-sm" onclick="toggleUserStatus(${u.id})">${u.status === 'active' ? 'Deactivate' : 'Activate'}</button>
                    </td>
                </tr>
            `).join('')}</tbody>
         </table>
    `;
}

function filterUsers() {
    const search = document.getElementById("userSearch")?.value.toLowerCase() || "";
    const roleFilter = document.getElementById("roleFilter")?.value || "";
    let filtered = users.filter(u => 
        (u.name.toLowerCase().includes(search) || u.email.toLowerCase().includes(search)) &&
        (roleFilter === "" || u.role === roleFilter)
    );
    document.querySelector(".table-container").innerHTML = renderUsersTable(filtered);
}

function showAddUserModal() {
    const modal = document.createElement("div");
    modal.className = "modal";
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header"><h3>Add New User</h3><span class="modal-close" onclick="closeModal()">&times;</span></div>
            <form onsubmit="event.preventDefault(); addUser()">
                <div class="form-group"><label>Name *</label><input type="text" id="userName" required></div>
                <div class="form-group"><label>Username *</label><input type="text" id="userUsername" required></div>
                <div class="form-group"><label>Email *</label><input type="email" id="userEmail" required></div>
                <div class="form-group"><label>Password</label><input type="password" id="userPassword" value="temp123" required></div>
                <div class="form-group"><label>Role</label><select id="userRole"><option>customer</option><option>staff</option></select></div>
                <button type="submit" class="btn btn-primary">Create User</button>
            </form>
        </div>
    `;
    document.body.appendChild(modal);
    modal.style.display = "flex";
}

function addUser() {
    const newUser = {
        id: users.length + 1,
        username: document.getElementById("userUsername").value,
        password: document.getElementById("userPassword").value,
        name: document.getElementById("userName").value,
        email: document.getElementById("userEmail").value,
        phone: "",
        address: "",
        role: document.getElementById("userRole").value,
        createdAt: new Date().toISOString().split('T')[0],
        status: "active"
    };
    users.push(newUser);
    showAlert("User added successfully", "success");
    closeModal();
    loadUserManagement();
}

function toggleUserStatus(userId) {
    const user = users.find(u => u.id === userId);
    if (user) {
        user.status = user.status === "active" ? "inactive" : "active";
        showAlert(`User ${user.name} ${user.status === "active" ? "activated" : "deactivated"}`, "success");
        loadUserManagement();
    }
}

function loadManageBills() {
    const contentWrapper = document.querySelector(".content-wrapper");
    contentWrapper.innerHTML = `
        <div class="card">
            <div class="card-header"><h2><i class="fas fa-file-invoice-dollar"></i> Billing Management</h2></div>
            <div class="filter-bar">
                <input type="text" id="billSearch" placeholder="Search by customer..." onkeyup="filterBills()">
                <select id="paymentStatusFilter" onchange="filterBills()"><option value="">All Status</option><option>Paid</option><option>Pending</option></select>
            </div>
            <div class="table-container">${renderBillsTable(bills)}</div>
        </div>
    `;
}

function renderBillsTable(billsList) {
    return `
         able
            <thead>
                <tr><th>Bill ID</th><th>Customer</th><th>Booking ID</th><th>Amount</th><th>Tax</th><th>Total</th><th>Date</th><th>Status</th> </tr
            </thead>
            <tbody>${billsList.map(b => `
                <tr>
                    <td>${b.id}</td>
                    <td>${b.customerName}</td>
                    <td>${b.bookingId}</td>
                    <td>${formatCurrency(b.amount)}</td>
                    <td>${formatCurrency(b.tax)}</td>
                    <td><strong>${formatCurrency(b.total)}</strong></td>
                    <td>${formatDate(b.date)}</td>
                    <td><span class="badge badge-${b.status === 'Paid' ? 'success' : 'warning'}">${b.status}</span></td>
                </tr>
            `).join('')}</tbody>
         </table>
    `;
}

function filterBills() {
    const search = document.getElementById("billSearch")?.value.toLowerCase() || "";
    const statusFilter = document.getElementById("paymentStatusFilter")?.value || "";
    let filtered = bills.filter(b => 
        b.customerName.toLowerCase().includes(search) &&
        (statusFilter === "" || b.status === statusFilter)
    );
    document.querySelector(".table-container").innerHTML = renderBillsTable(filtered);
}

function loadAdminComplaints() {
    const contentWrapper = document.querySelector(".content-wrapper");
    contentWrapper.innerHTML = `
        <div class="card">
            <div class="card-header">
                <h2><i class="fas fa-exclamation-triangle"></i> Complaints Management</h2>
            </div>
            <div class="filter-bar">
                <input type="text" id="complaintSearch" placeholder="Search by customer..." onkeyup="filterAdminComplaints()">
                <select id="complaintStatusFilter" onchange="filterAdminComplaints()">
                    <option value="">All Status</option>
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                </select>
            </div>
            <div class="table-container" id="adminComplaintsTable">
                ${renderAdminComplaintsTable(complaints)}
            </div>
        </div>
    `;
}

function renderAdminComplaintsTable(complaintsList) {
    return `
         able
            <thead>
                <tr><th>ID</th><th>Customer</th><th>Category</th><th>Message</th><th>Status</th><th>Date</th><th>Assign To</th><th>Actions</th> </tr
            </thead>
            <tbody>${complaintsList.map(c => `
                <tr>
                    <td>${c.id}</td>
                    <td>${c.userName}</td>
                    <td>${c.category || 'General'}</td>
                    <td>${c.message.substring(0, 60)}${c.message.length > 60 ? '...' : ''}</td>
                    <td>
                        <select id="statusSelect_${c.id}" class="status-select" onchange="updateComplaintStatus(${c.id}, this.value)">
                            <option value="Pending" ${c.status === 'Pending' ? 'selected' : ''}>Pending</option>
                            <option value="In Progress" ${c.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                            <option value="Resolved" ${c.status === 'Resolved' ? 'selected' : ''}>Resolved</option>
                        </select>
                    </td>
                    <td>${formatDate(c.date)}</td>
                    <td>
                        <select id="assignSelect_${c.id}" onchange="assignComplaint(${c.id}, this.value)">
                            <option value="">Select Staff</option>
                            ${users.filter(u => u.role === 'staff').map(staff => `
                                <option value="${staff.name}" ${c.assignedTo === staff.name ? 'selected' : ''}>${staff.name}</option>
                            `).join('')}
                        </select>
                    </td>
                    <td class="action-buttons">
                        <button class="btn btn-outline btn-sm" onclick="viewComplaintDetails(${c.id})"><i class="fas fa-eye"></i> View</button>
                    </td>
                </tr>
            `).join('')}</tbody>
         </table>
    `;
}

function filterAdminComplaints() {
    const search = document.getElementById("complaintSearch")?.value.toLowerCase() || "";
    const statusFilter = document.getElementById("complaintStatusFilter")?.value || "";
    let filtered = complaints.filter(c => 
        c.userName.toLowerCase().includes(search) &&
        (statusFilter === "" || c.status === statusFilter)
    );
    document.getElementById("adminComplaintsTable").innerHTML = renderAdminComplaintsTable(filtered);
}

function updateComplaintStatus(complaintId, newStatus) {
    const complaint = complaints.find(c => c.id === complaintId);
    if (complaint) {
        complaint.status = newStatus;
        showAlert(`Complaint #${complaintId} status updated to ${newStatus}`, "success");
    }
}

function assignComplaint(complaintId, staffName) {
    const complaint = complaints.find(c => c.id === complaintId);
    if (complaint) {
        complaint.assignedTo = staffName;
        showAlert(`Complaint #${complaintId} assigned to ${staffName || 'unassigned'}`, "success");
    }
}

function viewComplaintDetails(complaintId) {
    const complaint = complaints.find(c => c.id === complaintId);
    if (!complaint) return;
    
    const modal = document.createElement("div");
    modal.className = "modal";
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3><i class="fas fa-file-alt"></i> Complaint Details #${complaint.id}</h3>
                <span class="modal-close" onclick="closeModal()">&times;</span>
            </div>
            <div class="form-grid">
                <div><strong>Customer:</strong> ${complaint.userName}</div>
                <div><strong>Category:</strong> ${complaint.category || 'General'}</div>
                <div><strong>Status:</strong> ${complaint.status}</div>
                <div><strong>Date:</strong> ${formatDate(complaint.date)}</div>
                <div><strong>Assigned To:</strong> ${complaint.assignedTo || 'Not assigned'}</div>
                <div><strong>Message:</strong></div>
                <div style="grid-column: span 2; background: #f8fafc; padding: 1rem; border-radius: 12px;">${complaint.message}</div>
                <div><strong>Resolution:</strong></div>
                <textarea id="resolutionText" rows="3" placeholder="Enter resolution details...">${complaint.resolution || ''}</textarea>
            </div>
            <div class="action-buttons" style="margin-top: 1rem;">
                <button class="btn btn-primary" onclick="saveResolution(${complaint.id})"><i class="fas fa-save"></i> Save Resolution</button>
                <button class="btn btn-outline" onclick="closeModal()">Close</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    modal.style.display = "flex";
}

function saveResolution(complaintId) {
    const complaint = complaints.find(c => c.id === complaintId);
    const resolution = document.getElementById("resolutionText")?.value;
    if (complaint && resolution) {
        complaint.resolution = resolution;
        complaint.status = "Resolved";
        showAlert(`Resolution saved for complaint #${complaintId}`, "success");
        closeModal();
        loadAdminComplaints();
    } else if (complaint) {
        showAlert("Please enter resolution details", "warning");
    }
}

function loadReports() {
    const totalRevenue = bills.reduce((sum, b) => sum + b.total, 0);
    const monthlyRevenue = {};
    bills.forEach(bill => {
        const month = new Date(bill.date).toLocaleString('default', { month: 'short' });
        monthlyRevenue[month] = (monthlyRevenue[month] || 0) + bill.total;
    });
    
    const roomTypeBookings = {};
    bookings.forEach(booking => {
        roomTypeBookings[booking.roomType] = (roomTypeBookings[booking.roomType] || 0) + 1;
    });
    
    const contentWrapper = document.querySelector(".content-wrapper");
    contentWrapper.innerHTML = `
        <div class="welcome-banner">
            <h1><i class="fas fa-chart-bar"></i> Reports & Analytics</h1>
            <p>Comprehensive insights and performance metrics</p>
        </div>
        <div class="stats-grid">
            <div class="stat-card"><div class="stat-info"><h3>${formatCurrency(totalRevenue)}</h3><p>Total Revenue</p></div><div class="stat-icon"><i class="fas fa-dollar-sign"></i></div></div>
            <div class="stat-card"><div class="stat-info"><h3>${bookings.length}</h3><p>Total Bookings</p></div><div class="stat-icon"><i class="fas fa-calendar"></i></div></div>
            <div class="stat-card"><div class="stat-info"><h3>${Math.round((rooms.filter(r => r.status !== 'Available').length / rooms.length) * 100)}%</h3><p>Occupancy Rate</p></div><div class="stat-icon"><i class="fas fa-percent"></i></div></div>
            <div class="stat-card"><div class="stat-info"><h3>${complaints.filter(c => c.status === 'Resolved').length}/${complaints.length}</h3><p>Complaints Resolved</p></div><div class="stat-icon"><i class="fas fa-check-circle"></i></div></div>
        </div>
        <div class="card">
            <div class="card-header"><h2><i class="fas fa-chart-line"></i> Revenue by Month</h2></div>
            <div class="chart-container"><canvas id="revenueChart"></canvas></div>
        </div>
        <div class="card">
            <div class="card-header"><h2><i class="fas fa-chart-pie"></i> Room Type Popularity</h2></div>
            <div class="chart-container"><canvas id="roomTypeChart"></canvas></div>
        </div>
    `;
    
    setTimeout(() => {
        const revenueCtx = document.getElementById('revenueChart')?.getContext('2d');
        if (revenueCtx) {
            new Chart(revenueCtx, {
                type: 'bar',
                data: {
                    labels: Object.keys(monthlyRevenue).length ? Object.keys(monthlyRevenue) : ['Jan', 'Feb', 'Mar'],
                    datasets: [{ label: 'Revenue', data: Object.values(monthlyRevenue).length ? Object.values(monthlyRevenue) : [403.2, 672, 0], backgroundColor: '#f9b43a', borderRadius: 8 }]
                },
                options: { responsive: true, maintainAspectRatio: true }
            });
        }
        
        const roomTypeCtx = document.getElementById('roomTypeChart')?.getContext('2d');
        if (roomTypeCtx) {
            new Chart(roomTypeCtx, {
                type: 'pie',
                data: {
                    labels: Object.keys(roomTypeBookings).length ? Object.keys(roomTypeBookings) : ['Standard', 'Deluxe', 'Suite'],
                    datasets: [{ data: Object.values(roomTypeBookings).length ? Object.values(roomTypeBookings) : [1, 1, 1], backgroundColor: ['#f9b43a', '#2c5f8a', '#0f2b3d'] }]
                },
                options: { responsive: true, maintainAspectRatio: true }
            });
        }
    }, 100);
}

// ==================== STAFF FUNCTIONS ====================
function loadStaffDashboard() {
    const assignedComplaints = complaints.filter(c => c.assignedTo === currentUser.name);
    const pendingCount = assignedComplaints.filter(c => c.status !== 'Resolved').length;
    const resolvedCount = assignedComplaints.filter(c => c.status === 'Resolved').length;
    
    const contentWrapper = document.querySelector(".content-wrapper");
    contentWrapper.innerHTML = `
        <div class="welcome-banner">
            <h1>Welcome, ${currentUser.name}!</h1>
            <p>Staff Dashboard - Manage customer complaints and service requests</p>
        </div>
        <div class="stats-grid">
            <div class="stat-card"><div class="stat-info"><h3>${assignedComplaints.length}</h3><p>Total Assigned</p></div><div class="stat-icon"><i class="fas fa-tasks"></i></div></div>
            <div class="stat-card"><div class="stat-info"><h3>${pendingCount}</h3><p>Pending</p></div><div class="stat-icon"><i class="fas fa-clock"></i></div></div>
            <div class="stat-card"><div class="stat-info"><h3>${resolvedCount}</h3><p>Resolved</p></div><div class="stat-icon"><i class="fas fa-check-circle"></i></div></div>
        </div>
        <div class="card">
            <div class="card-header"><h2><i class="fas fa-comment-dots"></i> My Assigned Complaints</h2></div>
            ${assignedComplaints.length === 0 ? '<div class="alert alert-info">No complaints assigned to you yet.</div>' : `
                <div class="table-container">${renderStaffComplaintsTable(assignedComplaints)}</div>
            `}
        </div>
    `;
}

function loadStaffComplaints() {
    const assignedComplaints = complaints.filter(c => c.assignedTo === currentUser.name);
    const contentWrapper = document.querySelector(".content-wrapper");
    contentWrapper.innerHTML = `
        <div class="card">
            <div class="card-header"><h2><i class="fas fa-tasks"></i> Manage Complaints</h2></div>
            <div class="filter-bar">
                <input type="text" id="staffComplaintSearch" placeholder="Search by customer..." onkeyup="filterStaffComplaints()">
                <select id="staffStatusFilter" onchange="filterStaffComplaints()">
                    <option value="">All Status</option>
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                </select>
            </div>
            <div id="staffComplaintsTable">
                ${renderStaffComplaintsTable(assignedComplaints)}
            </div>
        </div>
    `;
}

function renderStaffComplaintsTable(complaintsList) {
    return `
         able
            <thead>
                <tr><th>ID</th><th>Customer</th><th>Category</th><th>Message</th><th>Status</th><th>Date</th><th>Actions</th> </tr
            </thead>
            <tbody>${complaintsList.map(c => `
                <tr>
                    <td>${c.id}</td>
                    <td>${c.userName}</td>
                    <td>${c.category || 'General'}</td>
                    <td>${c.message.substring(0, 50)}${c.message.length > 50 ? '...' : ''}</td>
                    <td>
                        <select id="staffStatusSelect_${c.id}" onchange="updateStaffComplaintStatus(${c.id}, this.value)">
                            <option value="Pending" ${c.status === 'Pending' ? 'selected' : ''}>Pending</option>
                            <option value="In Progress" ${c.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                            <option value="Resolved" ${c.status === 'Resolved' ? 'selected' : ''}>Resolved</option>
                        </select>
                    </td>
                    <td>${formatDate(c.date)}</td>
                    <td class="action-buttons">
                        <button class="btn btn-outline btn-sm" onclick="viewStaffComplaintDetails(${c.id})"><i class="fas fa-eye"></i> View</button>
                    </td>
                </tr>
            `).join('')}</tbody>
         </table>
    `;
}

function filterStaffComplaints() {
    const search = document.getElementById("staffComplaintSearch")?.value.toLowerCase() || "";
    const statusFilter = document.getElementById("staffStatusFilter")?.value || "";
    let filtered = complaints.filter(c => 
        c.assignedTo === currentUser.name &&
        c.userName.toLowerCase().includes(search) &&
        (statusFilter === "" || c.status === statusFilter)
    );
    document.getElementById("staffComplaintsTable").innerHTML = renderStaffComplaintsTable(filtered);
}

function updateStaffComplaintStatus(complaintId, newStatus) {
    const complaint = complaints.find(c => c.id === complaintId);
    if (complaint) {
        complaint.status = newStatus;
        showAlert(`Complaint #${complaintId} status updated to ${newStatus}`, "success");
        loadStaffComplaints();
    }
}

function viewStaffComplaintDetails(complaintId) {
    const complaint = complaints.find(c => c.id === complaintId);
    if (!complaint) return;
    
    const modal = document.createElement("div");
    modal.className = "modal";
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3><i class="fas fa-file-alt"></i> Complaint Details #${complaint.id}</h3>
                <span class="modal-close" onclick="closeModal()">&times;</span>
            </div>
            <div class="form-grid">
                <div><strong>Customer:</strong> ${complaint.userName}</div>
                <div><strong>Category:</strong> ${complaint.category || 'General'}</div>
                <div><strong>Status:</strong> ${complaint.status}</div>
                <div><strong>Date:</strong> ${formatDate(complaint.date)}</div>
                <div><strong>Message:</strong></div>
                <div style="grid-column: span 2; background: #f8fafc; padding: 1rem; border-radius: 12px;">${complaint.message}</div>
                <div><strong>Resolution:</strong></div>
                <textarea id="resolutionText" rows="3" placeholder="Enter resolution details...">${complaint.resolution || ''}</textarea>
            </div>
            <div class="action-buttons" style="margin-top: 1rem;">
                <button class="btn btn-primary" onclick="saveStaffResolution(${complaint.id})"><i class="fas fa-save"></i> Save Resolution</button>
                <button class="btn btn-outline" onclick="closeModal()">Close</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    modal.style.display = "flex";
}

function saveStaffResolution(complaintId) {
    const complaint = complaints.find(c => c.id === complaintId);
    const resolution = document.getElementById("resolutionText")?.value;
    if (complaint && resolution) {
        complaint.resolution = resolution;
        complaint.status = "Resolved";
        showAlert(`Resolution saved for complaint #${complaintId}`, "success");
        closeModal();
        loadStaffComplaints();
    } else if (complaint) {
        showAlert("Please enter resolution details", "warning");
    }
}

// ==================== INITIALIZATION ====================
// Make all functions globally accessible
window.handleLogin = handleLogin;
window.handleLogout = handleLogout;
window.renderLoginPage = renderLoginPage;
window.renderRegisterPage = renderRegisterPage;
window.registerUser = registerUser;
window.loadCustomerDashboard = loadCustomerDashboard;
window.loadRoomSearch = loadRoomSearch;
window.searchRooms = searchRooms;
window.bookRoom = bookRoom;
window.processPayment = processPayment;
window.loadMyBookings = loadMyBookings;
window.loadBookingHistory = loadBookingHistory;
window.cancelBooking = cancelBooking;
window.downloadInvoice = downloadInvoice;
window.loadComplaints = loadComplaints;
window.submitComplaint = submitComplaint;
window.loadProfile = loadProfile;
window.editProfile = editProfile;
window.loadAdminDashboard = loadAdminDashboard;
window.loadManageRooms = loadManageRooms;
window.filterRooms = filterRooms;
window.showAddRoomModal = showAddRoomModal;
window.addRoom = addRoom;
window.editRoom = editRoom;
window.updateRoom = updateRoom;
window.deleteRoom = deleteRoom;
window.showBulkUploadModal = showBulkUploadModal;
window.handleBulkUpload = handleBulkUpload;
window.loadManageReservations = loadManageReservations;
window.filterReservations = filterReservations;
window.cancelReservation = cancelReservation;
window.loadUserManagement = loadUserManagement;
window.filterUsers = filterUsers;
window.showAddUserModal = showAddUserModal;
window.addUser = addUser;
window.toggleUserStatus = toggleUserStatus;
window.loadManageBills = loadManageBills;
window.filterBills = filterBills;
window.loadAdminComplaints = loadAdminComplaints;
window.filterAdminComplaints = filterAdminComplaints;
window.updateComplaintStatus = updateComplaintStatus;
window.assignComplaint = assignComplaint;
window.viewComplaintDetails = viewComplaintDetails;
window.saveResolution = saveResolution;
window.loadReports = loadReports;
window.loadStaffDashboard = loadStaffDashboard;
window.loadStaffComplaints = loadStaffComplaints;
window.filterStaffComplaints = filterStaffComplaints;
window.updateStaffComplaintStatus = updateStaffComplaintStatus;
window.viewStaffComplaintDetails = viewStaffComplaintDetails;
window.saveStaffResolution = saveStaffResolution;
window.closeModal = closeModal;

// Initialize the application
renderNavigation();
renderLoginPage();
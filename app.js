

// Global Application State Store
const state = {
  currentUser: null,
  activeRole: 'patient', // 'patient', 'doctor', or 'admin'
  currentView: 'dashboard-home',
  selectedSpecialty: 'all',
  selectedDoctorForBooking: null,
  selectedBookingDate: null,
  selectedBookingTime: null,
  calendarYear: 2026,
  calendarMonth: 4, // May (0-indexed represents Jan, so 4 is May)
  chartInstance: null,

  // Doctor Registry Database
  doctors: [
    {
      id: "doc-1",
      name: "Dr. Arjun Rajgor",
      specialty: "Cardiology",
      timings: "08:00 AM - 02:00 PM",
      fee: 150,
      avatar: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150"
    },
    {
      id: "doc-2",
      name: "Dr. Alfaj Asif",
      specialty: "Neurology",
      timings: "10:00 AM - 04:00 PM",
      fee: 200,
      avatar: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=150"
    },
    {
      id: "doc-3",
      name: "Dr. Nishtha Chauhan",
      specialty: "Pediatrics",
      timings: "09:00 AM - 03:00 PM",
      fee: 120,
      avatar: "https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=150"
    },
    {
      id: "doc-4",
      name: "Dr. Hari Patel",
      specialty: "General Health",
      timings: "11:00 AM - 05:00 PM",
      fee: 100,
      avatar: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=150"
    }
  ],

  // Patient Registry Database
  patients: [
    { id: "pat-1", name: "shaily patel", diagnosis: "Hypertension Monitoring", phone: "+91 9824432788", lastVisit: "2026-05-12" },
    { id: "pat-2", name: "divyansh thakkar", diagnosis: "Migraine Follow-up", phone: "+91 9824435588", lastVisit: "2026-05-20" },
    { id: "pat-3", name: "parth prajapati", diagnosis: "Pediatric Physical Exam", phone: "+91 9824497886", lastVisit: "2026-05-18" },
    { id: "pat-4", name: "hitesh gohil", diagnosis: "Seasonal Influenza Allergy", phone: "+91 9824456435", lastVisit: "2026-05-25" }
  ],

  // Core Clinical Appointments
  appointments: [
    {
      id: "apt-1",
      doctorId: "doc-1",
      doctorName: "Dr. Arjun Rajgor",
      specialty: "Cardiology",
      patientName: "shaily patel",
      date: "2026-05-29",
      time: "10:30 AM",
      reason: "Post-surgery heart checkup evaluation",
      fee: 150,
      status: "confirmed"
    },
    {
      id: "apt-2",
      doctorId: "doc-2",
      doctorName: "Dr. Alfaj Asif",
      specialty: "Neurology",
      patientName: "divyansh thakkar",
      date: "2026-05-27",
      time: "11:00 AM",
      reason: "Chronic headache follow-up consult",
      fee: 200,
      status: "pending"
    },
    {
      id: "apt-3",
      doctorId: "doc-3",
      doctorName: "Dr. Nishtha Chauhan",
      specialty: "Pediatrics",
      patientName: "parth prajapati",
      date: "2026-05-28",
      time: "09:30 AM",
      reason: "Regular immunization shot",
      fee: 120,
      status: "pending"
    },
    {
      id: "apt-4",
      doctorId: "doc-4",
      doctorName: "Dr. Hari Patel",
      specialty: "General Health",
      patientName: "hitesh gohil",
      date: "2026-05-25",
      time: "02:00 PM",
      reason: "General physical blood wellness screening",
      fee: 100,
      status: "confirmed"
    },
    {
      id: "apt-5",
      doctorId: "doc-1",
      doctorName: "Dr. Arjun Rajgor",
      specialty: "Cardiology",
      patientName: "shaily patel",
      date: "2026-05-10",
      time: "08:30 AM",
      reason: "Routine ECG test",
      fee: 150,
      status: "confirmed"
    }
  ],

  // Prescriptions database
  prescriptions: []
};

// Preset available time slots for matching engine
const availableSlots = [
  "09:00 AM", "10:00 AM", "10:30 AM", "11:00 AM",
  "11:30 AM", "01:30 PM", "02:00 PM", "03:30 PM"
];

// User Preset Roles Accounts configuration
const roleAccounts = {
  patient: {
    name: "shaily patel",
    email: "patient@gamil.com",
    roleText: "Patient Account",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150"
  },
  doctor: {
    name: "Dr. Alfaj Asif",
    email: "alfaj@gmail.com",
    roleText: "Neurology (MD)",
    avatar: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150"
  },
  admin: {
    name: "Chief Admin Aarti",
    email: "admin@gmail.com",
    roleText: "Hospital Administrator",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150"
  }
};

// ==========================================================================
// Initialization & Assets setup
// ==========================================================================

document.addEventListener("DOMContentLoaded", () => {
  // Initialize dynamic graphical SVG elements (Lucide)
  lucide.createIcons();

  // Setup standard dark mode configurations if cached in local storage
  if (localStorage.getItem("theme") === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
    const themeIcon = document.getElementById("theme-switch-icon");
    if (themeIcon) themeIcon.setAttribute("data-lucide", "sun");
    lucide.createIcons();
  }

  // Pre-fill default form credential examples on dropdown change
  document.getElementById("user-role-select").addEventListener("change", (e) => {
    const selected = e.target.value;
    if (roleAccounts[selected]) {
      document.getElementById("auth-email").value = roleAccounts[selected].email;
      document.getElementById("auth-password").value = "********"; // simulated value
    }
  });

  // Render original list registries
  renderBookingDoctors();
});

// ==========================================================================
// Authentication Tab & Flow managers
// ==========================================================================

function switchLoginTab(tab) {
  const tabLogin = document.getElementById("tab-login");
  const tabRegister = document.getElementById("tab-register");
  const registerFields = document.getElementById("register-fields");
  const submitBtnText = document.querySelector("#auth-submit-btn span");

  if (tab === 'login') {
    tabLogin.classList.add("active");
    tabRegister.classList.remove("active");
    registerFields.classList.add("d-none");
    submitBtnText.textContent = "Enter Portal";
  } else {
    tabLogin.classList.remove("active");
    tabRegister.classList.add("active");
    registerFields.classList.remove("d-none");
    submitBtnText.textContent = "Register & Enter";
  }
}

function handleAuthSubmit(event) {
  event.preventDefault();

  const roleSelect = document.getElementById("user-role-select");
  const selectedRole = roleSelect.value;

  if (!selectedRole) {
    showToast("Please select a portal role first.", "warning");
    return;
  }

  // Populate currentUser structure based on selected role dropdown
  state.activeRole = selectedRole;
  state.currentUser = roleAccounts[selectedRole];

  // Configure custom name if it was a registration
  const registerFields = document.getElementById("register-fields");
  if (!registerFields.classList.contains("d-none")) {
    const customName = document.getElementById("auth-name").value.trim();
    if (customName) {
      state.currentUser.name = customName;
    }
  }

  // Switch SPA panels
  document.getElementById("login-view").classList.add("d-none");
  document.getElementById("dashboard-view").classList.remove("d-none");

  // Set profile UI displays
  document.getElementById("sidebar-user-name").textContent = state.currentUser.name;
  document.getElementById("sidebar-user-role").textContent = state.currentUser.roleText;
  document.getElementById("sidebar-user-avatar").src = state.currentUser.avatar;

  // Set role status indicator pill
  const rolePill = document.getElementById("role-badge-pill");
  rolePill.textContent = `${state.activeRole} role`;

  // Generate sidebar items dynamically
  renderSidebarMenu();

  // Select first item by default
  const defaultView = state.activeRole === 'patient' ? 'patient-home' :
    state.activeRole === 'doctor' ? 'doctor-schedule' : 'admin-overview';
  switchDashboardView(defaultView);

  // Display success greeting feedback
  showToast(`Welcome back, ${state.currentUser.name}!`, "success");
}

function handleLogout() {
  state.currentUser = null;

  // Switch layout back to credentials panel
  document.getElementById("dashboard-view").classList.add("d-none");
  document.getElementById("login-view").classList.remove("d-none");

  // Empty values
  document.getElementById("auth-email").value = "";
  document.getElementById("auth-password").value = "";
  document.getElementById("user-role-select").value = "";

  showToast("You have been signed out successfully.", "success");
}

// ==========================================================================
// SPA Navigation & Menu Builder
// ==========================================================================

const menuItems = {
  patient: [
    { id: 'patient-home', label: 'Dashboard Home', icon: 'home' },
    { id: 'patient-history', label: 'Medical History', icon: 'file-text' }
  ],
  doctor: [
    { id: 'doctor-schedule', label: 'My Calendar', icon: 'calendar' },
    { id: 'doctor-patients', label: 'Patient Registry', icon: 'users' }
  ],
  admin: [
    { id: 'admin-overview', label: 'Global Overview', icon: 'home' },
    { id: 'admin-doctors', label: 'Doctor Management', icon: 'stethoscope' }
  ]
};

function renderSidebarMenu() {
  const menuList = document.getElementById("sidebar-menu-list");
  menuList.innerHTML = "";

  const items = menuItems[state.activeRole] || [];

  items.forEach(item => {
    const li = document.createElement("li");
    li.innerHTML = `
      <a onclick="switchDashboardView('${item.id}')" id="menu-${item.id}" class="menu-item-link">
        <i data-lucide="${item.icon}"></i>
        <span>${item.label}</span>
      </a>
    `;
    menuList.appendChild(li);
  });

  lucide.createIcons();
}

function switchDashboardView(viewId) {
  state.currentView = viewId;

  // Visual side highlights updates
  const allLinks = document.querySelectorAll(".menu-item-link");
  allLinks.forEach(link => link.classList.remove("active"));

  const activeLink = document.getElementById(`menu-${viewId}`);
  if (activeLink) activeLink.classList.add("active");

  // Breadcrumb Page Titles update
  const titleBreadcrumb = document.getElementById("page-title-breadcrumb");

  // Hide all dashboards divs first
  document.getElementById("patient-dashboard").classList.add("d-none");
  document.getElementById("doctor-dashboard").classList.add("d-none");
  document.getElementById("admin-dashboard").classList.add("d-none");

  // Show selected role dashboard node and sub-section layout
  if (state.activeRole === 'patient') {
    document.getElementById("patient-dashboard").classList.remove("d-none");
    if (viewId === 'patient-home') {
      titleBreadcrumb.textContent = "Patient Dashboard Home";
      // Ensure layout elements are clean
      document.querySelector("#patient-dashboard > div.row.g-4.mb-4").style.display = "flex";
      document.querySelector("#patient-dashboard > div.row.g-4.mb-4:nth-of-type(2)").style.display = "flex";
      renderBookingDoctors();
      renderPatientHistoryTable();
    } else if (viewId === 'patient-history') {
      titleBreadcrumb.textContent = "My Consultation History";
      // Hide booking stats elements and show history section exclusively
      document.querySelector("#patient-dashboard > div.row.g-4.mb-4").style.display = "none";
      document.querySelector("#patient-dashboard > div.row.g-4.mb-4:nth-of-type(2)").style.display = "none";
      renderPatientHistoryTable();
    }
  } else if (state.activeRole === 'doctor') {
    document.getElementById("doctor-dashboard").classList.remove("d-none");
    if (viewId === 'doctor-schedule') {
      titleBreadcrumb.textContent = "My Schedule & Agenda";
      document.querySelector("#doctor-dashboard > div.row.g-4.mb-4").style.display = "flex";
      renderDoctorDashboard();
    } else if (viewId === 'doctor-patients') {
      titleBreadcrumb.textContent = "Patients Clinical Index";
      document.querySelector("#doctor-dashboard > div.row.g-4.mb-4").style.display = "none";
      renderDoctorPatientsTable();
    }
  } else if (state.activeRole === 'admin') {
    document.getElementById("admin-dashboard").classList.remove("d-none");
    if (viewId === 'admin-overview') {
      titleBreadcrumb.textContent = "Hospital Administrator Panel";
      document.querySelector("#admin-dashboard > div.row.g-4.mb-4:nth-of-type(2)").style.display = "flex";
      renderAdminDashboard();
      setTimeout(initializeAnalyticsChart, 100);
    } else if (viewId === 'admin-doctors') {
      titleBreadcrumb.textContent = "Onboard Clinical Staff";
      document.querySelector("#admin-dashboard > div.row.g-4.mb-4:nth-of-type(2)").style.display = "none";
      renderAdminDoctorsTable();
    }
  }

  // Handle collapsible sidebar retracting on mobile views
  const sidebar = document.getElementById("sidebar-nav");
  if (sidebar.classList.contains("active")) {
    sidebar.classList.remove("active");
  }
}

function toggleSidebarMenu() {
  document.getElementById("sidebar-nav").classList.toggle("active");
}

// ==========================================================================
// Patient Booking Engine Flow
// ==========================================================================

function renderBookingDoctors() {
  const grid = document.getElementById("booking-doctors-grid");
  if (!grid) return;
  grid.innerHTML = "";

  const filterText = document.getElementById("book-search-input") ? document.getElementById("book-search-input").value.toLowerCase() : "";
  const filterDept = document.getElementById("book-dept-select") ? document.getElementById("book-dept-select").value : "all";

  const matched = state.doctors.filter(doc => {
    const matchesDept = filterDept === 'all' || doc.specialty === filterDept;
    const matchesSearch = doc.name.toLowerCase().includes(filterText) || doc.specialty.toLowerCase().includes(filterText);
    return matchesDept && matchesSearch;
  });

  if (matched.length === 0) {
    grid.innerHTML = `<div class="col-12 text-center text-muted p-4"><p>No clinical specialists match your criteria.</p></div>`;
    return;
  }

  matched.forEach(doc => {
    const activeClass = state.selectedDoctorForBooking && state.selectedDoctorForBooking.id === doc.id ? 'border-primary shadow-sm bg-light-subtle' : '';
    const isSelected = state.selectedDoctorForBooking && state.selectedDoctorForBooking.id === doc.id;

    const card = document.createElement("div");
    card.className = `doctor-card ${activeClass}`;
    card.innerHTML = `
      <img src="${doc.avatar}" alt="${doc.name}" class="doctor-card-avatar">
      <h6 class="fw-bold mb-1">${doc.name}</h6>
      <p class="text-primary small mb-2 fw-semibold">${doc.specialty}</p>
      <div class="d-flex justify-content-center gap-3 mb-3 text-muted small">
        <span><i data-lucide="clock" class="size-14 align-middle me-1"></i>${doc.timings}</span>
      </div>
      <div class="d-flex justify-content-between align-items-center pt-2 border-top border-light">
        <span class="fw-bold text-gradient">$${doc.fee} / visit</span>
        <button class="btn btn-sm ${isSelected ? 'btn-primary' : 'btn-outline-primary'} rounded-pill px-3" onclick="selectDoctorForBooking('${doc.id}')">
          ${isSelected ? 'Selected' : 'Select'}
        </button>
      </div>
    `;
    grid.appendChild(card);
  });

  lucide.createIcons();
}

function filterDoctorsBySpecialty() {
  renderBookingDoctors();
}

function selectDoctorForBooking(doctorId) {
  const doc = state.doctors.find(d => d.id === doctorId);
  state.selectedDoctorForBooking = doc;

  // Visual outline indicators updates
  renderBookingDoctors();

  // Re-render scheduling calendars
  state.selectedBookingTime = null; // reset slot selection
  renderCalendarDays();
  renderTimeSlots();

  showToast(`Specialist ${doc.name} selected. Please choose appointment hour.`, "success");
}

function renderCalendarDays() {
  const gridContainer = document.querySelector(".calendar-days-grid");
  if (!gridContainer) return;

  // Clear previous date numbers buttons exclusively (preserve headers day-labels)
  const buttons = gridContainer.querySelectorAll(".calendar-day-btn");
  buttons.forEach(btn => btn.remove());

  // Render May 2026 dates (starts on a Friday = index 5)
  // Total days in May = 31
  const startDayOffset = 5;
  const totalDays = 31;

  // Place offset placeholder buttons for previous month
  for (let i = 26; i < 26 + startDayOffset; i++) {
    const btn = document.createElement("button");
    btn.className = "calendar-day-btn other-month";
    btn.textContent = i;
    btn.disabled = true;
    gridContainer.appendChild(btn);
  }

  // Generate calendar days
  for (let day = 1; day <= totalDays; day++) {
    const dateStr = `2026-05-${day.toString().padStart(2, '0')}`;
    const isSelected = state.selectedBookingDate === dateStr;
    const hasApts = state.appointments.some(apt => apt.date === dateStr && apt.status === 'confirmed');

    const btn = document.createElement("button");
    btn.className = `calendar-day-btn ${isSelected ? 'active' : ''} ${hasApts ? 'has-appointments' : ''}`;
    btn.textContent = day;
    btn.onclick = () => selectBookingDate(dateStr);
    gridContainer.appendChild(btn);
  }
}

function changeBookingMonth(dir) {
  // Simulator calendar boundaries limit inside May 2026
  showToast("Simulation limited strictly to scheduling clinical slots within May 2026.", "warning");
}

function selectBookingDate(dateString) {
  state.selectedBookingDate = dateString;
  renderCalendarDays();
  renderTimeSlots();
}

function renderTimeSlots() {
  const deck = document.getElementById("booking-slots-deck");
  if (!deck) return;
  deck.innerHTML = "";

  if (!state.selectedDoctorForBooking) {
    deck.innerHTML = `<div class="col-12 text-center text-muted small p-2">Select a physician first to view slots.</div>`;
    return;
  }

  if (!state.selectedBookingDate) {
    deck.innerHTML = `<div class="col-12 text-center text-muted small p-2">Select an agenda day on calendar.</div>`;
    return;
  }

  // Render slots, verify if already taken by confirmed appointments on that day/doctor
  availableSlots.forEach(slot => {
    const isBooked = state.appointments.some(apt =>
      apt.doctorId === state.selectedDoctorForBooking.id &&
      apt.date === state.selectedBookingDate &&
      apt.time === slot &&
      apt.status === 'confirmed'
    );

    const isSelected = state.selectedBookingTime === slot;
    const slotBtn = document.createElement("button");
    slotBtn.className = `time-slot-btn ${isBooked ? 'disabled' : ''} ${isSelected ? 'active' : ''}`;
    slotBtn.textContent = slot;
    slotBtn.disabled = isBooked;

    if (!isBooked) {
      slotBtn.onclick = () => {
        state.selectedBookingTime = slot;
        renderTimeSlots();
      };
    }

    deck.appendChild(slotBtn);
  });
}

function submitAppointmentBooking() {
  if (!state.selectedDoctorForBooking) {
    showToast("Please choose a clinical specialist card.", "warning");
    return;
  }
  if (!state.selectedBookingDate) {
    showToast("Please click a calendar day cell to schedule.", "warning");
    return;
  }
  if (!state.selectedBookingTime) {
    showToast("Please highlight a clinical hour slot button.", "warning");
    return;
  }

  const reason = document.getElementById("booking-reason-textarea").value.trim();

  // Create new appointment model
  const newApt = {
    id: `apt-${Date.now()}`,
    doctorId: state.selectedDoctorForBooking.id,
    doctorName: state.selectedDoctorForBooking.name,
    specialty: state.selectedDoctorForBooking.specialty,
    patientName: state.currentUser.name,
    date: state.selectedBookingDate,
    time: state.selectedBookingTime,
    reason: reason || "General consulting exam checkup",
    fee: state.selectedDoctorForBooking.fee,
    status: "pending"
  };

  // Prepend into store
  state.appointments.unshift(newApt);

  // Reset inputs structures
  document.getElementById("booking-reason-textarea").value = "";
  state.selectedBookingTime = null;

  // Re-render tables & controls views
  renderTimeSlots();
  renderCalendarDays();
  renderPatientHistoryTable();

  showToast("Your clinic appointment request has been submitted as PENDING!", "success");
}

function renderPatientHistoryTable() {
  const tbody = document.getElementById("patient-history-tbody");
  if (!tbody) return;
  tbody.innerHTML = "";

  const filterText = document.getElementById("patient-history-search") ? document.getElementById("patient-history-search").value.toLowerCase() : "";

  // Show patients history records matched by role name
  const filtered = state.appointments.filter(apt => {
    const isPatientName = apt.patientName.toLowerCase() === state.currentUser.name.toLowerCase();
    const matchesFilter = apt.status.toLowerCase().includes(filterText) ||
      apt.doctorName.toLowerCase().includes(filterText) ||
      apt.specialty.toLowerCase().includes(filterText);
    return isPatientName && matchesFilter;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-4">No health histories match.</td></tr>`;
    return;
  }

  filtered.forEach(apt => {
    let badgeClass = "badge-pending";
    if (apt.status === "confirmed") badgeClass = "badge-success";
    if (apt.status === "cancelled") badgeClass = "badge-danger";

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="fw-bold">${apt.doctorName}</td>
      <td><span class="badge bg-light text-secondary border border-light-subtle">${apt.specialty}</span></td>
      <td><i data-lucide="calendar" class="size-14 text-muted align-middle me-1"></i>${apt.date} at <span class="fw-medium">${apt.time}</span></td>
      <td class="fw-semibold">$${apt.fee}</td>
      <td><span class="badge-custom ${badgeClass}">${apt.status}</span></td>
    `;
    tbody.appendChild(tr);
  });

  lucide.createIcons();
}

function filterPatientHistoryTable() {
  renderPatientHistoryTable();
}

function simulatePrescriptionDownload() {
  showToast("Downloading Clinical PDF Prescription document...", "success");
  setTimeout(() => {
    const element = document.createElement("a");
    const file = new Blob([
      "CureBot Health Systems - Clinical Prescription Records\n\n" +
      "Patient: Shaily patel\n" +
      "Physician: Dr. Arjun Rajgor\n" +
      "Department: Cardiology Clinic\n" +
      "Therapies Scheduled: Cardiomyl 50mg - 1 capsule after breakfast daily\n" +
      "Remarks: Focus diet targets, low sodium. Keep cardiovascular monitor tabs."
    ], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = "CureBot_Prescription_OliviaCarter.txt";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  }, 1000);
}

// ==========================================================================
// Doctor Workflows
// ==========================================================================

function renderDoctorDashboard() {
  // Update today's list of doctor bookings agenda
  const agendaList = document.getElementById("doctor-agenda-list");
  if (agendaList) {
    agendaList.innerHTML = "";

    const myApts = state.appointments.filter(apt =>
      apt.doctorName.toLowerCase() === state.currentUser.name.toLowerCase() &&
      apt.status === "confirmed"
    );

    if (myApts.length === 0) {
      agendaList.innerHTML = `<div class="text-center text-muted small py-4">No approved consultations for today.</div>`;
    } else {
      myApts.forEach(apt => {
        const item = document.createElement("div");
        item.className = "d-flex align-items-center justify-content-between p-3 bg-light border border-light-subtle rounded-md";
        item.innerHTML = `
          <div>
            <h6 class="mb-1 fw-bold">${apt.patientName}</h6>
            <p class="text-muted small mb-0"><i data-lucide="message-square" class="size-12 me-1"></i>${apt.reason}</p>
          </div>
          <span class="badge bg-primary text-white rounded-pill px-3">${apt.time}</span>
        `;
        agendaList.appendChild(item);
      });
    }
  }

  // Update Pending clinical slots registrations
  const pendingTbody = document.getElementById("doctor-pending-tbody");
  if (pendingTbody) {
    pendingTbody.innerHTML = "";

    const pendings = state.appointments.filter(apt =>
      apt.doctorName.toLowerCase() === state.currentUser.name.toLowerCase() &&
      apt.status === "pending"
    );

    if (pendings.length === 0) {
      pendingTbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted py-4">All registrations processed.</td></tr>`;
    } else {
      pendings.forEach(apt => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td class="fw-bold">${apt.patientName}</td>
          <td><span class="badge bg-light text-secondary border border-light-subtle">${apt.date} at ${apt.time}</span></td>
          <td><small class="text-muted text-truncate d-inline-block" style="max-width: 180px;">${apt.reason}</small></td>
          <td class="text-center">
            <div class="d-flex justify-content-center gap-2">
              <button class="action-btn-circle action-btn-success" onclick="handleAppointmentAction('${apt.id}', 'confirm')" aria-label="Confirm Booking">
                <i data-lucide="check" class="size-16"></i>
              </button>
              <button class="action-btn-circle action-btn-danger" onclick="handleAppointmentAction('${apt.id}', 'cancel')" aria-label="Reject Booking">
                <i data-lucide="x" class="size-16"></i>
              </button>
            </div>
          </td>
        `;
        pendingTbody.appendChild(tr);
      });
    }
  }

  lucide.createIcons();
}

function handleAppointmentAction(aptId, action) {
  const apt = state.appointments.find(a => a.id === aptId);
  if (apt) {
    apt.status = action === 'confirm' ? 'confirmed' : 'cancelled';
    showToast(`Consultation record for ${apt.patientName} has been ${apt.status.toUpperCase()}`, "success");
    renderDoctorDashboard();
  }
}

function renderDoctorPatientsTable() {
  const tbody = document.getElementById("doctor-patients-tbody");
  if (!tbody) return;
  tbody.innerHTML = "";

  const filterText = document.getElementById("doctor-patient-search") ? document.getElementById("doctor-patient-search").value.toLowerCase() : "";

  const filtered = state.patients.filter(pat => pat.name.toLowerCase().includes(filterText) || pat.diagnosis.toLowerCase().includes(filterText));

  filtered.forEach(pat => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="fw-bold">${pat.name}</td>
      <td><span class="badge bg-light text-secondary border border-light-subtle">${pat.diagnosis}</span></td>
      <td>${pat.phone}</td>
      <td><i data-lucide="calendar" class="size-14 text-muted align-middle me-1"></i>${pat.lastVisit}</td>
      <td>
        <button class="btn btn-sm btn-outline-primary rounded-pill px-3" onclick="openPrescriptionModal('${pat.id}')">
          <i data-lucide="pill" class="size-14 align-text-top me-1"></i>Add Prescription
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  lucide.createIcons();
}

function filterDoctorPatientRegistry() {
  renderDoctorPatientsTable();
}

function openPrescriptionModal(patientId) {
  const pat = state.patients.find(p => p.id === patientId);
  if (!pat) return;

  document.getElementById("prescription-form-patient-id").value = pat.id;
  document.getElementById("prescription-patient-name").textContent = pat.name;
  document.getElementById("prescription-patient-desc").textContent = `Diagnosed Focus: ${pat.diagnosis}`;

  openModal("add-prescription-modal");
}

function handleNewPrescriptionSubmit(event) {
  event.preventDefault();

  const patId = document.getElementById("prescription-form-patient-id").value;
  const medicines = document.getElementById("prescription-medicines").value.trim();
  const remarks = document.getElementById("prescription-remarks").value.trim();

  const pat = state.patients.find(p => p.id === patId);

  if (pat) {
    const newPresc = {
      id: `prc-${Date.now()}`,
      patientId: patId,
      patientName: pat.name,
      doctorName: state.currentUser.name,
      medicines: medicines,
      remarks: remarks,
      date: new Date().toISOString().split('T')[0]
    };

    state.prescriptions.push(newPresc);

    // Alert feedback
    showToast(`Prescription committed successfully for ${pat.name}!`, "success");

    // Clear forms inputs
    document.getElementById("prescription-medicines").value = "";
    document.getElementById("prescription-remarks").value = "";

    closeModal("add-prescription-modal");
  }
}

// ==========================================================================
// Admin Registry workflows
// ==========================================================================

function renderAdminDashboard() {
  // Compute analytics widgets statistics counters
  document.getElementById("admin-total-patients").textContent = state.patients.length + 1240;
  document.getElementById("admin-total-doctors").textContent = state.doctors.length;
  document.getElementById("admin-total-appointments").textContent = state.appointments.length + 3880;
}

function renderAdminDoctorsTable() {
  const tbody = document.getElementById("admin-doctors-tbody");
  if (!tbody) return;
  tbody.innerHTML = "";

  state.doctors.forEach(doc => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>
        <div class="d-flex align-items-center gap-3">
          <img src="${doc.avatar}" alt="${doc.name}" class="rounded-circle" style="width: 38px; height: 38px; object-fit: cover;">
          <span class="fw-bold">${doc.name}</span>
        </div>
      </td>
      <td><span class="badge bg-light text-secondary border border-light-subtle">${doc.specialty}</span></td>
      <td><i data-lucide="clock" class="size-14 text-muted align-middle me-1"></i>${doc.timings}</td>
      <td class="fw-semibold">$${doc.fee}</td>
      <td>
        <button class="btn btn-sm btn-outline-danger border-0" onclick="decommissionDoctor('${doc.id}')" aria-label="Delete Doctor profile">
          <i data-lucide="trash-2" class="size-16"></i>
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  lucide.createIcons();
}

function decommissionDoctor(doctorId) {
  const idx = state.doctors.findIndex(d => d.id === doctorId);
  if (idx !== -1) {
    const docName = state.doctors[idx].name;
    state.doctors.splice(idx, 1);
    showToast(`${docName} has been decommissioned from hospital registries.`, "danger");
    renderAdminDoctorsTable();
    renderAdminDashboard();
  }
}

function handleNewDoctorSubmit(event) {
  event.preventDefault();

  const name = document.getElementById("doc-form-name").value.trim();
  const specialty = document.getElementById("doc-form-specialty").value;
  const timings = document.getElementById("doc-form-timings").value.trim();
  const fee = parseInt(document.getElementById("doc-form-fee").value);

  const newDoc = {
    id: `doc-${Date.now()}`,
    name: name,
    specialty: specialty,
    timings: timings,
    fee: fee,
    avatar: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=150" // generic clinical stock avatar placeholder
  };

  state.doctors.push(newDoc);

  // Clear inputs
  document.getElementById("doc-form-name").value = "";
  document.getElementById("doc-form-specialty").value = "";
  document.getElementById("doc-form-timings").value = "";
  document.getElementById("doc-form-fee").value = "";

  closeModal("add-doctor-modal");

  // Refresh layout components
  renderAdminDoctorsTable();
  renderAdminDashboard();

  showToast(`Specialist ${name} successfully active on systems!`, "success");
}

// ==========================================================================
// Chart.js Analytical Visual Dashboard configurations
// ==========================================================================

function initializeAnalyticsChart() {
  const ctx = document.getElementById("admin-analytics-chart");
  if (!ctx) return;

  // Clear previous chart wrapper references to permit swap resize overrides
  if (state.chartInstance) {
    state.chartInstance.destroy();
  }

  const isDarkMode = document.documentElement.getAttribute("data-theme") === "dark";
  const gridColor = isDarkMode ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.06)";
  const textColor = isDarkMode ? "hsl(215, 20%, 75%)" : "hsl(215, 25%, 45%)";

  // Create clean gradient fillers backgrounds
  const gradientFill = ctx.getContext('2d').createLinearGradient(0, 0, 0, 300);
  gradientFill.addColorStop(0, 'rgba(13, 110, 253, 0.25)');
  gradientFill.addColorStop(1, 'rgba(13, 110, 253, 0.00)');

  // Default Dataset: Revenue
  const data = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    datasets: [{
      label: "Gross Revenues ($k)",
      data: [12.4, 15.8, 14.2, 19.5, 24.8, 28.2],
      borderColor: "hsl(215, 90%, 52%)",
      borderWidth: 3,
      backgroundColor: gradientFill,
      fill: true,
      tension: 0.4,
      pointBackgroundColor: "hsl(215, 90%, 52%)",
      pointHoverRadius: 7
    }]
  };

  state.chartInstance = new Chart(ctx, {
    type: 'line',
    data: data,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          grid: { color: gridColor },
          ticks: { color: textColor, font: { family: "'Plus Jakarta Sans', sans-serif" } }
        },
        x: {
          grid: { display: false },
          ticks: { color: textColor, font: { family: "'Plus Jakarta Sans', sans-serif" } }
        }
      }
    }
  });
}

function switchChartDataset(datasetType) {
  if (!state.chartInstance) return;

  const buttons = document.querySelectorAll(".btn-group button");
  buttons.forEach(btn => btn.classList.remove("active"));

  const isDarkMode = document.documentElement.getAttribute("data-theme") === "dark";
  const gridColor = isDarkMode ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.06)";

  // Find click triggers targets to set active outlines
  const targetBtn = Array.from(buttons).find(btn => btn.getAttribute("onclick").includes(datasetType));
  if (targetBtn) targetBtn.classList.add("active");

  const ctx = document.getElementById("admin-analytics-chart");
  const gradientFill = ctx.getContext('2d').createLinearGradient(0, 0, 0, 300);
  gradientFill.addColorStop(0, 'rgba(25, 135, 84, 0.25)');
  gradientFill.addColorStop(1, 'rgba(25, 135, 84, 0.00)');

  if (datasetType === 'revenue') {
    initializeAnalyticsChart();
  } else {
    // Switch to consultations fill analytics
    state.chartInstance.destroy();

    state.chartInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
        datasets: [
          {
            label: "Consultations Completed",
            data: [42, 58, 62, 49, 70, 30],
            backgroundColor: "hsl(215, 90%, 52%)",
            borderRadius: 6
          },
          {
            label: "Cancellations Logs",
            data: [4, 6, 8, 3, 5, 2],
            backgroundColor: "hsl(355, 78%, 56%)",
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: { grid: { color: gridColor } },
          x: { grid: { display: false } }
        }
      }
    });
  }
}

// ==========================================================================
// Theme Toggler
// ==========================================================================

function toggleDarkMode() {
  const root = document.documentElement;
  const currentTheme = root.getAttribute("data-theme");
  const newTheme = currentTheme === "dark" ? "light" : "dark";

  root.setAttribute("data-theme", newTheme);
  localStorage.setItem("theme", newTheme);

  const themeIcon = document.getElementById("theme-switch-icon");
  if (themeIcon) {
    themeIcon.setAttribute("data-lucide", newTheme === "dark" ? "sun" : "moon");
    lucide.createIcons();
  }

  // Redraw chart to update axis text color elements
  if (state.currentView === 'admin-overview') {
    initializeAnalyticsChart();
  }

  showToast(`Switched to ${newTheme.toUpperCase()} mode successfully.`, "success");
}

// ==========================================================================
// Toast Alerts Builders & Modals handlers
// ==========================================================================

function showToast(message, type = "success") {
  const container = document.getElementById("toasts");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `custom-toast ${type}`;

  let iconName = "check-circle";
  if (type === "warning") iconName = "alert-triangle";
  if (type === "danger") iconName = "x-circle";

  toast.innerHTML = `
    <i data-lucide="${iconName}"></i>
    <span class="small fw-semibold">${message}</span>
  `;

  container.appendChild(toast);
  lucide.createIcons();

  // Self destroy toast in 4.5 seconds
  setTimeout(() => {
    toast.style.animation = "slideIn 0.35s reverse cubic-bezier(0.34, 1.56, 0.64, 1) forwards";
    toast.addEventListener("animationend", () => toast.remove());
  }, 4200);
}

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.add("active");
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove("active");
}

function closeModalOnOverlayClick(event, modalId) {
  if (event.target === event.currentTarget) {
    closeModal(modalId);
  }
}

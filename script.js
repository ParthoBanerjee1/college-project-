// ERP Dashboard Functionality

document.addEventListener('DOMContentLoaded', () => {
    checkLoginStatus();
    initERP();
});

function checkLoginStatus() {
    const loggedInUser = localStorage.getItem('loggedInUser');
    if (!loggedInUser) {
        // Redirect to welcome page if not logged in
        window.location.href = 'welcome.html';
        return;
    }

    // Load user data
    let userName = 'Student';
    let userDisplayName = 'Student User';
    
    // Load from localStorage
    const userData = localStorage.getItem(`user_${loggedInUser}`);
    if (userData) {
        const user = JSON.parse(userData);
        userName = user.name;
        userDisplayName = user.name;
    }

    // Update sidebar user info
    const sidebarName = document.querySelector('.sidebar-user .name');
    const sidebarId = document.querySelector('.sidebar-user .id');
    if (sidebarName) sidebarName.textContent = userDisplayName;
    if (sidebarId) sidebarId.textContent = `ID: ${loggedInUser}`;

    // Update header user display
    const headerUser = document.querySelector('.header-right .user-dropdown span');
    if (headerUser) headerUser.textContent = userName;

    // Update avatar
    const avatar = document.querySelector('.sidebar-user img');
    if (avatar) {
        const initials = userName.split(' ').slice(0, 2).map(n => n[0]).join('');
        avatar.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(userDisplayName)}&background=3b82f6&color=fff`;
    }
}

function initERP() {
    updateSystemTime();
    setInterval(updateSystemTime, 1000);

    setupSidebar();
    setupSidebarNav();
    setupTabs();
    setupWidgets();
    setupRightPanel();
    
    // Load real data
    loadDashboardData();
}

/* 1. System Time & Date */
function updateSystemTime() {
    const now = new Date();

    // Date: DD-MMM (e.g., 06-FEB)
    const day = String(now.getDate()).padStart(2, '0');
    const month = now.toLocaleString('en-US', { month: 'short' }).toUpperCase();
    const dateStr = `${day}-${month}`;

    // Time: HH:MM (e.g., 23:14)
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const timeStr = `${hours}:${minutes}`;

    const dateEl = document.querySelector('.system-time .date');
    const timeEl = document.querySelector('.system-time .time');

    if (dateEl) dateEl.textContent = dateStr;
    if (timeEl) timeEl.textContent = timeStr;

    // Also update widget times if they exist
    const widgetDates = document.querySelectorAll('.widget-body div[style*="text-align: right"]');
    widgetDates.forEach(el => {
        // Just keeping the date static or updating it format: 06/02/2026 01:06:AM
        // leaving static for now or updating if requested.
    });
}

/* 2. Sidebar Toggle */
function setupSidebar() {
    const menuToggle = document.querySelector('.menu-toggle');
    const floatToggle = document.querySelector('.floating-sidebar-toggle');
    const sidebar = document.querySelector('.erp-sidebar');
    const overlay = document.querySelector('.sidebar-overlay');
    const closeSidebar = document.querySelector('.close-sidebar');

    function toggleSidebar() {
        if (sidebar) {
            sidebar.classList.toggle('active');
            if (overlay) overlay.classList.toggle('active');
        }
    }

    if (menuToggle) menuToggle.addEventListener('click', toggleSidebar);
    if (floatToggle) floatToggle.addEventListener('click', toggleSidebar);
    if (overlay) overlay.addEventListener('click', toggleSidebar);
    if (closeSidebar) closeSidebar.addEventListener('click', toggleSidebar);
}

/* 2.5 Sidebar Navigation */
function setupSidebarNav() {
    const sidebarLinks = document.querySelectorAll('.sidebar-link[data-page]');
    
    sidebarLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active from all links
            sidebarLinks.forEach(l => l.classList.remove('active'));
            // Add active to clicked
            link.classList.add('active');
            
            const page = link.dataset.page;
            // console.log(`Navigating to: ${page}`);
            
            // Future: Load page content via AJAX or switch views
            // For now, just log and close sidebar
            const sidebar = document.querySelector('.erp-sidebar');
            const overlay = document.querySelector('.sidebar-overlay');
            if (sidebar) sidebar.classList.remove('active');
            if (overlay) overlay.classList.remove('active');
            
            // Simulate page load
            showPageContent(page);
        });
    });
}

function showPageContent(page) {
    // Placeholder for page content switching
    const mainContent = document.querySelector('.erp-dashboard');
    if (mainContent) {
        mainContent.innerHTML += `<div style="grid-column: 1 / -1; padding: 2rem; text-align: center; color: #64748b;">${page.toUpperCase()} Page - Under Development</div>`;
        setTimeout(() => {
            mainContent.querySelector('div:last-child').remove();
        }, 2000);
    }
}

/* 3. Navigation Tabs */
function setupTabs() {
    const tabs = document.querySelectorAll('.tab-btn');

    tabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            // Remove active from all
            tabs.forEach(t => t.classList.remove('active'));
            // Add active to clicked
            e.target.classList.add('active');

            // Here you would normally switch views. 
            // Since we only have the Dashboard view designed, we can just alert or show a placeholder.
            const btnText = e.target.textContent.trim();
            if (btnText !== 'Dashboard') {
                // Optional: Show "Coming Soon" or similar
                // alert(`${btnText} view is under development.`);
            }
        });
    });
}

/* 4. Right Panel Interactions */
function setupRightPanel() {
    // Stat refresh buttons
    const refreshBtns = document.querySelectorAll('.right-panel-header i, .stat-card i');
    refreshBtns.forEach(btn => {
        btn.addEventListener('click', () => {
        // console.log('Refreshing stats...');
            // Simulate data refresh
        });
    });

    // Notification clicks
    const notifItems = document.querySelectorAll('.notification-item');
    notifItems.forEach(item => {
        item.addEventListener('click', () => {
            // console.log('Notification clicked');
            // Mark as read, navigate, etc.
        });
    });

    // Calendar clicks
    const calendarDays = document.querySelectorAll('.calendar-day');
    calendarDays.forEach(day => {
        day.addEventListener('click', () => {
            // console.log('Calendar day clicked:', day.querySelector('.day-name').textContent);
        });
    });

    // Quick links
    const quickLinks = document.querySelectorAll('.quick-link');
    quickLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            console.log('Quick link:', link.textContent.trim());
        });
    });
}

/* 5. Widget Interactions */
function setupWidgets() {
    // Timetable Navigation
    const timetableNav = document.querySelector('.timetable-nav');
    if (timetableNav) {
        const prevBtn = timetableNav.querySelector('.ph-arrow-circle-left');
        const nextBtn = timetableNav.querySelector('.ph-arrow-circle-right');
        const dateSpan = timetableNav.querySelector('span');
        
        if (prevBtn) prevBtn.style.cursor = 'pointer';
        if (nextBtn) nextBtn.style.cursor = 'pointer';
    }

    // Updates bell
    const bellBtn = document.querySelector('.widget-updates button');
    if (bellBtn) {
        bellBtn.addEventListener('click', () => alert('No new notifications'));
    }

    // CAS Banner Close
    const closeBanner = document.querySelector('.cas-banner .ph-x');
    if (closeBanner) {
        closeBanner.closest('.cas-right').addEventListener('click', () => {
            const banner = document.querySelector('.cas-banner');
            if (banner) banner.style.display = 'none';
        });
    }

    // Logout
    const logoutLink = document.querySelector('.sidebar-footer .logout');
    if (logoutLink) {
        logoutLink.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('loggedInUser');
            localStorage.removeItem('userData');
            window.location.href = 'welcome.html';
        });
    }
}

/* 6. API Data Integration */
async function loadDashboardData() {
    const loggedInUser = localStorage.getItem('loggedInUser');
    if (!loggedInUser) return;

    try {
        showLoading(true);

        // Parallel API calls
        const [timetableRes, resultsRes, attendanceRes, noticesRes] = await Promise.all([
            fetch(`/api/timetable/4/A`),
            fetch(`/api/results/${loggedInUser}`),
            fetch(`/api/attendance-summary/${loggedInUser}`),
            fetch('/api/notices')
        ]);

        const timetable = await timetableRes.json();
        const results = await resultsRes.json();
        const attendanceSummary = await attendanceRes.json();
        const notices = await noticesRes.json();

        populateTimetable(timetable);
        populateResults(results);
        populateAttendanceStats(attendanceSummary);
        populateNotifications(notices);
        updateRightPanelStats(attendanceSummary);

    } catch (error) {
        console.error('Dashboard data load failed:', error);
        showMessage('Failed to load dashboard data. Using demo data.', 'warning');
    } finally {
        showLoading(false);
    }
}

function showLoading(show) {
    const loader = document.getElementById('global-loader') || 
                   document.querySelector('.erp-dashboard::before');
    if (show) {
        document.body.style.opacity = '0.7';
        document.body.style.pointerEvents = 'none';
    } else {
        document.body.style.opacity = '1';
        document.body.style.pointerEvents = 'auto';
    }
}

function showMessage(msg, type = 'info') {
    // Simple toast notification
    const toast = document.createElement('div');
    toast.textContent = msg;
    toast.style.cssText = `
        position: fixed; top: 20px; right: 20px; padding: 1rem 1.5rem; 
        background: ${type === 'error' ? '#fee' : type === 'success' ? '#efe' : '#eff'};
        border: 1px solid ${type === 'error' ? '#fcc' : type === 'success' ? '#cfc' : '#ccf'};
        border-radius: 8px; color: #333; z-index: 10000; transform: translateX(400px);
        transition: transform 0.3s ease;
    `;
    document.body.appendChild(toast);
    
    requestAnimationFrame(() => toast.style.transform = 'translateX(0)');
    
    setTimeout(() => {
        toast.style.transform = 'translateX(400px)';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

function populateTimetable(timetableData) {
    const classList = document.querySelector('.timetable-list');
    if (!classList || !timetableData || Object.keys(timetableData).length === 0) return;

    classList.innerHTML = '';
    
    // Flatten grouped data
    Object.values(timetableData).flat().slice(0, 3).forEach(classInfo => {
        const classItem = document.createElement('div');
        classItem.className = 'class-item';
        classItem.innerHTML = `
            <div class="class-time">${classInfo.time_slot.split('-')[0]}<br><small>${classInfo.time_slot.split('-')[1]}</small></div>
            <div class="class-info">
                <div class="class-name">${classInfo.subject}</div>
                <div class="class-meta">${classInfo.instructor} [${classInfo.room}]</div>
            </div>
        `;
        classList.appendChild(classItem);
    });

    // Update date
    const dateSpan = document.querySelector('.timetable-nav span');
    if (dateSpan) dateSpan.innerHTML = `Today <small style="color:#64748b; margin-left:8px;">${new Date().toLocaleDateString('en-GB')}</small>`;
}

function populateResults(resultsData) {
    const tableBody = document.querySelector('.attendance-table');
    if (!tableBody || !resultsData || resultsData.length === 0) return;

    tableBody.innerHTML = '';
    
    resultsData.slice(0, 3).forEach(result => {
        const row = tableBody.insertRow();
        row.innerHTML = `
            <td style="color:#64748b;">${result.subject.slice(0,6)}...</td>
            <td class="att-subject">${result.subject}</td>
            <td class="att-type">${result.exam_type === 'Internal Test' ? 'TH' : 'PR'}</td>
            <td class="att-val" style="color:${result.grade === 'A' ? '#22c55e' : '#f59e0b'}">${result.grade}</td>
        `;
    });
}

function populateAttendanceStats(summaryData) {
    if (!summaryData || summaryData.length === 0) return;

    // Calculate overall attendance %
    const totalClasses = summaryData.reduce((sum, sub) => sum + sub.total, 0);
    const presentClasses = summaryData.reduce((sum, sub) => sum + sub.present, 0);
    const attendancePercent = totalClasses > 0 ? Math.round((presentClasses / totalClasses) * 100) : 0;

    const attStat = document.querySelector('.attendance-stat .stat-value');
    if (attStat) attStat.textContent = `${attendancePercent}%`;
}

function populateNotifications(noticesData) {
    const notifList = document.querySelector('.notification-list');
    if (!notifList || !noticesData || noticesData.length === 0) return;

    notifList.innerHTML = '';
    
    noticesData.slice(0, 3).forEach(notice => {
        const notifItem = document.createElement('div');
        notifItem.className = 'notification-item';
        notifItem.innerHTML = `
            <i class="ph ph-bell-ringing"></i>
            <div class="notif-content">
                <div class="notif-title">${notice.title}</div>
                <div class="notif-time">${notice.created_at ? new Date(notice.created_at).toLocaleDateString() : 'Recent'}</div>
            </div>
        `;
        notifList.appendChild(notifItem);
    });

    // Update badge
    const badge = document.querySelector('.notifications .badge');
    if (badge) badge.textContent = noticesData.length > 99 ? '99+' : noticesData.length;
}

function updateRightPanelStats(summaryData) {
    // CGPA mock calculation from results (future integration)
    const cgpaStat = document.querySelector('.cgpa-stat .stat-value');
    if (cgpaStat && summaryData.length > 0) {
        // Mock CGPA based on attendance quality
        const avgAttendance = summaryData.reduce((sum, sub) => sum + (sub.present / sub.total), 0) / summaryData.length;
        const mockCGPA = 8.0 + (avgAttendance * 1.0);
        cgpaStat.innerHTML = mockCGPA.toFixed(1) + ' <span class="stat-sub">/10</span>';
    }
}

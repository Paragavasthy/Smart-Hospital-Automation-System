// Shared UI helpers: navigation header, toasts, and n8n webhook logging

function showToast(message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'fixed top-20 right-4 z-50 space-y-2 max-w-sm w-full pointer-events-none';
        document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    const bg = type === 'success' ? 'bg-medgreen-600' : type === 'error' ? 'bg-rose-600' : 'bg-medblue-600';
    toast.className = `pointer-events-auto ${bg} text-white px-4 py-3 rounded-xl shadow-lg text-sm font-medium flex items-center gap-2 transition-all duration-300`;
    toast.innerHTML = `<i data-lucide="${type === 'error' ? 'alert-circle' : 'check-circle'}" class="w-4 h-4 shrink-0"></i><span>${message}</span>`;
    container.appendChild(toast);
    if (window.lucide) lucide.createIcons();
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

function addN8nLog(method, path, msg) {
    const now = new Date();
    const time = now.toTimeString().split(' ')[0];
    state.n8nLogs.unshift({ time, method, path, msg });
    saveState();
    if (typeof renderDashboard === 'function') {
        renderDashboard();
    }
}

function renderSharedHeader(activePage) {
    const host = document.getElementById('shared-header');
    if (!host) return;

    const links = [
        { id: 'auth', label: 'Login Portal', icon: 'log-in', href: '../auth/index.html', iconClass: '' },
        { id: 'appointments', label: 'Patient App & Booking', icon: 'calendar-check', href: '../patient-portal/index.html', iconClass: '' },
        { id: 'emergency', label: 'Emergency & Ambulance', icon: 'ambulance', href: '../emergency-ambulance/index.html', iconClass: 'text-rose-500' },
        { id: 'maps', label: 'Maps & Locator', icon: 'map-pin', href: '../maps-locator/index.html', iconClass: '' },
        { id: 'dashboard', label: 'n8n & Reception', icon: 'workflow', href: '../n8n-reception-dashboard/index.html', iconClass: 'text-medblue-600' },
        { id: 'feedback', label: 'Follow-up & Feedback', icon: 'message-square-heart', href: '../followup-feedback/index.html', iconClass: '' }
    ];

    const desktopLinks = links.map(l => {
        const activeClass = l.id === activePage
            ? 'bg-medgreen-50 text-medgreen-700 font-semibold'
            : 'text-slate-600 hover:bg-slate-100';
        return `<a href="${l.href}" class="px-3 py-2 rounded-lg text-sm font-medium transition flex items-center gap-1.5 ${activeClass}">
            <i data-lucide="${l.icon}" class="w-4 h-4 ${l.iconClass}"></i> ${l.label}
        </a>`;
    }).join('');

    const mobileLinks = links.map(l => {
        const activeClass = l.id === activePage ? 'bg-medgreen-50 text-medgreen-700 font-semibold' : 'text-slate-700 hover:bg-slate-100';
        return `<a href="${l.href}" class="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2 ${activeClass}">
            <i data-lucide="${l.icon}" class="w-4 h-4 ${l.iconClass}"></i> ${l.label}
        </a>`;
    }).join('');

    host.innerHTML = `
    <header class="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex items-center justify-between h-16">
                <a href="../hospital_automation_system.html" class="flex items-center gap-2.5">
                    <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-medgreen-500 to-medblue-500 flex items-center justify-center text-white shadow-sm">
                        <i data-lucide="activity" class="w-6 h-6"></i>
                    </div>
                    <div>
                        <div class="font-bold text-lg leading-tight text-slate-900">MedFlow <span class="text-medgreen-600">AI</span></div>
                        <div class="text-[11px] font-medium text-slate-500 leading-none">Hospital Automation System</div>
                    </div>
                </a>
                <nav class="hidden lg:flex items-center gap-1">${desktopLinks}</nav>
                <div class="flex items-center gap-3">
                    <div class="hidden sm:flex items-center gap-1.5 bg-medgreen-50 text-medgreen-700 border border-medgreen-200 px-3 py-1 rounded-full text-xs font-semibold">
                        <span class="w-2 h-2 rounded-full bg-medgreen-500 animate-pulse"></span> n8n Live
                    </div>
                    <button onclick="document.getElementById('mobile-menu').classList.toggle('hidden')" class="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100">
                        <i data-lucide="menu" class="w-6 h-6"></i>
                    </button>
                </div>
            </div>
        </div>
        <div id="mobile-menu" class="hidden lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1 shadow-lg">
            ${mobileLinks}
        </div>
    </header>`;
    if (window.lucide) lucide.createIcons();
}

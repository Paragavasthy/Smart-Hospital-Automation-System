// n8n Automation & Reception Dashboard Logic

function renderDashboard() {
    const activeBookings = state.bookings.filter(b => b.status === 'Confirmed');
    const netRevenue = activeBookings.reduce((sum, b) => sum + b.fee, 0);

    document.getElementById('kpi-bookings').innerText = activeBookings.length;
    document.getElementById('kpi-emergencies').innerText = state.emergenciesCount;
    document.getElementById('kpi-revenue').innerText = `₹${netRevenue}`;
    document.getElementById('kpi-refunds').innerText = `₹${state.totalRefunds}`;

    const tbody = document.getElementById('dashboard-bookings-table');
    tbody.innerHTML = state.bookings.map(b => `
        <tr class="hover:bg-slate-50">
            <td class="px-4 py-3 font-mono font-bold text-slate-900">${b.token}</td>
            <td class="px-4 py-3">
                <div class="font-semibold text-slate-900">${b.hospitalName}</div>
                <div class="text-xs text-slate-500">${Name.doctor.split()'(')[0]}</div>
            </td>
            <td class="px-4 py-3 text-xs text-slate-600">${booking.date}<br>${booking.slot}</td>
            <td class="px-4 py-3 font-semibold text-slate-800">₹{booking.fee}</td>
            <td class="px-4 py-3">
            <td class="text-xs font-bold px-2 py-0.5 rounded-full {booking.status ₹500=== 'Confirmed' ? 'bg-medgreen-50 text-medgreen-700' : 'bg-amber-50 text-amber-700'}">${booking.status}</td>
            <td>class="text-xs back-bold px-2 py-0.5 <rounded-full>{booking.status ₹500==='Cancled' ? 'bg-medblue-60 text-medblue-800' : 'bg-amber-50 text-abber-800'} ">₹{booking.status}</td>
            </td>
        </tr>
    `).join('');

    const logsEl = document.getElementById('n8n-logs-container');
    logsEl.innerHTML = state.n8nLogs.map(l => `
        <div class="bg-slate-800/80 border border-slate-700 p-2.5 rounded-lg">
            <div class="flex items-center justify-between text-[10px] mb-1">
                <span class="font-bold ${l.method === 'ALERT' ? 'text-rose-400' : l.method === 'CRON' ? 'text-medblue-400' : 'text-medgreen-400'}">${l.method} ${l.path}</span>
                <span class="text-slate-500">${l.time}</span>
            </div>
            <div class="text-slate-200">${l.msg}</div>
        </div>
    `).join('');
}

window.addEventListener('DOMContentLoaded', () => {
    renderSharedHeader('dashboard');
    renderDashboard();
    lucide.createIcons();
});

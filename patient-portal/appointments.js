// Patient App & Appointment Booking Logic

function switchApptSubTab(tab) {
    const bookPanel = document.getElementById('appt-book-panel');
    const myPanel = document.getElementById('appt-mybookings-panel');
    const btnBook = document.getElementById('subtab-book');
    const btnMy = document.getElementById('subtab-mybookings');

    if (tab === 'book') {
        bookPanel.classList.remove('hidden');
        myPanel.classList.add('hidden');
        btnBook.className = 'px-4 py-2 rounded-lg text-sm font-semibold bg-medgreen-600 text-white transition';
        btnMy.className = 'px-4 py-2 rounded-lg text-sm font-semibold text-slate-600 hover:bg-slate-100 transition flex items-center gap-1.5';
    } else {
        bookPanel.classList.add('hidden');
        myPanel.classList.remove('hidden');
        btnMy.className = 'px-4 py-2 rounded-lg text-sm font-semibold bg-medgreen-600 text-white transition flex items-center gap-1.5';
        btnBook.className = 'px-4 py-2 rounded-lg text-sm font-semibold text-slate-600 hover:bg-slate-100 transition';
        renderMyBookings();
    }
}

function filterHospitals(type) {
    state.hospitalFilter = type;
    saveState();
    document.querySelectorAll('.hfilter-btn').forEach(btn => {
        if (btn.dataset.hfilter === type) {
            btn.className = 'hfilter-btn px-4 py-1.5 rounded-full text-sm font-semibold bg-slate-900 text-white transition';
        } else {
            btn.className = 'hfilter-btn px-4 py-1.5 rounded-full text-sm font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 transition';
        }
    });
    renderHospitalList();
}

function renderHospitalList() {
    const container = document.getElementById('hospital-list');
    const filtered = state.hospitalFilter === 'All'
        ? state.hospitals
        : state.hospitals.filter(h => h.type === state.hospitalFilter);

    container.innerHTML = filtered.map(h => {
        const isSelected = h.id === state.selectedHospitalId;
        const badgeClass = h.type === 'Government'
            ? 'bg-medblue-50 text-medblue-700 border-medblue-200'
            : 'bg-purple-50 text-purple-700 border-purple-200';
        const cardClass = isSelected
            ? 'border-medgreen-500 ring-2 ring-medgreen-100'
            : 'border-slate-200 hover:border-slate-300';
        const statusClass = isSelected ? 'text-medgreen-600' : 'text-slate-400';
        const statusText = isSelected ? 'Selected ✓' : 'Select';
        return `
        <div onclick="selectHospital(${h.id})" class="cursor-pointer bg-white rounded-2xl border-2 ${cardClass} p-5 shadow-sm transition">
            <div class="flex items-start justify-between gap-2 mb-2">
                <span class="text-xs font-bold px-2.5 py-0.5 rounded-full border ${badgeClass}">${h.type}</span>
                <span class="text-xs font-semibold text-amber-600 flex items-center gap-1">★ ${h.rating}</span>
            </div>
            <h4 class="font-bold text-slate-900 text-base">${h.name}</h4>
            <p class="text-xs text-slate-500 flex items-center gap-1 mt-1"><i data-lucide="map-pin" class="w-3.5 h-3.5"></i> ${h.area}</p>
            <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <div class="text-xs text-slate-500">Fee: <span class="font-bold text-slate-900 text-sm">₹${h.fee}</span></div>
                <span class="text-xs font-semibold ${statusClass}">${statusText}</span>
            </div>
        </div>`;
    }).join('');
    lucide.createIcons();
}

function selectHospital(id) {
    state.selectedHospitalId = id;
    const hosp = state.hospitals.find(h => h.id === id);
    document.getElementById('selected-hospital-display').innerText = `${hosp.name} (${hosp.type})`;
    document.getElementById('booking-fee-display').innerText = `₹${hosp.fee}`;

    const docSelect = document.getElementById('doctor-select');
    docSelect.innerHTML = hosp.doctors.map(d => `<option value="${d}">${d}</option>`).join('');

    const firstOpen = hosp.slots.find(s => !s.booked);
    state.selectedSlot = firstOpen ? firstOpen.time : null;
    saveState();

    renderHospitalList();
    renderSlots();
}

function renderSlots() {
    const hosp = state.hospitals.find(h => h.id === state.selectedHospitalId);
    const container = document.getElementById('slots-container');
    container.innerHTML = hosp.slots.map(s => {
        if (s.booked) {
            return `<button disabled class="py-2 rounded-lg text-xs font-semibold bg-slate-100 text-slate-400 border border-slate-200 line-through cursor-not-allowed">${s.time}</button>`;
        }
        const isActive = state.selectedSlot === s.time;
        return `<button onclick="selectSlot('${s.time}')" class="py-2 rounded-lg text-xs font-semibold border transition ${isActive ? 'bg-medgreen-600 text-white border-medgreen-600 shadow-sm' : 'bg-white text-slate-700 border-slate-300 hover:border-medgreen-500'}">${s.time}</button>`;
    }).join('');
}

function selectSlot(time) {
    state.selectedSlot = time;
    saveState();
    renderSlots();
}

function isRazorpayConfigured() {
    const keyId = window.MEDFLOW_CONFIG && window.MEDFLOW_CONFIG.razorpay && window.MEDFLOW_CONFIG.razorpay.keyId;
    return Boolean(keyId && keyId !== 'rzp_test_YOUR_KEY_ID_HERE' && /^rzp_(test|live)_/.test(keyId));
}

function openPaymentModal() {
    if (!state.selectedSlot) {
        showToast('Please select an available time slot first.', 'error');
        return;
    }
    const hosp = state.hospitals.find(h => h.id === state.selectedHospitalId);
    const doc = document.getElementById('doctor-select').value;
    document.getElementById('pay-modal-hospital').innerText = hosp.name;
    document.getElementById('pay-modal-summary').innerText = `${doc.split('(')[0].trim()} • ${state.selectedSlot}`;
    document.getElementById('pay-modal-amount').innerText = `₹${hosp.fee}`;

    const banner = document.getElementById('rzp-mode-banner');
    if (banner) {
        if (isRazorpayConfigured()) {
            const isLive = window.MEDFLOW_CONFIG.razorpay.keyId.startsWith('rzp_live_');
            banner.className = 'text-xs px-3 py-2 rounded-lg border bg-medgreen-50 border-medgreen-200 text-medgreen-800';
            banner.innerHTML = `Razorpay <b>${isLive ? 'Live' : 'Test'} Mode</b> connected. Secure Checkout will open on pay.`;
        } else {
            banner.className = 'text-xs px-3 py-2 rounded-lg border bg-amber-50 border-amber-200 text-amber-800';
            banner.innerHTML = 'Set your Razorpay <code>keyId</code> in <code>assets/js/config.js</code> to launch live Checkout. Using demo mode until configured.';
        }
    }

    document.getElementById('payment-modal').classList.remove('hidden');
}

function closePaymentModal() {
    document.getElementById('payment-modal').classList.add('hidden');
}

function finalizeBooking(hosp, doc, date, method, paymentId = null) {
    const token = `#A-${state.tokenCounter++}`;

    const slotObj = hosp.slots.find(s => s.time === state.selectedSlot);
    if (slotObj) slotObj.booked = true;

    state.bookings.unshift({
        token, hospitalId: hosp.id, hospitalName: hosp.name, hospitalType: hosp.type,
        doctor: doc, date, slot: state.selectedSlot, fee: hosp.fee, method,
        paymentId: paymentId || 'DEMO_TXN', status: 'Confirmed'
    });

    closePaymentModal();
    const refText = paymentId ? ` (Ref: ${paymentId})` : '';
    showToast(`Payment successful! Token ${token}${refText} sent via WhatsApp.`, 'success');
    addN8nLog('POST', '/webhook/book-slot', `Token ${token} confirmed (${method} ₹${hosp.fee}${refText}) -> WhatsApp sent`);
    addN8nLog('CRON', '/scheduler/reminders', `Scheduled 1-day & 2-hr reminders for ${token}`);

    const firstOpen = hosp.slots.find(s => !s.booked);
    state.selectedSlot = firstOpen ? firstOpen.time : null;
    saveState();

    renderSlots();
    renderMyBookings();
    updateBookingsBadge();
    switchApptSubTab('mybookings');
}

function completePayment() {
    const hosp = state.hospitals.find(h => h.id === state.selectedHospitalId);
    const doc = document.getElementById('doctor-select').value;
    const date = document.getElementById('appt-date').value || '2026-12-26';
    const method = document.querySelector('input[name="paymethod"]:checked').value;

    if (isRazorpayConfigured() && typeof Razorpay !== 'undefined') {
        const cfg = window.MEDFLOW_CONFIG.razorpay;
        const options = {
            key: cfg.keyId,
            amount: hosp.fee * 100, // Razorpay expects amount in paise
            currency: cfg.currency || 'INR',
            name: cfg.name || 'MedFlow AI Hospital',
            description: `${hosp.name} • ${doc.split('(')[0].trim()} (${state.selectedSlot})`,
            theme: { color: cfg.themeColor || '#059669' },
            handler: function (response) {
                finalizeBooking(hosp, doc, date, `Razorpay (${method})`, response.razorpay_payment_id);
            },
            modal: {
                ondismiss: function () {
                    showToast('Payment cancelled by user.', 'error');
                }
            }
        };
        const rzp = new Razorpay(options);
        rzp.on('payment.failed', function (response) {
            showToast(`Payment failed: ${response.error.description}`, 'error');
            addN8nLog('ALERT', '/webhook/payment-failed', `${hosp.name}: ${response.error.description}`);
        });
        rzp.open();
        return;
    }

    // Fallback demo flow when placeholder key is still set
    finalizeBooking(hosp, doc, date, method, null);
}

function cancelBooking(token) {
    const booking = state.bookings.find(b => b.token === token);
    if (!booking || booking.status === 'Cancelled') return;

    booking.status = 'Cancelled';
    state.totalRefunds += booking.fee;

    const hosp = state.hospitals.find(h => h.id === booking.hospitalId);
    if (hosp) {
        const slotObj = hosp.slots.find(s => s.time === booking.slot);
        if (slotObj) slotObj.booked = false;
    }

    saveState();
    showToast(`Booking ${token} cancelled. ₹${booking.fee} refund initiated!`, 'info');
    addN8nLog('POST', '/webhook/cancel-refund', `Booking ${token} cancelled -> ₹${booking.fee} refund initiated`);

    renderMyBookings();
    renderSlots();
    updateBookingsBadge();
}

function updateBookingsBadge() {
    const active = state.bookings.filter(b => b.status === 'Confirmed').length;
    document.getElementById('bookings-badge').innerText = active;
}

function renderMyBookings() {
    const container = document.getElementById('my-bookings-list');
    if (state.bookings.length === 0) {
        container.innerHTML = `<div class="col-span-2 bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500">No bookings yet.</div>`;
        return;
    }
    container.innerHTML = state.bookings.map(b => {
        const isCancelled = b.status === 'Cancelled';
        return `
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4">
            <div>
                <div class="flex items-center justify-between mb-2">
                    <span class="font-mono font-extrabold text-lg ${isCancelled ? 'text-slate-400 line-through' : 'text-medgreen-700'}">${b.token}</span>
                    <span class="text-xs font-bold px-2.5 py-1 rounded-full ${isCancelled ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-medgreen-50 text-medgreen-700 border border-medgreen-200'}">
                        ${isCancelled ? 'Cancelled & Refunded' : 'Confirmed'}
                    </span>
                </div>
                <h4 class="font-bold text-slate-900">${b.hospitalName} <span class="text-xs font-normal text-slate-500">(${b.hospitalType})</span></h4>
                <p class="text-sm text-slate-600">${b.doctor}</p>
                <div class="mt-3 flex flex-wrap gap-3 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <span>📅 ${b.date}</span>
                    <span>⏰ ${b.slot}</span>
                    <span>💳 ₹${b.fee} (${b.method})</span>
                </div>
                ${!isCancelled ? `
                <div class="mt-3 text-xs text-medblue-700 bg-medblue-50 px-3 py-2 rounded-lg flex items-center gap-2">
                    <i data-lucide="bell-ring" class="w-4 h-4 shrink-0"></i>
                    WhatsApp reminders scheduled: <b>1 day before</b> & <b>2 hrs before</b>
                </div>` : ''}
            </div>
            ${!isCancelled ? `
            <button onclick="cancelBooking('${b.token}')" class="w-full py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 font-semibold text-sm transition flex items-center justify-center gap-1.5">
                <i data-lucide="rotate-ccw" class="w-4 h-4"></i> Cancel Booking & Refund ₹${b.fee}
            </button>` : ''}
        </div>`;
    }).join('');
    lucide.createIcons();
}

window.addEventListener('DOMContentLoaded', () => {
    renderSharedHeader('appointments');
    document.getElementById('appt-date').value = '2026-12-26';
    selectHospital(state.selectedHospitalId || 1);
    updateBookingsBadge();
    renderMyBookings();
    lucide.createIcons();
});

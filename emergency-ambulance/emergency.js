// Emergency Bed Allotment & Ambulance Dispatch Logic

function renderEmergency() {
    const bedsGrid = document.getElementById('emergency-beds-grid');
    bedsGrid.innerHTML = state.hospitals.map(h => `
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div class="flex items-start justify-between mb-3">
                <div>
                    <h4 class="font-bold text-slate-900">${h.name}</h4>
                    <p class="text-xs text-slate-500">${h.type} • ${h.area}</p>
                </div>
                <span class="w-2.5 h-2.5 rounded-full bg-medgreen-500 animate-pulse mt-1"></span>
            </div>
            <div class="grid grid-cols-3 gap-2 text-center mb-4">
                <div class="bg-rose-50 rounded-xl p-2 border border-rose-100">
                    <div class="text-lg font-extrabold text-rose-600">${h.beds.ICU}</div>
                    <div class="text-[11px] font-semibold text-rose-800">ICU</div>
                </div>
                <div class="bg-medblue-50 rounded-xl p-2 border border-medblue-100">
                    <div class="text-lg font-extrabold text-medblue-600">${h.beds.Oxygen}</div>
                    <div class="text-[11px] font-semibold text-medblue-800">Oxygen</div>
                </div>
                <div class="bg-medgreen-50 rounded-xl p-2 border border-medgreen-100">
                    <div class="text-lg font-extrabold text-medgreen-600">${h.beds.General}</div>
                    <div class="text-[11px] font-semibold text-medgreen-800">General</div>
                </div>
            </div>
            <button onclick="openBedModal('${h.id}')" class="w-full py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm transition">
                Request Emergency Bed
            </button>
        </div>
    `).join('');

    const ambGrid = document.getElementById('ambulance-list-grid');
    ambGrid.innerHTML = state.ambulances.map(a => {
        const isDispatched = a.status === 'Dispatched';
        return `
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4">
            <div>
                <div class="flex items-start justify-between gap-2 mb-2">
                    <h4 class="font-bold text-slate-900">${a.name}</h4>
                    <span class="text-xs font-bold px-2.5 py-0.5 rounded-full ${isDispatched ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-medgreen-50 text-medgreen-700 border border-medgreen-200'}">
                        ${isDispatched ? 'En Route 🚑' : 'Available'}
                    </span>
                </div>
                <p class="text-xs text-slate-500 mb-3">Distance: <b>${a.distance}</b> • ETA: <b>${a.eta}</b></p>
                <div class="text-[11px] font-semibold text-slate-500 uppercase mb-1.5">Medical Kit Checklist</div>
                <div class="flex flex-wrap gap-1.5">
                    ${a.kit.map(item => `<span class="text-xs bg-medblue-50 text-medblue-700 border border-medblue-100 px-2 py-0.5 rounded-md font-medium">✓ ${item}</span>`).join('')}
                </div>
            </div>
            <button onclick="dispatchAmbulance('${a.id}')" ${isDispatched ? 'disabled' : ''} class="w-full py-2.5 rounded-xl font-semibold text-sm transition ${isDispatched ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : 'bg-medblue-600 hover:bg-medblue-700 text-white shadow-sm'}">
                ${isDispatched ? `Dispatched • Arriving in ${a.eta}` : 'Dispatch Ambulance'}
            </button>
        </div>`;
    }).join('');
}

function openBedModal(hospId) {
    state.activeBedHospitalId = hospId;
    const hosp = state.hospitals.find(h => h.id === hospId);
    document.getElementById('bed-modal-hospital').innerText = hosp.name;
    document.getElementById('bed-modal').classList.remove('hidden');
}

function closeBedModal() {
    document.getElementById('bed-modal').classList.add('hidden');
}

function submitEmergencyBed(e) {
    e.preventDefault();
    const hosp = state.hospitals.find(h => h.id === state.activeBedHospitalId);
    const bedType = document.getElementById('bed-modal-type').value;
    const pName = document.getElementById('bed-patient-name').value;

    if (hosp.beds[bedType] > 0) {
        hosp.beds[bedType]--;
        state.emergenciesCount++;
        saveState();
        showToast(`Emergency ${bedType} bed allotted at ${hosp.name} for ${pName}!`, 'success');
        addN8nLog('ALERT', '/webhook/emergency-bed', `${bedType} bed reserved at ${hosp.name} (${pName})`);
    } else {
        showToast(`No ${bedType} beds currently available at ${hosp.name}.`, 'error');
    }
    closeBedModal();
    e.target.reset();
    renderEmergency();
}

function dispatchAmbulance(ambId) {
    const amb = state.ambulances.find(a => a.id === ambId);
    if (!amb || amb.status === 'Dispatched') return;
    amb.status = 'Dispatched';
    state.emergenciesCount++;
    saveState();
    showToast(`${amb.name} dispatched! ETA: ${amb.eta} (Medical kit verified).`, 'success');
    addN8nLog('ALERT', '/webhook/dispatch-ambulance', `${amb.name} dispatched (ETA ${amb.eta})`);
    renderEmergency();
}

window.addEventListener('DOMContentLoaded', () => {
    renderSharedHeader('emergency');
    renderEmergency();
    lucide.createIcons();
});

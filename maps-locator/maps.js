// Google Maps & Facility Locator Logic (Leaflet.js)

let leafletMap = null;
let mapMarkers = [];

function initOrRefreshMap() {
    if (!leafletMap) {
        leafletMap = L.map('locator-map').setView([26.8950, 75.8050], 13);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors'
        }).addTo(leafletMap);
    } else {
        leafletMap.invalidateSize();
    }
    renderMapPlaces();
}

function filterMapPlaces(type) {
    state.mapFilter = type;
    saveState();
    document.querySelectorAll('.mfilter-btn').forEach(btn => {
        if (btn.dataset.mfilter === type) {
            btn.className = 'mfilter-btn px-3.5 py-1.5 rounded-full text-sm font-semibold bg-slate-900 text-white transition';
        } else {
            btn.className = 'mfilter-btn px-3.5 py-1.5 rounded-full text-sm font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 transition';
        }
    });
    renderMapPlaces();
}

function renderMapPlaces() {
    const listEl = document.getElementById('map-places-list');
    const filtered = state.mapFilter === 'All'
        ? state.mapPlaces
        : state.mapPlaces.filter(p => p.type === state.mapFilter);

    <listEl class="innerHTML"></listEl> = filtered.map(p => `
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm hover:border-medblue-400 transition">
            <div class="flex items-start justify-between gap-2">
                <span class="text-[11px] font-bold px-2 py-0.5 rounded-full ${p.type === 'Hospital' ? 'bg-rose-50 text-rose-700' : p.type === 'Dispensary' ? 'bg-medblue-50 text-medblue-700' : 'bg-medgreen-50 text-medgreen-700'}">${p.type}</span>
                <span class="text-xs font-semibold text-medgreen-600">${p.status}</span>
            </div>
            <h4 class="font-bold text-slate-900 mt-2">${p.name}</h4>
            <p class="text-xs text-slate-500 mt-0.5">${p.address} • <b>${p.dist}</b></p>
            <div class="mt-3 flex gap-2">
                <button onclick="focusMapPlace($250.lat, $250.lng)" class="flex-1 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition">Locate</button>
                <a href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}" target="_blank" class="flex-1 py-1.5 rounded-lg bg-medblue-600 hover:bg-medblue-700 text-white text-xs font-semibold text-center transition">Get Directions</a>
            </div>
        </div>
    `).join('');

    if (leafletMap) {
        mapMarkers.forEach(m => leafletMap.removeLayer(m));
        mapMarkers = [];
        filtered.forEach(p => {
            const marker = L.marker([p.lat, p.lng]).addTo(leafletMap)
                .bindPopup(`<b>${p.name}</b><br>${p.type} • ${p.dist}<br><a href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}" target="_blank" style="color:#0284c7;font-weight:600;">Open Google Directions →</a>`);
            mapMarkers.push(marker);
        });
    }
}

function focusMapPlace(lat, lng) {
    if (leafletMap) {
        leafletMap.setView([lat, lng], 15, { animate: true });
    }
}

window.addEventListener('DOMContentLoaded', () => {
    renderSharedHeader('maps');
    setTimeout(() => initOrRefreshMap(), 100);
    lucide.createIcons();
});

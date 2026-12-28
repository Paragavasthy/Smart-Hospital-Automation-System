// Floating WhatsApp Bot Simulator Widget

function mountWhatsAppWidget(startOpen = false) {
    if (document.getElementById('wa-floating-root')) return;
    const root = document.createElement('div');
    root.id = 'wa-floating-root';
    root.className = 'fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3';
    root.innerHTML = `
        <div id="whatsapp-widget" class="${startOpen ? '' : 'hidden'} w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col h-[440px]">
            <div class="bg-[#075E54] text-white p-3.5 flex items-center justify-between">
                <div class="flex items-center gap-2.5">
                    <div class="w-9 h-9 rounded-full bg-medgreen-500 flex items-center justify-center font-bold text-sm">
                        <i data-lucide="bot" class="w-5 h-5"></i>
                    </div>
                    <div>
                        <div class="font-bold text-sm leading-tight">MedFlow WhatsApp Bot</div>
                        <div class="text-[11px] text-emerald-200 flex items-center gap-1">
                            <span class="w-1.5 h-1.5 rounded-full bg-emerald-300"></span> Online • n8n powered
                        </div>
                    </div>
                </div>
                <button onclick="toggleWhatsApp()" class="text-emerald-100 hover:text-white">
                    <i data-lucide="x" class="w-5 h-5"></i>
                </button>
            </div>
            <div id="wa-messages" class="flex-1 bg-[#EFEAE2] p-3 overflow-y-auto space-y-2.5 text-sm">
                <div class="chat-bubble-in bg-white p-2.5 rounded-xl rounded-tl-none shadow-sm max-w-[85%] text-slate-800">
                    Namaste! 👋 Main <b>MedFlow AI Bot</b> hoon. Type <b>"Hi"</b> ya neeche quick replies par click karein.
                </div>
            </div>
            <div class="bg-slate-50 px-2.5 py-2 border-t border-slate-200 flex gap-1.5 overflow-x-auto">
                <button onclick="sendWaQuick('Check Slots')" class="shrink-0 text-xs font-medium bg-white border border-medgreen-500 text-medgreen-700 px-2.5 py-1 rounded-full hover:bg-medgreen-50">Check Slots</button>
                <button onclick="sendWaQuick('My Token')" class="shrink-0 text-xs font-medium bg-white border border-medgreen-500 text-medgreen-700 px-2.5 py-1 rounded-full hover:bg-medgreen-50">My Token #</button>
                <button onclick="sendWaQuick('Emergency')" class="shrink-0 text-xs font-medium bg-white border border-rose-500 text-rose-600 px-2.5 py-1 rounded-full hover:bg-rose-50">Emergency Beds</button>
            </div>
            <form onsubmit="handleWaSubmit(event)" class="bg-white p-2.5 border-t border-slate-200 flex gap-2">
                <input type="text" id="wa-input" placeholder="Type a message (e.g., Hi)..." class="flex-1 text-sm bg-slate-100 rounded-full px-3.5 py-2 outline-none focus:ring-2 focus:ring-medgreen-500">
                <button type="submit" class="w-9 h-9 rounded-full bg-[#25D366] hover:bg-emerald-600 text-white flex items-center justify-center shrink-0 transition">
                    <i data-lucide="send" class="w-4 h-4"></i>
                </button>
            </form>
        </div>
        <button onclick="toggleWhatsApp()" class="w-14 h-14 rounded-full bg-[#25D366] hover:bg-emerald-600 text-white shadow-xl flex items-center justify-center transition hover:scale-105">
            <i data-lucide="message-circle" class="w-7 h-7"></i>
        </button>
    `;
    document.body.appendChild(root);
    if (window.lucide) lucide.createIcons();
}

function toggleWhatsApp() {
    const widget = document.getElementById('whatsapp-widget');
    if (widget) widget.classList.toggle('hidden');
}

function appendWaMessage(text, sender = 'bot') {
    const area = document.getElementById('wa-messages');
    const div = document.createElement('div');
    if (sender === 'user') {
        div.className = 'chat-bubble-in bg-[#D9FDD3] p-2.5 rounded-xl rounded-tr-none shadow-sm max-w-[85%] ml-auto text-slate-800';
    } else {
        div.className = 'chat-bubble-in bg-white p-2.5 rounded-xl rounded-tl-none shadow-sm max-w-[85%] text-slate-800';
    }
    div.innerHTML = text;
    area.appendChild(div);
    area.scrollTop = area.scrollHeight;
}

function sendWaQuick(msg) {
    appendWaMessage(msg, 'user');
    setTimeout(() => respondWaBot(msg), 450);
}

function handleWaSubmit(e) {
    e.preventDefault();
    const input = document.getElementById('wa-input');
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    appendWaMessage(text, 'user');
    setTimeout(() => respondWaBot(text), 450);
}

function respondWaBot(msg) {
    const lower = msg.toLowerCase();
    if (lower.includes('hi') || lower.includes('hello') || lower.includes('namaste')) {
        appendWaMessage('Namaste! 👋 Main aapki kya madad kar sakta hoon?<br>Click <b>Check Slots</b>, <b>My Token #</b>, ya <b>Emergency Beds</b>.');
    } else if (lower.includes('slot')) {
        const openCount = state.hospitals[0].slots.filter(s => !s.booked).length;
        appendWaMessage(`📅 <b>SMS Hospital</b> mein aaj <b>${openCount} slots</b> available hain. <a href="../patient-portal/index.html" class="underline text-medgreen-700 font-bold">Book Now →</a>`);
    } else if (lower.includes('token')) {
        const latest = state.bookings.find(b => b.status === 'Confirmed');
        if (latest) {
            appendWaMessage(`🎫 Aapka latest Token hai: <b>${latest.token}</b><br>${latest.hospitalName} • ${latest.slot} (${latest.date}).`);
        } else {
            appendWaMessage('Abhi koi active booking nahi hai. <a href="../patient-portal/index.html" class="underline text-medgreen-700 font-bold">Book Slot →</a>');
        }
    } else if (lower.includes('emergency') || lower.includes('bed')) {
        const icuTotal = state.hospitals.reduce((sum, h) => sum + h.beds.ICU, 0);
        appendWaMessage(`🚨 Abhi city mein <b>${icuTotal} ICU Beds</b> available hain. <a href="../emergency-ambulance/index.html" class="underline text-rose-600 font-bold">Open Emergency Hub →</a>`);
    } else {
        appendWaMessage('Samajh gaya! Aap <b>"Check Slots"</b>, <b>"My Token"</b>, ya <b>"Emergency"</b> try kar sakte hain.');
    }
}

window.addEventListener('DOMContentLoaded', () => {
    mountWhatsAppWidget(window.WA_START_OPEN === true);
});

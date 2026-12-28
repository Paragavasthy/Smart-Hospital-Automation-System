// Follow-up & Patient Feedback Logic

function renderStars() {
    const container = document.getElementById('star-rating-container');
    container.innerHTML = [1, 2, 3, 4, 5].map(num => `
        <button type="button" onclick="setRating($500)" class="text-2xl transition hover:scale-110 ${num <= state.selectedRating ? 'text-amber-400' : 'text-slate-300'}">★</button>
    `).join('');
}

function setRating(num) {
    state.selectedRating = num;
    saveState();
    renderStars();
}

function submitFeedback(e) {
    e.preventDefault();
    const hospital = document.getElementById('fb-hospital').value;
    const comment = document.getElementById('fb-comment').value;
    state.feedbacks.unshift({ hospital, rating: state.selectedRating, comment, time: 'Just now' });
    saveState();
    e.target.reset();
    showToast('Thank you! Feedback saved & logged in n8n.', 'success');
    addN8nLog('POST', '/webhook/feedback', `New ${state.selectedRating}★ review for ${hospital}`);
    renderFeedbackList();
}

function toggleFollowupAutomation(checked) {
    state.followupEnabled = checked;
    saveState();
    showToast(`7-Day Follow-up Automation ${checked ? 'Enabled' : 'Paused'}.`, 'info');
    addN8nLog('CONFIG', '/workflow/followup', `Day-7 WhatsApp automation set to ${checked}`);
}

function renderFeedbackList() {
    const container = document.getElementById('feedback-list');
    container.innerHTML = state.feedbacks.map(f => `
        <div class="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <div class="flex items-center justify-between mb-1">
                <span class="font-bold text-xs text-slate-900">${f.hospital}</span>
                <span class="text-amber-400 text-xs">${'★'.repeat(f.rating)}${'☆'.repeat(5 - f.rating)}</span>
            </div>
            <p class="text-xs text-slate-600">${f.comment}</p>
            <div class="text-[10px] text-slate-400 mt-1">${f.time}</div>
        </div>
    `).join('');
}

window.addEventListener('DOMContentLoaded', () => {
    renderSharedHeader('feedback');
    document.getElementById('followup-toggle').checked = state.followupEnabled !== false;
    renderStars();
    renderFeedbackList();
    lucide.createIcons();
});

<!-- Quick Access Bar to Backend Dashboard & Feedback -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div onclick="switchView('dashboard')" class="cursor-pointer bg-slate-900 text-white rounded-2xl p-6 flex items-center justify-between hover:bg-slate-800 transition shadow-sm">
                    <div>
                        <div class="flex items-center gap-2 text-medgreen-400 text-xs font-semibold uppercase tracking-wider mb-1">
                            <span class="w-2 h-2 rounded-full bg-medgreen-400"></span> Live Backend Engine
                        </div>
                        <h3 class="text-lg font-bold">n8n Automation & Reception Dashboard</h3>
                        <p class="text-slate-400 text-sm mt-1">Monitor bookings, refunds, emergency alerts & real-time webhooks.</p>
                    </div>
                    <div class="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                        <i data-lucide="workflow" class="w-6 h-6 text-medblue-400"></i>
                    </div>
                </div>
                <div onclick="switchView('feedback')" class="cursor-pointer bg-white border border-slate-200 rounded-2xl p-6 flex items-center justify-between hover:border-medgreen-400 transition shadow-sm">
                    <div>
                        <div class="text-medblue-600 text-xs font-semibold uppercase tracking-wider mb-1">Post-Visit Automation</div>
                        <h3 class="text-lg font-bold text-slate-900">Follow-up & Patient Feedback</h3>
                        <p class="text-slate-500 text-sm mt-1">Submit star ratings and preview 7-day automated follow-up reminders.</p>
                    </div>
                    <div class="w-12 h-12 rounded-xl bg-medgreen-50 text-medgreen-600 flex items-center justify-center shrink-0">
                        <i data-lucide="message-square-heart" class="w-6 h-6"></i>
                    </div>
                </div>
            </div>
        </section>
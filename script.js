// --- Utilities ---
const $ = (sel, par = document) => par.querySelector(sel);
const $$ = (sel, par = document) => Array.from(par.querySelectorAll(sel));
const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
};
const toast = (msg, type = 'info') => {
    const t = document.createElement('div');
    t.className = 'toast rounded-xl px-4 py-3 text-sm text-[var(--dark)] bg-[rgba(250,241,226,0.95)] border border-[rgba(139,94,60,0.25)] soft-shadow';
    t.textContent = msg;
    $('#toasts').appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateY(10px)'; }, 2200);
    setTimeout(() => t.remove(), 2600);
};
const fmtDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
};

// --- Tabs ---
const sections = ['home', 'events', 'contact', 'profile', 'about'];
const showTab = (id) => {
    sections.forEach(s => {
        const el = document.getElementById(s);
        if (!el) return;
        if (s === id) { el.classList.remove('hidden-section'); }
        else { el.classList.add('hidden-section'); }
    });
    $$('.tab-btn').forEach(b => {
        const active = b.dataset.tab === id;
        b.classList.toggle('bg-[rgba(210,180,140,0.25)]', active);
        b.classList.toggle('border-transparent', !active);
        b.classList.toggle('border-[rgba(139,94,60,0.22)]', active);
        b.classList.toggle('font-semibold', active);
    });
};
showTab('home');

// Jump to tab buttons
$$('[data-tab-jump]').forEach(btn => {
    btn.addEventListener('click', e => {
        showTab(btn.dataset.tabJump);
    });
});

$$('.tab-btn').forEach(btn => {
    btn.addEventListener('click', e => {
        showTab(btn.dataset.tab);
    });
});

// --- Data & State Management ---
let state = store.get('oratoria_user', {
    name: 'Alex Rivera',
    bio: '',
    notifications: true,
    teams: [],
    friends: [],
    participations: [
        { id: 'ev1', name: 'Introductory Workshop', date: '2025-05-15', role: 'Participant' },
        { id: 'ev2', name: 'Open Scrimmage', date: '2025-05-22', role: 'Adjudicator' },
        { id: 'ev3', name: 'Cross-School Scrims', date: '2025-06-09', role: 'Participant' },
    ]
});
const events = [
    { id: 'ev1', name: 'Introductory Workshop', date: '2025-05-15', location: 'Online', upcoming: false, desc: 'A beginners guide to debate formats and a low-stakes practice round.' },
    { id: 'ev2', name: 'Open Scrimmage', date: '2025-05-22', location: 'Online', upcoming: false, desc: 'Practice debate rounds with constructive feedback from experienced members.' },
    { id: 'ev3', name: 'Cross-School Scrims', date: '2025-06-09', location: 'Online', upcoming: false, desc: 'Team up with members from other clubs for a full day of debate.' },
    { id: 'ev4', name: 'Community Forum: AI in Education', date: '2025-09-25', location: 'Oratoria HQ', upcoming: true, desc: 'A moderated discussion on the role of artificial intelligence in modern learning environments.' },
    { id: 'ev5', name: 'Fall Invitational', date: '2025-10-18', location: 'Zoom', upcoming: true, desc: 'A formal tournament with both prepared and impromptu topics.' }
];

const saveState = () => store.set('oratoria_user', state);

const renderProfile = () => {
    $('#headerDisplayName').textContent = state.name;
    $('#overviewName').textContent = state.name;
    $('#overviewParticipations').textContent = state.participations.length;
    $('#overviewTeams').textContent = state.teams.length;
    $('#overviewFriends').textContent = state.friends.length;
    $('#displayName').value = state.name;
    $('#bio').value = state.bio;
    $('#notifications').checked = state.notifications;
};

const renderParticipations = () => {
    const list = $('#participationsList');
    list.innerHTML = '';
    if (state.participations.length === 0) {
        list.innerHTML = '<p class="text-sm text-[var(--dark)]/70">No past participations found.</p>';
        return;
    }
    state.participations.forEach(p => {
        list.innerHTML += `
            <div class="rounded-lg p-3 bg-[rgba(255,255,255,0.6)] border border-[rgba(139,94,60,0.2)] flex items-center justify-between">
                <div>
                    <p class="font-semibold">${p.name}</p>
                    <p class="text-xs text-[var(--ink)]/70">${fmtDate(p.date)} - ${p.role}</p>
                </div>
                <button data-cert="${p.id}" class="generate-cert-btn text-sm px-3 py-1.5 rounded-lg bg-[var(--lightBrown)] text-white">Get Cert</button>
            </div>
        `;
    });
};

const renderTeams = () => {
    const list = $('#teamsList');
    list.innerHTML = '';
    if (state.teams.length === 0) {
        list.innerHTML = '<p class="text-sm text-[var(--dark)]/70">No teams created yet.</p>';
        return;
    }
    state.teams.forEach(t => {
        list.innerHTML += `
            <div class="rounded-lg p-3 bg-[rgba(255,255,255,0.6)] border border-[rgba(139,94,60,0.2)] flex items-center justify-between">
                <p>${t.emoji} ${t.name}</p>
                <button data-team="${t.name}" class="remove-team-btn text-sm px-3 py-1.5 rounded-lg border border-red-300 text-red-600 hover:bg-red-50">Remove</button>
            </div>
        `;
    });
};

const renderFriends = () => {
    const list = $('#friendsList');
    list.innerHTML = '';
    if (state.friends.length === 0) {
        list.innerHTML = '<p class="text-sm text-[var(--dark)]/70">No friends added yet.</p>';
        return;
    }
    state.friends.forEach(f => {
        list.innerHTML += `
            <div class="rounded-lg px-3 py-2 bg-[rgba(255,255,255,0.6)] border border-[rgba(139,94,60,0.2)] flex items-center justify-between">
                <p class="text-[var(--dark)]">${f}</p>
                <button data-friend="${f}" class="remove-friend-btn text-sm px-2 py-1 rounded-lg border border-red-300 text-red-600 hover:bg-red-50">Remove</button>
            </div>
        `;
    });
};

const renderEvents = (upcomingOnly = false) => {
    const list = $('#eventsList');
    list.innerHTML = '';
    const filteredEvents = upcomingOnly ? events.filter(e => e.upcoming) : events;
    if (filteredEvents.length === 0) {
        list.innerHTML = '<p class="text-sm text-[var(--dark)]/70">No events to display.</p>';
        return;
    }
    filteredEvents.forEach(e => {
        list.innerHTML += `
            <div class="rounded-xl p-5 bg-[rgba(250,241,226,0.7)] border border-[rgba(139,94,60,0.22)]">
                <p class="text-xs uppercase tracking-wider text-[var(--dark)]/70 mb-1">${fmtDate(e.date)}</p>
                <h4 class="font-bold text-[var(--dark)]">${e.name}</h4>
                <p class="mt-2 text-sm text-[var(--ink)]/80">${e.desc}</p>
                <span class="inline-block badge px-2 py-0.5 rounded-full text-xs mt-3">${e.location}</span>
            </div>
        `;
    });
};

// --- Form & Button Handlers ---
$('#settingsForm').addEventListener('submit', e => {
    e.preventDefault();
    state.name = $('#displayName').value || 'Alex Rivera';
    state.bio = $('#bio').value;
    state.notifications = $('#notifications').checked;
    saveState();
    renderProfile();
    toast('Profile updated!');
});

$('#randomizeName').addEventListener('click', e => {
    const names = ['Aria Kim', 'Ben Carter', 'Chloe Chen', 'Liam Foster', 'Zoe Patel'];
    state.name = names[Math.floor(Math.random() * names.length)];
    saveState();
    renderProfile();
    toast('Name randomized!');
});

$('#resetDemo').addEventListener('click', e => {
    localStorage.removeItem('oratoria_user');
    state = store.get('oratoria_user', {
        name: 'Alex Rivera', bio: '', notifications: true, teams: [], friends: [], participations: [
            { id: 'ev1', name: 'Introductory Workshop', date: '2025-05-15', role: 'Participant' },
            { id: 'ev2', name: 'Open Scrimmage', date: '2025-05-22', role: 'Adjudicator' },
            { id: 'ev3', name: 'Cross-School Scrims', date: '2025-06-09', role: 'Participant' },
        ]
    });
    renderAll();
    toast('Demo data has been reset.');
});

$('#teamForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#teamName').value;
    const emoji = $('#teamEmoji').value || '🟤';
    if (state.teams.find(t => t.name.toLowerCase() === name.toLowerCase())) {
        toast('A team with this name already exists.');
        return;
    }
    state.teams.push({ name, emoji });
    saveState();
    renderTeams();
    renderProfile();
    $('#teamName').value = '';
    $('#teamEmoji').value = '';
    toast(`Team "${name}" created!`);
});

$('#teamsList').addEventListener('click', e => {
    if (e.target.classList.contains('remove-team-btn')) {
        const nameToRemove = e.target.dataset.team;
        state.teams = state.teams.filter(t => t.name !== nameToRemove);
        saveState();
        renderTeams();
        renderProfile();
        toast(`Team "${nameToRemove}" removed.`);
    }
});

$('#friendForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#friendName').value;
    if (name && !state.friends.includes(name)) {
        state.friends.push(name);
        saveState();
        renderFriends();
        renderProfile();
        $('#friendName').value = '';
        toast(`Added ${name} to friends.`);
    }
});

$('#friendsList').addEventListener('click', e => {
    if (e.target.classList.contains('remove-friend-btn')) {
        const nameToRemove = e.target.dataset.friend;
        state.friends = state.friends.filter(f => f !== nameToRemove);
        saveState();
        renderFriends();
        renderProfile();
        toast(`Removed ${nameToRemove} from friends.`);
    }
});

$('#upcomingToggle').addEventListener('change', e => {
    renderEvents(e.target.checked);
});

$$('.copy-btn').forEach(btn => {
    btn.addEventListener('click', e => {
        const text = btn.dataset.copy;
        navigator.clipboard.writeText(text).then(() => {
            toast('Copied to clipboard!');
        }).catch(() => {
            toast('Could not copy.');
        });
    });
});

// --- Certificate Logic ---
const certModal = $('#certModal');
const certCanvas = $('#certCanvas');
const certCtx = certCanvas.getContext('2d');
let currentCertEvent = null;

const drawCertificate = (event) => {
    if (!event) return;

    const bgImage = new Image();
    bgImage.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><rect width="100%" height="100%" fill="%23FFF7ED"/><rect x="50" y="50" width="1100" height="700" rx="30" fill="%23FFFDF8" stroke="%23C19A6B" stroke-width="4"/><path d="M150 200c-80-80-140-200-140-300 80 0 220 60 300 140m240 160c80-80 140-200 140-300-80 0-220 60-300 140" stroke="%23B07B4A" stroke-width="6" stroke-linecap="round" transform="translate(480,300)"/><text x="600" y="120" font-family="serif" font-size="40" fill="%233E2C1C" text-anchor="middle">Certificate of Participation</text><path d="M400 240c60-80 160-120 160-120s100 40 160 80" stroke="%23B07B4A" stroke-width="5" stroke-linecap="round"/><text x="600" y="240" font-family="sans-serif" font-size="20" fill="%235A4330" text-anchor="middle">This certificate is proudly presented to</text></svg>';
    bgImage.onload = () => {
        certCtx.clearRect(0, 0, certCanvas.width, certCanvas.height);
        certCtx.drawImage(bgImage, 0, 0);

        certCtx.font = '700 80px sans-serif';
        certCtx.fillStyle = '#3E2C1C';
        certCtx.textAlign = 'center';
        certCtx.fillText(state.name, 600, 400);

        certCtx.font = '500 30px sans-serif';
        certCtx.fillStyle = '#8B5E3C';
        certCtx.fillText(`for participation in the`, 600, 480);
        certCtx.fillText(`${event.name}`, 600, 530);

        certCtx.font = '24px sans-serif';
        certCtx.fillStyle = '#5A4330';
        certCtx.fillText(`Held on ${fmtDate(event.date)}`, 600, 600);
    };
};

const showCertModal = (event) => {
    currentCertEvent = event;
    certModal.classList.remove('hidden');
    certModal.classList.add('flex');
    drawCertificate(event);
};

$('#closeCert').addEventListener('click', () => {
    certModal.classList.remove('flex');
    certModal.classList.add('hidden');
});

$('#downloadCert').addEventListener('click', () => {
    if (!currentCertEvent) return;
    const link = document.createElement('a');
    link.download = `${currentCertEvent.name}-certificate.png`;
    link.href = certCanvas.toDataURL('image/png');
    link.click();
    toast('Certificate downloaded!');
});

$('#participationsList').addEventListener('click', e => {
    if (e.target.classList.contains('generate-cert-btn')) {
        const eventId = e.target.dataset.cert;
        const participation = state.participations.find(p => p.id === eventId);
        const event = events.find(e => e.id === eventId);
        if (participation && event) {
            showCertModal(event);
        } else {
            toast('Event details not found for certificate.');
        }
    }
});

$('#generateAllCerts').addEventListener('click', () => {
    toast('This feature is for a future version! Please generate certificates individually.');
});

// --- Initialization ---
const renderAll = () => {
    renderProfile();
    renderParticipations();
    renderTeams();
    renderFriends();
    renderEvents();
};

document.addEventListener('DOMContentLoaded', renderAll);
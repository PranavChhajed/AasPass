let map, miniMap;
let userMarker, userCircle, miniMapMarker;
let currentPos = null;
let markersLayer;
let currentRequestData = null;
let fetchInterval = null;
let currentUser = null;

// Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/service-worker.js').catch(err => console.log('SW fail', err)));
}

// ==========================================
// TOAST & UTILS
// ==========================================
function showToast(message, type = 'default') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  let icon = 'ℹ️';
  if (type === 'success') icon = '✅';
  if (type === 'error') icon = '❌';
  toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('hide');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function formatTime(dateStr) {
  const minAgo = Math.floor((new Date() - new Date(dateStr)) / 60000);
  if (minAgo < 1) return 'Just now';
  if (minAgo < 60) return `${minAgo} min ago`;
  const hrsAgo = Math.floor(minAgo / 60);
  if (hrsAgo < 24) return `${hrsAgo} hr${hrsAgo > 1 ? 's' : ''} ago`;
  return `${Math.floor(hrsAgo / 24)} days ago`;
}

// Client-side Image Compression
async function compressImage(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        const MAX = 1200;

        if (width > height && width > MAX) {
          height *= MAX / width;
          width = MAX;
        } else if (height > MAX) {
          width *= MAX / height;
          height = MAX;
        }

        canvas.width = width; canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob((blob) => resolve(new File([blob], file.name, { type: 'image/jpeg', lastModified: Date.now() })), 'image/jpeg', 0.8);
      };
    };
  });
}

// ==========================================
// SPA NAVIGATION & AUTHENTICATION
// ==========================================
const viewLanding = document.getElementById('view-landing');
const viewAuth = document.getElementById('view-auth');
const viewApp = document.getElementById('view-app');

function switchView(viewId) {
  [viewLanding, viewAuth, viewApp].forEach(v => v.classList.add('hidden', 'active'));
  [viewLanding, viewAuth, viewApp].forEach(v => v.classList.remove('active'));
  const target = document.getElementById(viewId);
  target.classList.remove('hidden');
  target.classList.add('active');
}

// Check initial Auth
document.addEventListener('DOMContentLoaded', async () => {
  const token = localStorage.getItem('token');
  if (token) {
    try {
      const res = await fetch('/api/auth/me', { headers: { 'Authorization': `Bearer ${token}` } });
      const result = await res.json();
      if (result.success) {
        currentUser = result.data;
        updateProfileTab();
        switchView('view-app');
        initMap();
      } else {
        localStorage.removeItem('token');
        switchView('view-landing');
      }
    } catch (e) {
      switchView('view-landing');
    }
  } else {
    switchView('view-landing');
  }
});

document.getElementById('btn-goto-login').addEventListener('click', () => switchView('view-auth'));
document.getElementById('btn-back-landing').addEventListener('click', () => switchView('view-landing'));

// Auth Forms Toggle
let isLogin = true;
const authTitle = document.getElementById('auth-title');
const authSubtitle = document.getElementById('auth-subtitle');
const nameGroup = document.getElementById('name-group');
const btnAuthSubmit = document.getElementById('btn-auth-submit');
const authToggleText = document.getElementById('auth-toggle-text');
const btnToggleAuth = document.getElementById('btn-toggle-auth');

btnToggleAuth.addEventListener('click', () => {
  isLogin = !isLogin;
  if (isLogin) {
    authTitle.textContent = 'Welcome Back';
    authSubtitle.textContent = 'Log in to continue helping your community.';
    nameGroup.classList.add('hidden');
    document.getElementById('auth-name').removeAttribute('required');
    btnAuthSubmit.textContent = 'Log In';
    authToggleText.textContent = "Don't have an account?";
    btnToggleAuth.textContent = 'Sign Up';
  } else {
    authTitle.textContent = 'Join AasPaas';
    authSubtitle.textContent = 'Create an account to start giving and receiving help.';
    nameGroup.classList.remove('hidden');
    document.getElementById('auth-name').setAttribute('required', 'true');
    btnAuthSubmit.textContent = 'Sign Up';
    authToggleText.textContent = "Already have an account?";
    btnToggleAuth.textContent = 'Log In';
  }
});

document.getElementById('auth-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  btnAuthSubmit.disabled = true;

  const email = document.getElementById('auth-email').value;
  const password = document.getElementById('auth-password').value;
  const name = document.getElementById('auth-name').value;

  const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
  const body = isLogin ? { email, password } : { name, email, password };

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const result = await res.json();
    if (result.success) {
      localStorage.setItem('token', result.token);
      currentUser = result.data;
      updateProfileTab();
      document.getElementById('auth-form').reset();
      switchView('view-app');
      showToast("Authentication successful", "success");
      initMap();
    } else {
      showToast(result.message || "Authentication failed", "error");
    }
  } catch (e) {
    showToast("Network error", "error");
  } finally {
    btnAuthSubmit.disabled = false;
  }
});

// ==========================================
// BOTTOM NAVIGATION
// ==========================================
const navItems = document.querySelectorAll('.nav-item');
const tabContents = document.querySelectorAll('.tab-content');

navItems.forEach(item => {
  item.addEventListener('click', () => {
    navItems.forEach(n => n.classList.remove('active'));
    tabContents.forEach(tc => tc.classList.remove('active', 'hidden'));
    tabContents.forEach(tc => tc.classList.add('hidden'));

    item.classList.add('active');
    const targetId = item.getAttribute('data-target');
    document.getElementById(targetId).classList.remove('hidden');
    document.getElementById(targetId).classList.add('active');

    if (targetId === 'tab-map' && map) map.invalidateSize();
    if (targetId === 'tab-history') loadHistory();
    if (targetId === 'tab-feed') loadFeed();
  });
});

// ==========================================
// PROFILE TAB
// ==========================================
function updateProfileTab() {
  if (!currentUser) return;
  document.getElementById('profile-name').textContent = currentUser.name;
  document.getElementById('profile-email').textContent = currentUser.email;
  document.getElementById('profile-avatar').textContent = currentUser.name.charAt(0).toUpperCase();

  if (currentUser.createdAt) {
    const date = new Date(currentUser.createdAt);
    document.getElementById('profile-date').textContent = date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  }

  if (currentUser.stats) {
    document.getElementById('stat-made').textContent = currentUser.stats.requestsMade;
    document.getElementById('stat-helped').textContent = currentUser.stats.requestsHelped;
  }
}

document.getElementById('btn-logout').addEventListener('click', () => {
  localStorage.removeItem('token');
  currentUser = null;
  showToast("Logged out successfully", "success");
  switchView('view-landing');
});

// ==========================================
// HISTORY TAB
// ==========================================
async function loadHistory() {
  const container = document.getElementById('history-list');
  container.innerHTML = '<p class="text-muted text-center py-4">Loading your requests...</p>';
  try {
    const res = await fetch('/api/requests/me', { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } });
    const result = await res.json();
    if (result.success) {
      if (result.data.length === 0) {
        container.innerHTML = '<p class="text-muted text-center py-4">You have not created any requests yet.</p>';
        return;
      }
      container.innerHTML = '';
      result.data.forEach(req => {
        const item = document.createElement('div');
        item.className = `timeline-item ${req.status}`;
        item.innerHTML = `
          <div class="timeline-header">
            <h3 class="timeline-title">${req.title}</h3>
            <span class="status-badge ${req.status}">${req.status.replace('_', ' ').toUpperCase()}</span>
          </div>
          <p class="text-muted text-sm" style="margin-bottom:0;">${formatTime(req.createdAt)} • ${req.responses.length} responses</p>
          <div class="timeline-actions">
            <button class="btn-primary small outline" onclick="openDetailFromHistory('${req._id}')" style="margin-right:8px;">View</button>
            <button class="btn-primary small danger outline" onclick="deleteRequest('${req._id}')">Delete</button>
          </div>
        `;
        container.appendChild(item);
      });
    }
  } catch (e) {
    container.innerHTML = '<p class="text-muted text-center py-4">Failed to load history.</p>';
  }
}

window.deleteRequest = async (id) => {
  if (!confirm("Are you sure you want to delete this request?")) return;
  try {
    const res = await fetch(`/api/requests/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    });
    if (res.ok) {
      showToast("Request deleted", "success");
      loadHistory();
      if (map) fetchNearbyRequests();
    } else {
      showToast("Failed to delete", "error");
    }
  } catch (e) { showToast("Error deleting request", "error"); }
};

window.openDetailFromHistory = async (id) => {
  try {
    const res = await fetch(`/api/requests/${id}`);
    const result = await res.json();
    if (result.success) {
      openDetailView(result.data);
    }
  } catch (e) { }
};

// ==========================================
// FEED TAB
// ==========================================
async function loadFeed() {
  const container = document.getElementById('feed-list');
  if (!currentPos) {
    container.innerHTML = '<p class="text-muted text-center py-4">Waiting for location...</p>';
    getLocation();
    return;
  }
  container.innerHTML = '<p class="text-muted text-center py-4">Loading nearby requests...</p>';
  try {
    const res = await fetch(`/api/requests/nearby?lat=${currentPos.lat}&lng=${currentPos.lng}&radius=5`);
    const result = await res.json();
    if (result.success) {
      const activeRequests = result.data.filter(req => {
        // Hide if completed, or if it was created by the current user
        const isMine = currentUser && req.user && (req.user._id === currentUser.id || req.user === currentUser.id);
        return req.status !== 'completed' && !isMine;
      });
      if (activeRequests.length === 0) {
        container.innerHTML = '<p class="text-muted text-center py-4">No active requests nearby.</p>';
        return;
      }
      container.innerHTML = '';
      activeRequests.forEach(req => {
        const card = document.createElement('div');
        card.className = 'history-card';
        card.innerHTML = `
          <div class="history-card-header">
            <h3 class="history-card-title">${req.title}</h3>
            <span class="status-badge ${req.status}">${req.status.replace('_', ' ')}</span>
          </div>
          <p class="text-muted text-sm">${formatTime(req.createdAt)} • ${req.responses.length} responses</p>
          <div class="history-card-actions">
            <button class="btn-primary small" onclick="openDetailFromHistory('${req._id}')">View Request</button>
          </div>
        `;
        container.appendChild(card);
      });
    }
  } catch (e) {
    container.innerHTML = '<p class="text-muted text-center py-4">Failed to load feed.</p>';
  }
}

// ==========================================
// MAP & CORE APP LOGIC
// ==========================================
const btnRefresh = document.getElementById('btn-refresh');
const locText = document.getElementById('loc-text');
const emptyState = document.getElementById('empty-state');
const previewSheet = document.getElementById('preview-sheet');

function getIcon(status, isNew = true) {
  const animClass = isNew ? 'marker-drop' : '';
  // Since it's a teardrop pointing down, the anchor is at [14, 28]
  return L.divIcon({ className: 'custom-div-icon', html: `<div class="custom-marker marker-${status} ${animClass}"></div>`, iconSize: [28, 28], iconAnchor: [14, 28] });
}

function initMap() {
  if (map) return;
  map = L.map('map', { zoomControl: false }).setView([0, 0], 2);
  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', { maxZoom: 20, attribution: '&copy; OSM' }).addTo(map);
  markersLayer = L.layerGroup().addTo(map);
  map.on('click', () => previewSheet.classList.add('hidden'));
  getLocation();
}

document.getElementById('btn-retry-loc').addEventListener('click', getLocation);

function getLocation() {
  if (navigator.geolocation) {
    locText.textContent = "Locating...";
    navigator.geolocation.getCurrentPosition(
      (pos) => setLocationAndFetch(pos.coords.latitude, pos.coords.longitude),
      (err) => {
        locText.textContent = "Location Failed";
        showToast("Location access denied. Please enable it in browser settings.", "error");
        emptyState.classList.remove('hidden');
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 0 }
    );
  }
}

function setLocationAndFetch(lat, lng) {
  currentPos = { lat, lng };
  map.setView([lat, lng], 14);
  locText.textContent = "Ready";

  if (userMarker) map.removeLayer(userMarker);
  if (userCircle) map.removeLayer(userCircle);

  userMarker = L.circleMarker([lat, lng], { radius: 6, fillColor: "#2C4A34", color: "#fff", weight: 2, opacity: 1, fillOpacity: 1 }).addTo(map);
  userCircle = L.circle([lat, lng], { radius: 1000, color: '#2C4A34', fillColor: '#2C4A34', fillOpacity: 0.05, weight: 1 }).addTo(map);

  fetchNearbyRequests(true);
}

async function fetchNearbyRequests(isInitial = false) {
  if (!currentPos) return;
  btnRefresh.style.transform = 'rotate(180deg)';
  try {
    // Basic offline check
    if (!navigator.onLine) {
      showToast("You are offline. Showing cached data if available.", "warning");
      setTimeout(() => btnRefresh.style.transform = 'rotate(0deg)', 300);
      return;
    }

    const res = await fetch(`/api/requests/nearby?lat=${currentPos.lat}&lng=${currentPos.lng}&radius=1`);
    const result = await res.json();
    if (result.success) {
      markersLayer.clearLayers();
      if (result.data.length === 0) {
        emptyState.classList.remove('hidden');
      } else {
        emptyState.classList.add('hidden');
        result.data.forEach(req => {
          const marker = L.marker([req.location.coordinates[1], req.location.coordinates[0]], { icon: getIcon(req.status, isInitial) });

          // Add hover tooltip
          marker.bindTooltip(`
            <div style="font-family:'Inter',sans-serif; text-align:center;">
              <strong style="display:block; margin-bottom:4px; font-size:0.95rem;">${req.title}</strong>
              <span style="color:var(--text-muted); font-size:0.8rem;">${formatTime(req.createdAt)}</span>
            </div>
          `, { direction: 'top', offset: [0, -30], opacity: 0.95, className: 'leaflet-custom-tooltip' });

          marker.on('click', (e) => {
            L.DomEvent.stopPropagation(e);
            if (currentRequestData && currentRequestData._id === req._id && !previewSheet.classList.contains('hidden')) {
              // Second click opens the detail tab
              openDetailView(req);
            } else {
              // First click opens the bottom preview sheet
              showPreview(req);
            }
          });
          markersLayer.addLayer(marker);
        });
      }
    }
  } catch (err) { showToast("Failed to fetch requests", "error"); }
  finally { setTimeout(() => btnRefresh.style.transform = 'rotate(0deg)', 300); }
}

btnRefresh.addEventListener('click', () => fetchNearbyRequests(true));

// ==========================================
// PREVIEW & DETAILS
// ==========================================
function showPreview(req) {
  currentRequestData = req;
  document.getElementById('preview-status').textContent = req.status.replace('_', ' ').toUpperCase();
  document.getElementById('preview-status').className = `status-badge ${req.status}`;
  document.getElementById('preview-title').textContent = req.title;
  document.getElementById('preview-desc').textContent = req.description;
  document.getElementById('preview-time').textContent = formatTime(req.createdAt);
  previewSheet.classList.remove('hidden');
}

// Make the whole preview sheet clickable to enter details (acts like the second click)
document.getElementById('preview-sheet').addEventListener('click', () => openDetailView(currentRequestData));

const detailView = document.getElementById('detail-view');
const detailHelpBtn = document.getElementById('detail-help-btn');
const detailContactBtn = document.getElementById('detail-contact-btn');

function initMiniMap() {
  if (!miniMap) {
    miniMap = L.map('mini-map', { zoomControl: false, dragging: false, scrollWheelZoom: false, doubleClickZoom: false }).setView([0, 0], 15);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', { maxZoom: 20 }).addTo(miniMap);
    miniMapMarker = L.marker([0, 0]).addTo(miniMap);
  }
}

async function refreshDetailData() {
  if (!currentRequestData || detailView.classList.contains('hidden')) {
    clearInterval(fetchInterval); return;
  }
  try {
    const res = await fetch(`/api/requests/${currentRequestData._id}`);
    const result = await res.json();
    if (result.success) {
      currentRequestData = result.data;
      updateDetailUI(currentRequestData);
    }
  } catch (e) { }
}

function updateDetailUI(req) {
  document.getElementById('detail-status').textContent = req.status.replace('_', ' ').toUpperCase();
  document.getElementById('detail-status').className = `status-badge ${req.status}`;
  document.getElementById('detail-responses').textContent = `${req.responses ? req.responses.length : 0} responses`;

  const isCreator = req.user && currentUser && req.user._id === currentUser.id;
  const responsesListContainer = document.getElementById('detail-responses-list');
  const responsesContainer = document.getElementById('responses-container');

  if (isCreator) {
    detailContactBtn.classList.add('hidden');
    if (req.status === 'completed') {
      detailHelpBtn.classList.add('hidden');
    } else {
      detailHelpBtn.textContent = 'Mark as Complete';
      detailHelpBtn.className = 'btn-primary large';
      detailHelpBtn.style.background = 'var(--success)';
      detailHelpBtn.style.color = 'white';
      detailHelpBtn.classList.remove('hidden');
    }

    // Populate responses if any
    if (req.responses && req.responses.length > 0) {
      responsesListContainer.classList.remove('hidden');
      responsesContainer.innerHTML = '';
      req.responses.forEach(resp => {
        const card = document.createElement('div');
        card.className = 'response-card';
        card.innerHTML = `
          <p class="response-msg">"${resp.message}"</p>
          <div class="response-meta">
            <span class="response-time">${formatTime(resp.timestamp)}</span>
            <a href="https://wa.me/${resp.contact.replace(/\D/g, '')}" target="_blank" class="btn-whatsapp small">Contact Helper</a>
          </div>
        `;
        responsesContainer.appendChild(card);
      });
    } else {
      responsesListContainer.classList.add('hidden');
    }
  } else {
    responsesListContainer.classList.add('hidden');
    if (req.status === 'completed') {
      detailHelpBtn.classList.add('hidden');
      detailContactBtn.classList.remove('hidden');
      detailContactBtn.href = `https://wa.me/${req.contactInfo.replace(/\D/g, '')}`;
    } else if (req.status === 'help_offered') {
      detailHelpBtn.textContent = 'I Can Help Too';
      detailHelpBtn.className = 'btn-primary large accent';
      detailHelpBtn.classList.remove('hidden');
      detailContactBtn.classList.remove('hidden');
      detailContactBtn.href = `https://wa.me/${req.contactInfo.replace(/\D/g, '')}`;
    } else {
      detailHelpBtn.textContent = 'I Can Help';
      detailHelpBtn.className = 'btn-primary large accent';
      detailHelpBtn.classList.remove('hidden');
      detailContactBtn.classList.add('hidden');
    }
  }
}

function openDetailView(req) {
  previewSheet.classList.add('hidden');
  currentRequestData = req;

  document.getElementById('detail-title').textContent = req.title;
  document.getElementById('detail-desc').textContent = req.description;
  document.getElementById('detail-time').textContent = `Posted ${formatTime(req.createdAt)}`;
  document.getElementById('detail-body').scrollTop = 0;

  const detailHero = document.getElementById('detail-hero');
  if (req.imageUrl) {
    detailHero.style.backgroundImage = `url(${req.imageUrl})`;
    detailHero.classList.remove('fallback-gradient');
  } else {
    detailHero.style.backgroundImage = 'none';
    detailHero.classList.add('fallback-gradient');
  }

  updateDetailUI(req);
  detailView.classList.remove('hidden');

  initMiniMap();
  setTimeout(() => {
    miniMap.invalidateSize();
    const lat = req.location.coordinates[1];
    const lng = req.location.coordinates[0];
    miniMap.setView([lat, lng], 16);
    miniMapMarker.setLatLng([lat, lng]);
  }, 300);

  clearInterval(fetchInterval);
  fetchInterval = setInterval(refreshDetailData, 10000);
}

document.getElementById('detail-back-btn').addEventListener('click', () => {
  detailView.classList.add('hidden');
  clearInterval(fetchInterval);
});

// Share Functionality
document.getElementById('detail-share-btn').addEventListener('click', async () => {
  if (navigator.share && currentRequestData) {
    try {
      await navigator.share({
        title: 'AasPaas Request: ' + currentRequestData.title,
        text: currentRequestData.description,
        url: window.location.href
      });
    } catch (err) { console.log('Share error', err); }
  } else {
    showToast("Sharing not supported on this device", "warning");
  }
});

detailHelpBtn.addEventListener('click', async () => {
  const isCreator = currentRequestData.user && currentUser && currentRequestData.user._id === currentUser.id;

  if (isCreator) {
    try {
      detailHelpBtn.textContent = 'Updating...';
      const res = await fetch(`/api/requests/${currentRequestData._id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify({ status: 'completed' })
      });
      if (res.ok) {
        refreshDetailData();
        if (map) fetchNearbyRequests(); // Refresh the map to remove completed requests
        showToast("Marked as complete!", "success");
        if (window.confetti) confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 }, colors: ['#2C4A34', '#A3E635', '#10B981'] });
      }
    } catch (e) { showToast("Failed to update status", "error"); }
  } else {
    document.getElementById('success-animation').classList.add('hidden');
    document.getElementById('respond-form').classList.remove('hidden');
    document.getElementById('respond-modal').classList.remove('hidden');
  }
});

// ==========================================
// RESPOND MODAL
// ==========================================
const respondForm = document.getElementById('respond-form');
const respondModal = document.getElementById('respond-modal');

respondForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('submit-resp-btn');
  btn.disabled = true; btn.textContent = 'Sending...';

  const message = document.getElementById('resp-message').value;
  const contact = document.getElementById('resp-contact').value;

  try {
    const res = await fetch(`/api/requests/${currentRequestData._id}/respond`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('token')}` },
      body: JSON.stringify({ message, contact })
    });

    if (res.ok) {
      respondForm.classList.add('hidden');
      document.getElementById('success-animation').classList.remove('hidden');
      if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
      if (window.confetti) confetti({ particleCount: 150, spread: 80, origin: { y: 0.5 }, colors: ['#2C4A34', '#A3E635', '#10B981'] });
      setTimeout(() => {
        respondModal.classList.add('hidden');
        respondForm.reset();
        refreshDetailData();
      }, 2500);
    } else {
      showToast("Failed to send response", "error");
    }
  } catch (err) {
    showToast("Network error", "error");
  } finally {
    btn.disabled = false; btn.textContent = 'Send Response';
  }
});

document.getElementById('close-respond-modal').addEventListener('click', () => respondModal.classList.add('hidden'));

// ==========================================
// CREATE REQUEST
// ==========================================
const createModal = document.getElementById('create-modal');
const requestForm = document.getElementById('request-form');
const fileInput = document.getElementById('image');

document.getElementById('fab-add').addEventListener('click', () => {
  if (!currentPos) return showToast("Waiting for location...", "error");
  createModal.classList.remove('hidden');
});

document.getElementById('close-modal').addEventListener('click', () => createModal.classList.add('hidden'));

// Character counter
const descInput = document.getElementById('description');
const descCount = document.getElementById('desc-count');
descInput.addEventListener('input', () => {
  const len = descInput.value.length;
  descCount.textContent = `${len}/200`;
  if (len > 180) descCount.className = 'char-count near-limit';
  else if (len === 200) descCount.className = 'char-count at-limit';
  else descCount.className = 'char-count';
});

fileInput.addEventListener('change', function () {
  document.getElementById('file-name').textContent = (this.files && this.files.length > 0) ? this.files[0].name : "Add Photo";
});

requestForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!currentPos) return showToast("Location missing.", "error");

  // Basic validation
  const contactInfo = document.getElementById('contact').value;
  if (!/^[\d\s\+\-\(\)]+$/.test(contactInfo) && !/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(contactInfo)) {
    return showToast("Please enter a valid phone number or email", "error");
  }

  const btn = document.getElementById('submit-btn');
  btn.disabled = true; btn.textContent = 'Posting...';

  const formData = new FormData();
  formData.append('title', document.getElementById('title').value);
  formData.append('description', document.getElementById('description').value);
  formData.append('contactInfo', contactInfo);
  formData.append('lat', currentPos.lat);
  formData.append('lng', currentPos.lng);

  if (fileInput.files[0]) {
    try {
      const compressedFile = await compressImage(fileInput.files[0]);
      formData.append('image', compressedFile);
    } catch (e) {
      showToast("Error compressing image", "error");
      btn.disabled = false; btn.textContent = 'Post Request';
      return;
    }
  }

  try {
    const res = await fetch('/api/requests', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` },
      body: formData
    });
    const result = await res.json();
    if (result.success) {
      requestForm.reset(); document.getElementById('file-name').textContent = "Add Photo";
      createModal.classList.add('hidden');
      fetchNearbyRequests(true);
      showToast("Request posted successfully!", "success");
      if (window.confetti) confetti({ particleCount: 150, spread: 90, origin: { y: 0.8 }, colors: ['#2C4A34', '#A3E635', '#10B981'] });
      setTimeout(() => openDetailView(result.data), 1500);
    } else {
      showToast(result.message || "Failed to post request", "error");
    }
  } catch (err) { showToast("Network Error.", "error"); }
  finally { btn.disabled = false; btn.textContent = 'Post Request'; }
});

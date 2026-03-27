// ======================================================
//  WildCamp India — Admin Panel JS
//  Standalone: uses localStorage for all data storage
// ======================================================

// ===== API BASE =====
const API = '/api';

// Admin session token — stored in localStorage so it survives a page refresh.
let adminToken = localStorage.getItem('wci_admin_token') || '';

const FACILITIES_LIST = [
  { icon: 'fa-toilet',              label: 'Washtent'         },
  { icon: 'fa-droplet',             label: 'Hot Water'        },
  { icon: 'fa-fire',                label: 'Bonfire'          },
  { icon: 'fa-wifi',                label: 'WiFi'             },
  { icon: 'fa-bowl-food',           label: 'Meals Included'   },
  { icon: 'fa-car',                 label: 'Free Parking'     },
  { icon: 'fa-snowflake',           label: 'Air Conditioning' },
  { icon: 'fa-temperature-arrow-up',label: 'Heated Tent'      },
  { icon: 'fa-kit-medical',         label: 'First Aid'        },
  { icon: 'fa-sun',                 label: 'Solar Lighting'   },
  { icon: 'fa-bell-concierge',      label: 'Butler Service'   },
  { icon: 'fa-music',               label: 'Folk Evenings'    },
  { icon: 'fa-leaf',                label: 'Nature Trails'    },
  { icon: 'fa-mug-hot',             label: 'Hot Beverages'    },
  { icon: 'fa-person-hiking',       label: 'Guided Trek'      },
  { icon: 'fa-wind',                label: 'Desert Cooler'    },
];

// ===== STATE =====
let currentView  = 'dashboard';
let editingId    = null;
let confirmCb    = null;
let allBookings  = [];
let allCampsites = [];

// ===== BOOT =====
document.addEventListener('DOMContentLoaded', async () => {
  renderFacilitiesCheckboxes();
  initDescCounter();

  if (adminToken) {
    // Verify that the stored token is still valid on the server.
    try {
      const res = await fetch(`${API}/auth/me`, {
        headers: { 'x-admin-token': adminToken },
      });
      if (res.ok) {
        bootApp();
        return;
      }
    } catch { /* server might be starting up */ }
    // Token invalid — clear it and show login screen.
    adminToken = '';
    localStorage.removeItem('wci_admin_token');
  }
});

// ===== LOGIN =====
async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('lg-email').value.trim();
  const pass  = document.getElementById('lg-pass').value;
  const errEl = document.getElementById('login-error');

  try {
    const res  = await fetch(`${API}/auth/login`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ email, password: pass }),
    });
    const data = await res.json();

    if (res.ok) {
      errEl.classList.add('hidden');
      adminToken = data.token;
      localStorage.setItem('wci_admin_token', adminToken);
      document.getElementById('login-screen').classList.add('hidden');
      bootApp();
    } else {
      errEl.textContent = '✗ ' + data.error;
      errEl.classList.remove('hidden');
    }
  } catch {
    errEl.textContent = '✗ Cannot connect to server. Make sure the API is running (npm start).';
    errEl.classList.remove('hidden');
  }
}

function handleLogout() {
  openConfirm('Sign Out?', 'You will be returned to the login screen.', async () => {
    try {
      await fetch(`${API}/auth/logout`, {
        method:  'POST',
        headers: { 'x-admin-token': adminToken },
      });
    } catch { /* ignore network errors on logout */ }
    adminToken = '';
    localStorage.removeItem('wci_admin_token');
    document.getElementById('app-shell').classList.add('hidden');
    document.getElementById('login-screen').classList.remove('hidden');
    showToast('Signed out successfully.', 'info');
  });
}

function togglePwd() {
  const input = document.getElementById('lg-pass');
  const icon  = document.getElementById('pwd-icon');
  if (input.type === 'password') {
    input.type = 'text';
    icon.className = 'fa-solid fa-eye-slash';
  } else {
    input.type = 'password';
    icon.className = 'fa-solid fa-eye';
  }
}

async function bootApp() {
  document.getElementById('login-screen').classList.add('hidden');
  document.getElementById('app-shell').classList.remove('hidden');
  await loadData();
  navigateTo('dashboard', document.querySelector('.nav-item'));
  updatePendingBadge();
  updateRequestsBadge();
}

// ===== DATA =====
async function loadData() {
  try {
    const headers = { 'x-admin-token': adminToken };
    const [campsRes, bookRes] = await Promise.all([
      fetch(`${API}/campsites/all`, { headers }),
      fetch(`${API}/bookings`,      { headers }),
    ]);
    allCampsites = campsRes.ok ? await campsRes.json() : [];
    allBookings  = bookRes.ok  ? await bookRes.json()  : [];
  } catch (err) {
    console.error('Failed to load data from API:', err);
  }
}

// ===== NAVIGATION =====
function navigateTo(view, linkEl) {
  currentView = view;

  // Update active nav item
  if (linkEl) {
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    linkEl.classList.add('active');
  } else {
    document.querySelectorAll('.nav-item').forEach(el => {
      el.classList.toggle('active', el.getAttribute('onclick')?.includes(`'${view}'`));
    });
  }

  // Hide all views
  document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));

  // Show target view
  const target = document.getElementById(`view-${view}`);
  if (target) target.classList.remove('hidden');

  // Breadcrumb
  const labels = { 
    dashboard: 'Dashboard', 
    campsites: 'Campsites', 
    'add-campsite': 'Add Campsite', 
    bookings: 'Bookings', 
    inquiries: 'Inquiries', 
    settings: 'Settings',
    'property-requests': 'Property Requests'
  };
  document.getElementById('breadcrumb-text').textContent = labels[view] || view;

  // Render per view
  if (view === 'dashboard')         renderDashboard();
  if (view === 'campsites')         renderCampsitesTable();
  if (view === 'bookings')          renderBookingsTable(allBookings);
  if (view === 'property-requests') renderRequestsTable();
  if (view === 'add-campsite' && !editingId) {
    resetForm();
    document.getElementById('form-view-title').textContent = 'Add New Campsite';
    document.getElementById('form-view-sub').textContent   = 'Fill in all details to publish a new listing.';
    document.getElementById('save-btn-text').textContent   = 'Save & Publish';
  }

  // Close mobile sidebar
  document.getElementById('sidebar').classList.remove('mobile-open');
}

// ===== SIDEBAR TOGGLE =====
function toggleSidebar() {
  const sb = document.getElementById('sidebar');
  const mc = document.getElementById('main-content');
  const isMobile = window.innerWidth <= 768;

  if (isMobile) {
    sb.classList.toggle('mobile-open');
  } else {
    sb.classList.toggle('collapsed');
    mc.classList.toggle('collapsed');
  }
}

// ===== DASHBOARD =====
function renderDashboard() {
  const totalRev = allBookings.reduce((s, b) => s + (b.total || 0), 0);
  const pending  = allBookings.filter(b => b.status === 'pending').length;

  animateCounter('ds-campsites', allCampsites.length);
  animateCounter('ds-bookings',  allBookings.length);
  document.getElementById('ds-revenue').textContent = '₹' + totalRev.toLocaleString('en-IN');
  animateCounter('ds-pending', pending);

  // Recent bookings (last 5)
  const recent = [...allBookings].reverse().slice(0, 5);
  const rbEl = document.getElementById('recent-bookings-list');
  if (recent.length === 0) {
    rbEl.innerHTML = '<p style="font-size:0.85rem;color:#94a3b8;padding:16px 0">No bookings yet.</p>';
  } else {
    rbEl.innerHTML = recent.map(b => `
      <div class="mini-booking-row">
        <div class="mini-avatar">${(b.fname?.[0] || '?') + (b.lname?.[0] || '')}</div>
        <div class="mini-info">
          <div class="mini-name">${b.fname} ${b.lname}</div>
          <div class="mini-camp">${b.campsite} · ${formatDate(b.checkin)}</div>
        </div>
        <div class="mini-amount">₹${(b.total||0).toLocaleString('en-IN')}</div>
      </div>
    `).join('');
  }

  // Campsite status (first 6)
  const csEl = document.getElementById('campsite-status-list');
  if (allCampsites.length === 0) {
    csEl.innerHTML = '<p style="font-size:0.85rem;color:#94a3b8;padding:16px 0">No campsites added yet.</p>';
  } else {
    csEl.innerHTML = allCampsites.slice(0, 6).map(c => `
      <div class="cs-status-row">
        <div class="cs-dot ${c.status || 'active'}"></div>
        <div class="cs-name">${c.name}</div>
        <div class="cs-price">₹${(c.price||0).toLocaleString('en-IN')}</div>
      </div>
    `).join('');
  }
}

function animateCounter(id, target) {
  const el = document.getElementById(id);
  if (!el) return;
  let cur = 0;
  const step = Math.max(1, Math.ceil(target / 40));
  const t = setInterval(() => {
    cur = Math.min(cur + step, target);
    el.textContent = cur.toLocaleString('en-IN');
    if (cur >= target) clearInterval(t);
  }, 30);
}

// ===== CAMPSITES TABLE =====
function renderCampsitesTable(list) {
  const data   = list || allCampsites;
  const tbody  = document.getElementById('campsites-tbody');
  const emptyEl= document.getElementById('campsites-empty');

  if (data.length === 0) {
    tbody.innerHTML = '';
    emptyEl.classList.remove('hidden');
    return;
  }
  emptyEl.classList.add('hidden');

  tbody.innerHTML = data.map(c => `
    <tr>
      <td>
        <div class="camp-name-cell">
          <div class="camp-thumb" style="background-image:url('${c.image || ''}')"></div>
          <div>
            <div class="camp-title">${c.name}</div>
            <div class="camp-area">${c.area || ''} &nbsp;·&nbsp; ${c.capacity || ''}</div>
          </div>
        </div>
      </td>
      <td>${typeof c.location === 'object' ? (c.location.address || c.location.city || '') : (c.location || '')}${c.state ? ', ' + c.state : ''}</td>
      <td><span class="type-badge ${(c.type||'').toLowerCase()}">${c.type || ''}</span></td>
      <td><strong>₹${(c.price||0).toLocaleString('en-IN')}</strong></td>
      <td>
        <div class="star-rating">
          <i class="fa-solid fa-star"></i>
          <span>${c.rating || 'N/A'}</span>
        </div>
      </td>
      <td>
        <span class="status-badge ${c.status || 'active'}">
          <span class="status-dot"></span>
          ${c.status || 'Active'}
        </span>
      </td>
      <td>
        <div class="table-actions">
          <button class="btn-icon edit"   title="Edit"   onclick="editCampsite('${c.id}')"><i class="fa-solid fa-pen"></i></button>
          <button class="btn-icon toggle" title="Toggle Status" onclick="toggleStatus('${c.id}')"><i class="fa-solid fa-power-off"></i></button>
          <button class="btn-icon delete" title="Delete" onclick="deleteCampsite('${c.id}')"><i class="fa-solid fa-trash"></i></button>
        </div>
      </td>
    </tr>
  `).join('');
}

function filterTable(q) {
  const filtered = allCampsites.filter(c =>
    c.name?.toLowerCase().includes(q.toLowerCase()) ||
    c.location?.toLowerCase().includes(q.toLowerCase()) ||
    c.state?.toLowerCase().includes(q.toLowerCase())
  );
  renderCampsitesTable(filtered);
}

function filterByType(type) {
  const filtered = type === 'all' ? allCampsites : allCampsites.filter(c => c.type === type);
  renderCampsitesTable(filtered);
}

function filterByStatus(status) {
  const filtered = status === 'all' ? allCampsites : allCampsites.filter(c => (c.status||'active') === status);
  renderCampsitesTable(filtered);
}

async function toggleStatus(id) {
  const c = allCampsites.find(x => x.id === id);
  if (!c) return;
  const newStatus = (c.status === 'active' || !c.status) ? 'inactive' : 'active';
  try {
    await fetch(`${API}/campsites/${id}`, {
      method:  'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': adminToken },
      body:    JSON.stringify({ ...c, status: newStatus }),
    });
    await loadData();
    renderCampsitesTable();
    showToast(`Campsite marked as ${newStatus}.`, 'info');
  } catch {
    showToast('Cannot connect to server.', 'error');
  }
}

function deleteCampsite(id) {
  openConfirm('Delete Campsite?', 'This will permanently remove this campsite listing.', async () => {
    try {
      await fetch(`${API}/campsites/${id}`, {
        method:  'DELETE',
        headers: { 'x-admin-token': adminToken },
      });
      await loadData();
      renderCampsitesTable();
      renderDashboard();
      showToast('Campsite deleted.', 'error');
    } catch {
      showToast('Cannot connect to server.', 'error');
    }
  }, 'Delete');
}

function editCampsite(id) {
  const c = allCampsites.find(x => x.id === id);
  if (!c) return;

  editingId = id;
  navigateTo('add-campsite', null);
  document.getElementById('form-view-title').textContent = 'Edit Campsite';
  document.getElementById('form-view-sub').textContent   = `Editing: ${c.name}`;
  document.getElementById('save-btn-text').textContent   = 'Update Campsite';

  // Populate fields
  document.getElementById('edit-id').value      = id;
  document.getElementById('f-name').value       = c.name       || '';
  document.getElementById('f-type').value       = c.type       || '';
  document.getElementById('f-location').value   = c.location   || '';
  document.getElementById('f-state').value      = c.state      || '';
  document.getElementById('f-price').value      = c.price      || '';
  document.getElementById('f-capacity').value   = c.capacity   || '';
  document.getElementById('f-area').value       = c.area       || '';
  document.getElementById('f-altitude').value   = c.altitude   || '';
  document.getElementById('f-difficulty').value = c.difficulty || '';
  document.getElementById('f-season').value     = c.bestSeason || '';
  document.getElementById('f-nearest').value    = c.nearestCity|| '';
  document.getElementById('f-rating').value     = c.rating     || '';
  document.getElementById('f-image').value      = c.image      || '';
  document.getElementById('f-description').value= c.description|| '';
  document.getElementById('f-weather').value    = c.weather    || '';
  document.getElementById('f-cancel').value     = c.cancelPolicy|| '';
  document.getElementById('f-tips').value       = (c.tips||[]).join('\n');
  document.getElementById('f-status').value     = c.status     || 'active';
  document.getElementById('f-featured').value   = c.featured   || 'no';

  if (c.image) previewImage(c.image);

  // Included items
  const iEl = document.getElementById('included-items');
  iEl.innerHTML = '';
  (c.included || []).forEach(v => addIncludedItem(v));

  // Activity items
  const aEl = document.getElementById('activity-items');
  aEl.innerHTML = '';
  (c.activities || []).forEach(v => addActivityItem(v));

  // Facility checkboxes
  document.querySelectorAll('.facility-check').forEach(el => {
    const lbl = el.querySelector('span').textContent;
    const checked = (c.facilities || []).some(f => f.label === lbl);
    el.classList.toggle('selected', checked);
  });

  updateDescCount();
  setTimeout(() => document.getElementById('view-add-campsite').scrollIntoView({ behavior: 'smooth' }), 100);
}

// ===== CAMPSITE FORM =====
async function saveCampsite(e) {
  e.preventDefault();

  const id = editingId || 'camp_' + Date.now();

  // Collect included items
  const included = [...document.querySelectorAll('#included-items .inline-item input')]
    .map(i => i.value.trim()).filter(Boolean);

  // Collect activities
  const activities = [...document.querySelectorAll('#activity-items .inline-item input')]
    .map(i => i.value.trim()).filter(Boolean);

  // Collect selected facilities
  const facilities = [...document.querySelectorAll('.facility-check.selected')].map(el => ({
    icon:  el.dataset.icon,
    label: el.querySelector('span').textContent,
  }));

  // Tips from textarea
  const tips = document.getElementById('f-tips').value.split('\n').map(t => t.trim()).filter(Boolean);

  const campsite = {
    id,
    name:         document.getElementById('f-name').value.trim(),
    type:         document.getElementById('f-type').value,
    location:     document.getElementById('f-location').value.trim(),
    state:        document.getElementById('f-state').value,
    price:        parseInt(document.getElementById('f-price').value) || 0,
    capacity:     document.getElementById('f-capacity').value.trim(),
    area:         document.getElementById('f-area').value.trim(),
    altitude:     document.getElementById('f-altitude').value.trim(),
    difficulty:   document.getElementById('f-difficulty').value,
    bestSeason:   document.getElementById('f-season').value.trim(),
    nearestCity:  document.getElementById('f-nearest').value.trim(),
    rating:       parseFloat(document.getElementById('f-rating').value) || 4.5,
    reviews:      editingId ? (allCampsites.find(c => c.id === editingId)?.reviews || 0) : 0,
    image:        document.getElementById('f-image').value.trim(),
    description:  document.getElementById('f-description').value.trim(),
    weather:      document.getElementById('f-weather').value.trim(),
    cancelPolicy: document.getElementById('f-cancel').value.trim(),
    status:       document.getElementById('f-status').value,
    featured:     document.getElementById('f-featured').value,
    included, activities, facilities, tips,
  };

  const isEditing = !!editingId;
  const url    = isEditing ? `${API}/campsites/${editingId}` : `${API}/campsites`;
  const method = isEditing ? 'PUT' : 'POST';

  try {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', 'x-admin-token': adminToken },
      body:    JSON.stringify(campsite),
    });

    if (res.ok) {
      await loadData();
      editingId = null;
      showToast(isEditing ? 'Campsite updated!' : '🎉 Campsite published successfully!', 'success');
      navigateTo('campsites', null);
    } else {
      const err = await res.json();
      showToast('Error: ' + err.error, 'error');
    }
  } catch {
    showToast('Cannot connect to server.', 'error');
  }
}

function resetForm() {
  editingId = null;
  document.getElementById('campsite-form').reset();
  document.getElementById('edit-id').value = '';
  document.getElementById('included-items').innerHTML = '';
  document.getElementById('activity-items').innerHTML = '';
  document.getElementById('img-preview').classList.add('hidden');
  document.querySelectorAll('.facility-check').forEach(el => el.classList.remove('selected'));
  updateDescCount();
}

// ===== INCLUDED / ACTIVITY DYNAMIC ITEMS =====
function addIncludedItem(val = '') {
  const el = document.getElementById('included-items');
  const div = document.createElement('div');
  div.className = 'inline-item';
  div.innerHTML = `
    <input type="text" placeholder="e.g. Breakfast + Dinner (Himachali cuisine)" value="${val}"/>
    <button type="button" class="btn-remove-item" onclick="this.parentElement.remove()">
      <i class="fa-solid fa-xmark"></i>
    </button>
  `;
  el.appendChild(div);
  div.querySelector('input').focus();
}

function addActivityItem(val = '') {
  const el = document.getElementById('activity-items');
  const div = document.createElement('div');
  div.className = 'inline-item';
  div.innerHTML = `
    <input type="text" placeholder="e.g. White Water Rafting" value="${val}"/>
    <button type="button" class="btn-remove-item" onclick="this.parentElement.remove()">
      <i class="fa-solid fa-xmark"></i>
    </button>
  `;
  el.appendChild(div);
  div.querySelector('input').focus();
}

// ===== FACILITIES CHECKBOXES =====
function renderFacilitiesCheckboxes() {
  const el = document.getElementById('facilities-checkboxes');
  if (!el) return;
  el.innerHTML = FACILITIES_LIST.map(f => `
    <label class="facility-check" data-icon="${f.icon}" onclick="toggleFacility(this)">
      <input type="checkbox"/>
      <i class="fa-solid ${f.icon}"></i>
      <span>${f.label}</span>
    </label>
  `).join('');
}

function toggleFacility(el) {
  el.classList.toggle('selected');
}

// ===== IMAGE PREVIEW =====
function previewImage(url) {
  const el = document.getElementById('img-preview');
  if (url && url.startsWith('http')) {
    el.style.backgroundImage = `url('${url}')`;
    el.classList.remove('hidden');
  } else {
    el.classList.add('hidden');
  }
}

// ===== DESC COUNTER =====
function initDescCounter() {
  const ta = document.getElementById('f-description');
  if (ta) ta.addEventListener('input', updateDescCount);
}

function updateDescCount() {
  const ta = document.getElementById('f-description');
  const counter = document.getElementById('desc-count');
  if (ta && counter) counter.textContent = ta.value.length;
}

// ===== BOOKINGS TABLE =====
function renderBookingsTable(list) {
  const tbody  = document.getElementById('bookings-tbody');
  const emptyEl= document.getElementById('bookings-empty');

  if (!list || list.length === 0) {
    tbody.innerHTML = '';
    emptyEl.classList.remove('hidden');
    return;
  }
  emptyEl.classList.add('hidden');

  tbody.innerHTML = [...list].reverse().map(b => `
    <tr>
      <td><code style="font-size:0.78rem;color:#7c3aed">${b.ref || 'N/A'}</code></td>
      <td>
        <div style="font-weight:600">${b.fname} ${b.lname}</div>
        <div style="font-size:0.75rem;color:#94a3b8">${b.email}</div>
      </td>
      <td>${b.campsite || '—'}</td>
      <td>${formatDate(b.checkin)}</td>
      <td>${formatDate(b.checkout)}</td>
      <td style="text-align:center">${b.guests || 1}</td>
      <td><strong style="color:var(--primary)">₹${(b.total||0).toLocaleString('en-IN')}</strong></td>
      <td><span class="status-badge ${b.status||'confirmed'}"><span class="status-dot"></span>${b.status||'confirmed'}</span></td>
      <td>
        <div class="table-actions">
          <button class="btn-icon view" title="View Details" onclick="viewBooking('${b.ref}')"><i class="fa-solid fa-eye"></i></button>
          <button class="btn-icon edit" title="Mark Confirmed" onclick="updateBookingStatus('${b.ref}','confirmed')"><i class="fa-solid fa-check"></i></button>
          <button class="btn-icon delete" title="Cancel Booking" onclick="updateBookingStatus('${b.ref}','cancelled')"><i class="fa-solid fa-ban"></i></button>
        </div>
      </td>
    </tr>
  `).join('');
}

function filterBookings(status) {
  const filtered = status === 'all' ? allBookings : allBookings.filter(b => b.status === status);
  renderBookingsTable(filtered);
}

async function updateBookingStatus(ref, status) {
  const b = allBookings.find(x => x.ref === ref);
  if (!b) return;
  try {
    await fetch(`${API}/bookings/${ref}`, {
      method:  'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': adminToken },
      body:    JSON.stringify({ ...b, status }),
    });
    await loadData();
    renderBookingsTable(allBookings);
    updatePendingBadge();
    showToast(`Booking ${ref} marked as ${status}.`, status === 'confirmed' ? 'success' : 'error');
  } catch {
    showToast('Cannot connect to server.', 'error');
  }
}

function viewBooking(ref) {
  const b = allBookings.find(x => x.ref === ref);
  if (!b) return;
  const nights = Math.max(1, (new Date(b.checkout) - new Date(b.checkin)) / (1000*60*60*24));
  const gst = Math.round((b.total||0) / 1.18 * 0.18);

  document.getElementById('booking-detail-inner').innerHTML = `
    <div class="bd-header">
      <div class="bd-ref">Booking Reference</div>
      <div class="bd-campname">${b.campsite}</div>
      <div style="font-size:0.88rem;color:rgba(255,255,255,0.65);margin-bottom:4px">
        <i class="fa-solid fa-location-dot" style="color:#7dd95a;margin-right:5px"></i>${b.campsite}
      </div>
      <div class="bd-status-row">
        <span class="status-badge ${b.status||'confirmed'}"><span class="status-dot"></span>${b.status||'confirmed'}</span>
        <code style="color:rgba(255,255,255,0.5);font-size:0.78rem">${b.ref}</code>
      </div>
    </div>
    <div class="bd-body">
      <div class="bd-row"><span class="bd-label">Guest Name</span><span class="bd-value">${b.fname} ${b.lname}</span></div>
      <div class="bd-row"><span class="bd-label">Email</span><span class="bd-value">${b.email}</span></div>
      <div class="bd-row"><span class="bd-label">Phone</span><span class="bd-value">${b.phone || '—'}</span></div>
      <div class="bd-row"><span class="bd-label">Check-In</span><span class="bd-value">${formatDate(b.checkin)}</span></div>
      <div class="bd-row"><span class="bd-label">Check-Out</span><span class="bd-value">${formatDate(b.checkout)}</span></div>
      <div class="bd-row"><span class="bd-label">Nights</span><span class="bd-value">${nights}</span></div>
      <div class="bd-row"><span class="bd-label">Guests</span><span class="bd-value">${b.guests}</span></div>
      <div class="bd-row"><span class="bd-label">Special Requests</span><span class="bd-value">${b.requests || 'None'}</span></div>
      <div class="bd-row"><span class="bd-label">GST (18%)</span><span class="bd-value">₹${gst.toLocaleString('en-IN')}</span></div>
      <div class="bd-row"><span class="bd-label" style="font-weight:800;color:var(--text)">Total Paid</span><span class="bd-value" style="font-size:1.1rem;font-weight:900;color:var(--primary)">₹${(b.total||0).toLocaleString('en-IN')}</span></div>
      <div class="bd-row"><span class="bd-label">Booked On</span><span class="bd-value">${b.bookedOn ? new Date(b.bookedOn).toLocaleString('en-IN') : '—'}</span></div>
    </div>
    <div class="bd-actions">
      <button class="btn-primary btn-sm" onclick="updateBookingStatus('${b.ref}','confirmed');closeBookingDetail()"><i class="fa-solid fa-check"></i> Confirm</button>
      <button class="btn-danger btn-sm"  onclick="updateBookingStatus('${b.ref}','cancelled');closeBookingDetail()"><i class="fa-solid fa-ban"></i> Cancel</button>
      <button class="btn-secondary btn-sm" onclick="closeBookingDetail()">Close</button>
    </div>
  `;

  document.getElementById('booking-detail-overlay').classList.remove('hidden');
}

function closeBookingDetail() {
  document.getElementById('booking-detail-overlay').classList.add('hidden');
}

function exportBookingsCSV() {
  if (allBookings.length === 0) { showToast('No bookings to export.', 'info'); return; }
  const headers = ['Ref', 'First Name', 'Last Name', 'Email', 'Phone', 'Campsite', 'Check-In', 'Check-Out', 'Guests', 'Total', 'Status'];
  const rows = allBookings.map(b => [
    b.ref, b.fname, b.lname, b.email, b.phone||'', b.campsite,
    b.checkin, b.checkout, b.guests, b.total, b.status||'confirmed'
  ]);
  const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'WildCamp_Bookings_' + new Date().toISOString().slice(0,10) + '.csv';
  a.click();
  showToast('CSV exported successfully!', 'success');
}

// ===== GLOBAL SEARCH =====
function globalSearch(q) {
  if (!q) return;
  const ql = q.toLowerCase();
  const foundCamp = allCampsites.filter(c =>
    c.name?.toLowerCase().includes(ql) || c.location?.toLowerCase().includes(ql)
  );
  if (foundCamp.length && currentView !== 'campsites') {
    navigateTo('campsites', null);
  }
  renderCampsitesTable(foundCamp);
}

// ===== PENDING BADGE =====
function updatePendingBadge() {
  const count = allBookings.filter(b => b.status === 'pending').length;
  const badge = document.getElementById('pending-badge');
  if (badge) {
    badge.textContent = count;
    badge.style.display = count > 0 ? 'inline-block' : 'none';
  }
}

function updateRequestsBadge() {
  const count = allCampsites.filter(c => c.status === 'pending_approval').length;
  const badge = document.getElementById('requests-badge');
  if (badge) {
    badge.textContent = count;
    badge.style.display = count > 0 ? 'inline-block' : 'none';
  }
}

// ===== PROPERTY REQUESTS =====
let filteredRequests = [];

function renderRequestsTable() {
  const requests = allCampsites.filter(c => c.status === 'pending_approval');
  filteredRequests = requests;
  const tbody = document.getElementById('requests-tbody');
  const empty = document.getElementById('requests-empty');

  tbody.innerHTML = '';
  
  if (requests.length === 0) {
    empty.classList.remove('hidden');
    return;
  }

  empty.classList.add('hidden');
  
  requests.forEach(req => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>
        <div class="camp-name-cell">
          <div class="camp-thumb" style="background-image: url('${req.image || ''}')"></div>
          <div>
            <div class="camp-title">${req.name}</div>
            <div class="camp-area">${req.type || 'Tent'}</div>
          </div>
        </div>
      </td>
      <td>
        <div style="font-weight: 600;">${req.onboardingData?.basicInfo?.propertyName || req.name}</div>
      </td>
      <td>${typeof req.location === 'object' ? (req.location.address || req.location.city || '—') : (req.location || '—')}</td>
      <td>${req.submittedAt ? new Date(req.submittedAt).toLocaleDateString() : '—'}</td>
      <td><span class="status-badge pending_approval">Pending Approval</span></td>
      <td>
        <div class="table-actions">
          <button class="btn-icon view" title="View Details" onclick="viewRequestDetails('${req.id}')">
            <i class="fa-solid fa-eye"></i>
          </button>
          <button class="btn-icon edit" title="Approve" onclick="approveProperty('${req.id}')" style="color: var(--primary); border-color: var(--primary);">
            <i class="fa-solid fa-check"></i>
          </button>
          <button class="btn-icon delete" title="Reject" onclick="rejectProperty('${req.id}')">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(row);
  });
}

function filterRequestsTable(query) {
  const q = query.toLowerCase();
  const rows = document.querySelectorAll('#requests-tbody tr');
  rows.forEach(row => {
    const text = row.innerText.toLowerCase();
    row.style.display = text.includes(q) ? '' : 'none';
  });
}

function viewRequestDetails(id) {
  const req = allCampsites.find(c => c.id === id);
  if (!req) return;

  const content = document.getElementById('request-details-content');
  const o = req.onboardingData || {};
  
  content.innerHTML = `
    <div class="request-details-grid">
      <!-- Left Column: Basic & Location -->
      <div>
        <div class="request-section">
          <h4><i class="fa-solid fa-info-circle"></i> Basic Info</h4>
          <div class="detail-item"><span class="detail-label">Property Name:</span><span class="detail-value">${o.basicInfo?.propertyName || req.name}</span></div>
          <div class="detail-item"><span class="detail-label">Property Type:</span><span class="detail-value">${o.basicInfo?.propertyType || req.type || 'Tent'}</span></div>
          <div class="detail-item"><span class="detail-label">Description:</span><div class="detail-value" style="margin-top:5px; font-size: 0.85rem;">${o.basicInfo?.description || req.description || '—'}</div></div>
        </div>
        
        <div class="request-section">
          <h4><i class="fa-solid fa-location-dot"></i> Location</h4>
          <div class="detail-item"><span class="detail-label">Address:</span><span class="detail-value">${o.location?.address || (typeof req.location === 'object' ? req.location.address : req.location) || '—'}</span></div>
          <div class="detail-item"><span class="detail-label">City:</span><span class="detail-value">${o.location?.city || '—'}</span></div>
          <div class="detail-item"><span class="detail-label">State:</span><span class="detail-value">${o.location?.state || req.state || '—'}</span></div>
        </div>

        <div class="request-section">
          <h4><i class="fa-solid fa-star"></i> Amenities</h4>
          <div class="detail-value">
            ${(o.amenities?.selected || req.facilities || []).map(a => `<span class="amenity-tag">${a}</span>`).join('') || 'None selected'}
          </div>
        </div>
      </div>

      <!-- Right Column: Tents & Policies -->
      <div>
        <div class="request-section">
          <h4><i class="fa-solid fa-campground"></i> Tents (${(o.tents || []).length})</h4>
          <div style="max-height: 200px; overflow-y: auto;">
            ${(o.tents || []).map(t => `
              <div class="tent-detail-card">
                <h5>${t.type || 'Tent'}</h5>
                <div class="detail-item" style="font-size: 0.8rem;"><span class="detail-label">Sleeps:</span> ${t.capacity || '—'} adults</div>
                <div class="detail-item" style="font-size: 0.8rem;"><span class="detail-label">View:</span> ${t.view || '—'}</div>
                <div class="detail-item" style="font-size: 0.8rem;"><span class="detail-label">Price:</span> ₹${t.price || req.price || '0'}/night</div>
              </div>
            `).join('') || 'No tents listed'}
          </div>
        </div>

        <div class="request-section">
          <h4><i class="fa-solid fa-shield-halved"></i> Policies</h4>
          <div class="detail-item"><span class="detail-label">Check-in:</span><span class="detail-value">${o.policies?.checkIn || '12:00 PM'}</span></div>
          <div class="detail-item"><span class="detail-label">Check-out:</span><span class="detail-value">${o.policies?.checkOut || '11:00 AM'}</span></div>
          <div class="detail-item"><span class="detail-label">Cancellation:</span><span class="detail-value">${o.policies?.cancellation || req.cancelPolicy || 'Flexible'}</span></div>
        </div>

        <div class="request-section">
          <h4><i class="fa-solid fa-images"></i> Media</h4>
          <div class="detail-item"><span class="detail-label">Photos:</span><span class="detail-value">${o.media?.photoCount || 0} uploaded</span></div>
          <div class="detail-item"><span class="detail-label">Videos:</span><span class="detail-value">${o.media?.videoCount || 0} uploaded</span></div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('rm-approve-btn').onclick = () => approveProperty(req.id);
  document.getElementById('rm-reject-btn').onclick = () => rejectProperty(req.id);

  document.getElementById('request-modal').classList.remove('hidden');
}

function closeRequestModal() {
  document.getElementById('request-modal').classList.add('hidden');
}

async function approveProperty(id) {
  openConfirm('Approve Property?', 'This will make the property live for bookings.', async () => {
    try {
      const res = await fetch(`${API}/campsites/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'x-admin-token': adminToken 
        },
        body: JSON.stringify({ status: 'active' })
      });
      
      if (res.ok) {
        showToast('Property approved and live!', 'success');
        closeRequestModal();
        await loadData();
        renderRequestsTable();
        updateRequestsBadge();
      } else {
        const err = await res.json();
        showToast(err.error || 'Failed to approve property.', 'error');
      }
    } catch (err) {
      showToast('Connection error.', 'error');
    }
  }, 'Approve');
}

async function rejectProperty(id) {
  openConfirm('Reject Property?', 'This property request will be marked as rejected.', async () => {
    try {
      const res = await fetch(`${API}/campsites/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'x-admin-token': adminToken 
        },
        body: JSON.stringify({ status: 'rejected' })
      });
      
      if (res.ok) {
        showToast('Property request rejected.', 'info');
        closeRequestModal();
        await loadData();
        renderRequestsTable();
        updateRequestsBadge();
      } else {
        const err = await res.json();
        showToast(err.error || 'Failed to reject property.', 'error');
      }
    } catch (err) {
      showToast('Connection error.', 'error');
    }
  }, 'Reject');
}

// ===== CLEAR DATA =====
function clearAllData() {
  openConfirm('Clear All Data?', 'This will permanently delete all campsites and bookings.', async () => {
    try {
      const headers = { 'x-admin-token': adminToken };
      await Promise.all([
        ...allBookings.map(b  => fetch(`${API}/bookings/${b.ref}`,   { method: 'DELETE', headers })),
        ...allCampsites.map(c => fetch(`${API}/campsites/${c.id}`,   { method: 'DELETE', headers })),
      ]);
      await loadData();
      renderDashboard();
      showToast('All data cleared.', 'error');
    } catch {
      showToast('Cannot connect to server.', 'error');
    }
  }, 'Delete');
}

// ===== CONFIRM MODAL =====
function openConfirm(title, msg, cb, okText = 'Confirm') {
  confirmCb = cb;
  const okBtn = document.getElementById('confirm-ok');
  okBtn.textContent = okText;
  
  // Set button style based on action
  if (okText === 'Delete' || okText === 'Reject') {
    okBtn.className = 'btn-danger';
  } else if (okText === 'Approve') {
    okBtn.className = 'btn-success';
  } else {
    okBtn.className = 'btn-primary';
  }

  document.getElementById('confirm-title').textContent = title;
  document.getElementById('confirm-msg').textContent   = msg;
  document.getElementById('confirm-ok').onclick = () => { closeConfirm(); cb && cb(); };
  document.getElementById('confirm-overlay').classList.remove('hidden');
}

function closeConfirm() {
  document.getElementById('confirm-overlay').classList.add('hidden');
  confirmCb = null;
}

// ===== TOAST =====
function showToast(message, type = 'success') {
  const icons = { success: 'fa-circle-check', error: 'fa-circle-xmark', info: 'fa-circle-info' };
  const t = document.getElementById('admin-toast');
  t.className = `admin-toast ${type}`;
  t.innerHTML = `<i class="fa-solid ${icons[type] || 'fa-circle-info'}"></i> ${message}`;
  t.classList.add('show');
  clearTimeout(t._t);
  t._t = setTimeout(() => t.classList.remove('show'), 3200);
}

// ===== DATE FORMATTER =====
function formatDate(d) {
  if (!d) return '—';
  return new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

// ===== ORIGINAL 6 CAMPSITES — now seeded in data/campsites.json on the server =====
// getOriginalCampsites() is no longer needed; data is managed by the Express API.

function getOriginalCampsites() { /* data lives in data/campsites.json */ }

// Seed data and migration are handled server-side.
// The Express API is the single source of truth — no localStorage for data.

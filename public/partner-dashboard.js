// public/partner-dashboard.js

// Auth check
const token = localStorage.getItem('host_token');
const hostName = localStorage.getItem('host_name');

if (!token) {
  window.location.href = '/partner.html';
}

document.getElementById('user-name').innerText = hostName || 'Partner';

// Toast
function showToast(msg) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerText = msg;
  container.appendChild(toast);
  setTimeout(() => toast.classList.add('show'), 100);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Profile Dropdown
function toggleProfileMenu() {
  const dropdown = document.getElementById('profile-dropdown');
  if (dropdown) {
    dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
  }
}

// Close dropdown if clicked outside
window.addEventListener('click', (e) => {
  if (!e.target.closest('.user-profile')) {
    const dropdown = document.getElementById('profile-dropdown');
    if (dropdown) dropdown.style.display = 'none';
  }
});

// Tab Switching
function switchTab(tabId, el) {
  document.querySelectorAll('.sidebar-menu li').forEach(li => li.classList.remove('active'));
  el.classList.add('active');
  
  document.getElementById('view-properties').classList.remove('active');
  document.getElementById('view-add-property').classList.remove('active');
  
  document.getElementById(`view-${tabId}`).classList.add('active');
  document.getElementById('dash-title').innerText = tabId === 'properties' ? 'My Properties' : 'Add New Property';
  
  if (tabId === 'properties') {
    fetchProperties();
  }
}

// Add Property Tabs Logic
function switchApTab(tabId, el) {
  // Update sidebar active state
  document.querySelectorAll('.ap-tab-item').forEach(li => li.classList.remove('active'));
  if(el) {
    el.classList.add('active');
  } else {
    const backupEl = document.querySelector(`.ap-tab-item[data-tab="${tabId}"]`);
    if(backupEl) backupEl.classList.add('active');
  }
  
  // Hide all content, show active
  document.querySelectorAll('.ap-tab-content').forEach(c => c.classList.remove('active'));
  const targetTab = document.getElementById(`tab-${tabId}`);
  if(targetTab) targetTab.classList.add('active');

  // Update Footer buttons based on tab
  const nextBtn = document.getElementById('btn-ap-next');
  const submitBtn = document.getElementById('btn-submit-prop');
  
  if (tabId === 'pricing') {
    if(nextBtn) nextBtn.style.display = 'none';
    if(submitBtn) submitBtn.style.display = 'block';
  } else {
    if(nextBtn) nextBtn.style.display = 'block';
    if(submitBtn) submitBtn.style.display = 'none';
  }
}

function nextApTab() {
  const tabs = ['basic-info', 'amenities', 'photos', 'pricing'];
  const activeTabEl = document.querySelector('.ap-tab-content.active');
  if (!activeTabEl) return;
  const currentId = activeTabEl.id.replace('tab-', '');
  const currentIndex = tabs.indexOf(currentId);
  
  if (currentIndex < tabs.length - 1) {
    switchApTab(tabs[currentIndex + 1]);
  }
}

// Fetch Properties
async function fetchProperties() {
  try {
    const res = await fetch('/api/hosts/properties', {
      headers: { 'x-user-token': token }
    });
    if (res.status === 401) {
      localStorage.removeItem('host_token');
      window.location.href = '/partner.html';
      return;
    }
    const camps = await res.json();
    renderProperties(camps);
  } catch (err) {
    showToast('Failed to load properties.');
  }
}

function renderProperties(camps) {
  const grid = document.getElementById('prop-grid');
  const empty = document.getElementById('no-props-msg');
  const addBtn = document.getElementById('btn-add-new-header');
  grid.innerHTML = '';
  
  if (camps.length === 0) {
    empty.style.display = 'block';
    if(addBtn) addBtn.style.display = 'none';
  } else {
    empty.style.display = 'none';
    if(addBtn) addBtn.style.display = 'block';

    // Count pending approval properties
    const pendingCount = camps.filter(c => c.status === 'pending_approval').length;
    const notifEl = document.getElementById('pending-approval-notif');
    if (notifEl) {
      if (pendingCount > 0) {
        notifEl.style.display = 'flex';
        notifEl.querySelector('#pending-count').textContent = pendingCount;
      } else {
        notifEl.style.display = 'none';
      }
    }

    camps.forEach(c => {
      // Build status badge based on property status
      let badgeHtml = '';
      const status = (c.status || 'active').toLowerCase();
      if (status === 'pending_approval') {
        badgeHtml = `<span style="color:#b45309; background:#fef3c7; border:1px solid #fde68a; padding:3px 10px; border-radius:50px; font-size:12px; font-weight:700; display:inline-flex; align-items:center; gap:5px;">
          <i class="fa-solid fa-clock" style="font-size:10px;"></i> Pending Approval
        </span>`;
      } else if (status === 'active') {
        badgeHtml = `<span style="color:var(--primary); font-weight:700; display:inline-flex; align-items:center; gap:4px;">
          <i class="fa-solid fa-check-circle"></i> ACTIVE
        </span>`;
      } else {
        badgeHtml = `<span style="color:#64748b; font-weight:700; display:inline-flex; align-items:center; gap:4px;">
          <i class="fa-solid fa-circle-minus"></i> ${status.toUpperCase()}
        </span>`;
      }

      grid.innerHTML += `
        <div class="prop-card">
          <img src="${c.image}" class="prop-img" alt="${c.name}" onerror="this.src='https://images.unsplash.com/photo-1534880606858-29b0e8a24e8d?w=900'"/>
          <div class="prop-body">
            <div class="prop-title">${c.name}</div>
            <div class="prop-loc"><i class="fa-solid fa-location-dot"></i> ${c.location || '—'}, ${c.state || '—'}</div>
            <div class="prop-meta">
              <span>₹${(c.price || 0).toLocaleString('en-IN')}/night</span>
              ${badgeHtml}
            </div>
          </div>
        </div>
      `;
    });
  }
}

// Add Property logic
function promptPhotoUrl() {
  const url = prompt("Enter an image URL for the campsite:", "https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?w=900");
  if (url) {
    document.getElementById('propImage').value = url;
    document.getElementById('img-preview-text').style.display = 'block';
  }
}

async function submitNewProperty(e) {
  e.preventDefault();
  const btn = document.getElementById('btn-submit-prop');
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
  
  const payload = {
    name: document.getElementById('propName').value,
    location: document.getElementById('propLocation').value,
    state: document.getElementById('propState').value,
    type: document.getElementById('propType').value,
    price: document.getElementById('propPrice').value,
    capacity: document.getElementById('propCapacity').value,
    description: document.getElementById('propDesc').value,
    image: document.getElementById('propImage').value,
  };

  try {
    const res = await fetch('/api/hosts/properties', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'x-user-token': token
      },
      body: JSON.stringify(payload)
    });
    
    if (res.ok) {
      showToast('🎉 Property published successfully!');
      document.getElementById('add-prop-form').reset();
      document.getElementById('img-preview-text').style.display = 'none';
      setTimeout(() => {
        document.querySelectorAll('.sidebar-menu li')[0].click();
      }, 1000);
    } else {
      const data = await res.json();
      showToast('⚠️ ' + data.error);
    }
  } catch (err) {
    showToast('⚠️ Error connecting to server.');
  } finally {
    btn.innerText = 'Publish Property';
  }
}

// Logout
async function handleLogout() {
  if (confirm('Are you sure you want to sign out?')) {
    try {
      await fetch('/api/hosts/logout', { method: 'POST', headers: { 'x-user-token': token }});
    } catch(e) {}
    localStorage.removeItem('host_token');
    localStorage.removeItem('host_name');
    window.location.href = '/partner.html';
  }
}

// Init
fetchProperties();

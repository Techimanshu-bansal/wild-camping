// public/partner.js

// ===== TOAST & MODAL =====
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

function openModal(id) {
  const m = document.getElementById(id);
  if (m) {
    m.classList.add('active');
    document.body.style.overflow = 'hidden';
    if (id === 'host-login-modal') {
      document.getElementById('login-step-otp').style.display = 'none';
      document.getElementById('login-step-phone').style.display = 'block';
      let devBox = document.getElementById('dev-otp-box');
      if(devBox) devBox.style.display = 'none';
      let otpInput = document.getElementById('login-otp');
      if(otpInput) otpInput.value = '';
    }
  }
}

function closeModal(id) {
  const m = document.getElementById(id);
  if (m) {
    m.classList.remove('active');
    document.body.style.overflow = '';
  }
}

// Close modals on outside click
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      if (overlay.id === 'profile-modal') {
        if (confirm('Are you sure you want to leave? Your profile is incomplete and you will be signed out.')) {
          performSignOut();
          closeModal(overlay.id);
        }
      } else {
        closeModal(overlay.id);
      }
    }
  });
});

async function performSignOut() {
  const token = localStorage.getItem('host_token');
  if (token) {
    try {
      await fetch('/api/hosts/logout', { method: 'POST', headers: { 'x-user-token': token } });
    } catch(e) {}
  }
  localStorage.removeItem('host_token');
  localStorage.removeItem('host_name');
  window.location.href = '/partner.html';
}

// Scroll Reveal
function reveal() {
  const reveals = document.querySelectorAll('.reveal');
  for (let i = 0; i < reveals.length; i++) {
    const windowHeight = window.innerHeight;
    const elementTop = reveals[i].getBoundingClientRect().top;
    if (elementTop < windowHeight - 50) {
      reveals[i].classList.add('visible');
    }
  }
}
window.addEventListener('scroll', reveal);
reveal();

// Accordion Feature Showcase
document.querySelectorAll('.acc-item').forEach(item => {
  item.addEventListener('click', () => {
    if (item.classList.contains('active')) return;

    // Remove active from all
    document.querySelectorAll('.acc-item').forEach(i => i.classList.remove('active'));
    // Add active to clicked
    item.classList.add('active');

    // Change image with fade effect
    const imgEl = document.getElementById('showcase-img');
    const newSrc = item.getAttribute('data-img');
    
    imgEl.classList.add('fade');
    setTimeout(() => {
      imgEl.src = newSrc;
      imgEl.onload = () => {
        imgEl.classList.remove('fade');
      };
    }, 250);
  });
});

// ===== AUTH & OTP HANDLERS =====
let currentPhone = '';
let loginToken = '';

async function handleSendOtp(e) {
  e.preventDefault();
  const phone = document.getElementById('login-phone').value.replace(/\D/g, '');
  if (phone.length !== 10) return showToast('⚠️ Enter a valid 10-digit mobile number.');
  document.getElementById('btn-send-otp').innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
  try {
    const res = await fetch('/api/hosts/otp/send', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone })
    });
    const data = await res.json();
    document.getElementById('btn-send-otp').innerText = 'Send OTP';
    if (!res.ok) return showToast('⚠️ ' + data.error);
    
    currentPhone = phone;
    document.getElementById('display-phone').innerText = '+91 ' + phone;
    document.getElementById('login-step-phone').style.display = 'none';
    document.getElementById('login-step-otp').style.display = 'block';
    if (data.devOtp) {
      document.getElementById('dev-otp-box').style.display = 'flex';
      document.getElementById('dev-otp-val').innerText = data.devOtp;
    }
  } catch (err) {
    document.getElementById('btn-send-otp').innerText = 'Send OTP';
    showToast('⚠️ Could not connect to server.');
  }
}

function changePhoneNumber() {
  document.getElementById('login-step-otp').style.display = 'none';
  document.getElementById('login-step-phone').style.display = 'block';
  document.getElementById('login-otp').value = '';
  document.getElementById('dev-otp-box').style.display = 'none';
}

async function handleVerifyOtp(e) {
  e.preventDefault();
  const otp = document.getElementById('login-otp').value.replace(/\D/g, '');
  if (otp.length !== 6) return showToast('⚠️ Enter the 6-digit OTP.');
  document.getElementById('btn-verify-otp').innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
  try {
    const res = await fetch('/api/hosts/otp/verify', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: currentPhone, otp })
    });
    const data = await res.json();
    document.getElementById('btn-verify-otp').innerText = 'Verify & Access';
    if (!res.ok) return showToast('⚠️ ' + data.error);
    
    loginToken = data.token;
    localStorage.setItem('host_token', loginToken);
    
    closeModal('host-login-modal');
    
    if (data.isNewUser || !data.user.isProfileComplete) {
      document.getElementById('profile-name').value = data.user.name || '';
      document.getElementById('profile-email').value = data.user.email || '';
      document.getElementById('profile-phone-group').style.display = 'none';
      document.getElementById('profile-otp-group').style.display = 'none';
      openModal('profile-modal');
    } else {
      finalizeSignIn(data.user.name || 'Partner');
    }
  } catch (err) {
    document.getElementById('btn-verify-otp').innerText = 'Verify & Access';
    showToast('⚠️ Could not connect to server.');
  }
}

let profileNeedsPhone = false;

async function handleCompleteProfile(e) {
  e.preventDefault();
  const name = document.getElementById('profile-name').value.trim();
  const email = document.getElementById('profile-email').value.trim();
  
  if (!name) return showToast('⚠️ Full Name is required.');
  
  const payload = { name, email };
  
  if (profileNeedsPhone) {
    const phone = document.getElementById('profile-phone').value.replace(/\D/g, '');
    const otp = document.getElementById('profile-otp').value.replace(/\D/g, '');
    if (phone.length !== 10) return showToast('⚠️ Enter a valid 10-digit mobile number.');
    if (otp.length !== 6) return showToast('⚠️ Enter the 6-digit OTP to verify your phone.');
    payload.phone = phone;
    payload.otp = otp;
  }
  
  document.getElementById('btn-save-profile').innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
  try {
    const res = await fetch('/api/hosts/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-user-token': localStorage.getItem('host_token') },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    document.getElementById('btn-save-profile').innerText = 'Complete Sign Up';
    if (!res.ok) return showToast('⚠️ ' + data.error);
    
    closeModal('profile-modal');
    finalizeSignIn(data.user.name);
  } catch (err) {
    document.getElementById('btn-save-profile').innerText = 'Complete Sign Up';
    showToast('⚠️ Could not connect to server.');
  }
}

async function handleProfileSendOtp() {
  const phone = document.getElementById('profile-phone').value.replace(/\D/g, '');
  if (phone.length !== 10) return showToast('⚠️ Enter a valid 10-digit mobile number.');
  document.getElementById('btn-profile-send-otp').innerText = '...';
  try {
    const res = await fetch('/api/hosts/otp/send', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone })
    });
    const data = await res.json();
    document.getElementById('btn-profile-send-otp').innerText = 'Sent!';
    setTimeout(() => document.getElementById('btn-profile-send-otp').innerText = 'Resend', 2000);
    if (!res.ok) return showToast('⚠️ ' + data.error);
    if (data.devOtp) {
      document.getElementById('profile-otp').value = data.devOtp;
    } else {
      showToast('OTP sent securely via SMS.');
    }
  } catch (err) {
    document.getElementById('btn-profile-send-otp').innerText = 'Send OTP';
    showToast('⚠️ Could not connect to server.');
  }
}

function finalizeSignIn(name) {
  localStorage.setItem('host_name', name);
  showToast(`✅ Welcome, ${name}. Loading dashboard...`);
  setTimeout(() => {
    window.location.href = '/partner-dashboard.html';
  }, 1000);
}

// ===== OAUTH CALLBACK HANDLER =====
window.addEventListener('load', () => {
  const params = new URLSearchParams(window.location.search);
  const token = params.get('token');
  const error = params.get('oauth_error');
  const name = params.get('name') || '';
  const email = params.get('email') || '';
  const phone = params.get('phone') || '';
  const isNewUser = params.get('isNewUser') === '1';
  const isProfileComplete = params.get('isProfileComplete') === '1';

  if (token) {
    localStorage.setItem('host_token', token);
    window.history.replaceState({}, document.title, window.location.pathname);
    
    if (isNewUser || !isProfileComplete || !phone) {
      // Open profile modal
      document.getElementById('profile-name').value = name;
      document.getElementById('profile-email').value = email;
      if (!phone) {
        profileNeedsPhone = true;
        document.getElementById('profile-phone-group').style.display = 'block';
        document.getElementById('profile-otp-group').style.display = 'block';
      }
      openModal('profile-modal');
    } else {
      finalizeSignIn(name);
    }
  } else if (error) {
    window.history.replaceState({}, document.title, window.location.pathname);
    showToast('⚠️ Authentication failed. Please try again.');
  } else {
    // Check if already logged in from localStorage
    const savedToken = localStorage.getItem('host_token');
    const savedName = localStorage.getItem('host_name');
    if (savedToken && savedName) {
      window.location.replace('/partner-dashboard.html');
    }
  }
});

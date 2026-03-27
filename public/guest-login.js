// public/guest-login.js

let currentPhone = '';
let loginToken = '';
let profileNeedsPhone = false;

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

function switchStep(stepId) {
  document.getElementById('step-phone').style.display = 'none';
  document.getElementById('step-otp').style.display = 'none';
  document.getElementById('step-profile').style.display = 'none';
  document.getElementById(`step-${stepId}`).style.display = 'block';
}

function goBackToPhone() {
  switchStep('phone');
  document.getElementById('login-otp').value = '';
  document.getElementById('dev-otp-box').style.display = 'none';
}

async function handleSendOtp(e) {
  e.preventDefault();
  const phone = document.getElementById('login-phone').value.replace(/\D/g, '');
  if (phone.length !== 10) return showToast('⚠️ Enter a valid 10-digit mobile number.');
  
  const btn = document.getElementById('btn-send-otp');
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
  try {
    const res = await fetch('/api/users/otp/send', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone })
    });
    const data = await res.json();
    btn.innerText = 'Proceed Securely';
    
    if (!res.ok) return showToast('⚠️ ' + data.error);
    
    currentPhone = phone;
    document.getElementById('display-phone').innerText = '+91 ' + phone;
    switchStep('otp');
    
    if (data.devOtp) {
      document.getElementById('dev-otp-box').style.display = 'flex';
      document.getElementById('dev-otp-val').innerText = data.devOtp;
    }
  } catch (err) {
    btn.innerText = 'Proceed Securely';
    showToast('⚠️ Could not connect to server.');
  }
}

async function handleVerifyOtp(e) {
  e.preventDefault();
  const otp = document.getElementById('login-otp').value.replace(/\D/g, '');
  if (otp.length !== 6) return showToast('⚠️ Enter the 6-digit OTP.');
  
  const btn = document.getElementById('btn-verify-otp');
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
  
  try {
    const res = await fetch('/api/users/otp/verify', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: currentPhone, otp })
    });
    const data = await res.json();
    btn.innerText = 'Verify & Sign In';
    
    if (!res.ok) return showToast('⚠️ ' + data.error);
    
    loginToken = data.token;
    localStorage.setItem('token', loginToken);
    
    if (data.isNewUser || !data.user.isProfileComplete) {
      document.getElementById('profile-name').value = data.user.name || '';
      document.getElementById('profile-email').value = data.user.email || '';
      document.getElementById('profile-phone-group').style.display = 'none';
      switchStep('profile');
    } else {
      finalizeSignIn(data.user.name);
    }
  } catch (err) {
    btn.innerText = 'Verify & Sign In';
    showToast('⚠️ Could not connect to server.');
  }
}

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
    if (otp.length !== 6) return showToast('⚠️ Enter the 6-digit OTP from SMS.');
    payload.phone = phone;
    payload.otp = otp;
  }
  
  const btn = document.getElementById('btn-save-profile');
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
  try {
    const res = await fetch('/api/users/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-user-token': localStorage.getItem('token') },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    btn.innerText = 'Complete Sign Up';
    if (!res.ok) return showToast('⚠️ ' + data.error);
    
    finalizeSignIn(data.user.name);
  } catch (err) {
    btn.innerText = 'Complete Sign Up';
    showToast('⚠️ Could not connect to server.');
  }
}

async function handleProfileSendOtp() {
  const phone = document.getElementById('profile-phone').value.replace(/\D/g, '');
  if (phone.length !== 10) return showToast('⚠️ Enter a valid 10-digit mobile number.');
  
  const btn = document.getElementById('btn-profile-send-otp');
  btn.innerText = '...';
  try {
    const res = await fetch('/api/users/otp/send', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone })
    });
    const data = await res.json();
    btn.innerText = 'Sent!';
    setTimeout(() => btn.innerText = 'Resend', 2000);
    
    if (!res.ok) return showToast('⚠️ ' + data.error);
    if (data.devOtp) document.getElementById('profile-otp').value = data.devOtp;
  } catch (err) {
    btn.innerText = 'Send OTP';
    showToast('⚠️ Error connecting to server.');
  }
}

async function performSignOut() {
  const token = localStorage.getItem('token');
  if (token) {
    try { await fetch('/api/users/logout', { method: 'POST', headers: { 'x-user-token': token } }); } catch(e) {}
  }
  localStorage.removeItem('token');
  localStorage.removeItem('user_name');
  switchStep('phone');
}

function finalizeSignIn(name) {
  localStorage.setItem('user_name', name || 'Camper');
  showToast(`✅ Welcome, ${name || 'Camper'}! Redirecting...`);
  setTimeout(() => {
    window.location.href = '/';
  }, 1000);
}

// OAuth Callback handling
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
    localStorage.setItem('token', token);
    window.history.replaceState({}, document.title, window.location.pathname);
    
    if (isNewUser || !isProfileComplete || !phone) {
      document.getElementById('profile-name').value = name;
      document.getElementById('profile-email').value = email;
      if (!phone) {
        profileNeedsPhone = true;
        document.getElementById('profile-phone-group').style.display = 'block';
      }
      switchStep('profile');
    } else {
      finalizeSignIn(name);
    }
  } else if (error) {
    window.history.replaceState({}, document.title, window.location.pathname);
    showToast('⚠️ Authentication failed. Please try again.');
  } else {
    // Check if already logged in! (auto redirect)
    if (localStorage.getItem('token') && localStorage.getItem('user_name')) {
      window.location.replace('/');
    }
  }
});

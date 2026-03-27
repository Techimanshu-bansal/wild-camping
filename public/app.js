// ===== STATE =====
let selectedTent = { name: '', price: 0, type: '' };

// ===== SET DEFAULT DATES =====
(function setDefaultDates() {
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  const fmt = d => d.toISOString().split('T')[0];
  const checkinEl  = document.getElementById('checkin');
  const checkoutEl = document.getElementById('checkout');
  if (checkinEl)  checkinEl.value  = fmt(today);
  if (checkoutEl) checkoutEl.value = fmt(tomorrow);
  const mIn  = document.getElementById('modal-checkin');
  const mOut = document.getElementById('modal-checkout');
  if (mIn)  mIn.value  = fmt(today);
  if (mOut) mOut.value = fmt(tomorrow);
  if (checkinEl)  checkinEl.min = fmt(today);
  if (checkoutEl) checkoutEl.min = fmt(tomorrow);
  if (mIn)  mIn.min  = fmt(today);
  if (mOut) mOut.min = fmt(tomorrow);
})();

// ===== MODAL CONTROLS =====
function openModal(id) {
  document.getElementById(id).classList.add('active');
  document.body.style.overflow = 'hidden';
}
function closeModal(id) {
  document.getElementById(id).classList.remove('active');
  document.body.style.overflow = '';
}
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', function(e) {
    if (e.target === this) { this.classList.remove('active'); document.body.style.overflow = ''; }
  });
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.active').forEach(m => m.classList.remove('active'));
    document.body.style.overflow = '';
  }
});

// ===== FILTER ROOMS =====
function filterTents(type, btn) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.tent-card').forEach(card => {
    if (type === 'all' || card.dataset.type === type) {
      card.classList.remove('hidden');
      card.style.animation = 'none';
      requestAnimationFrame(() => { card.style.animation = 'fadeInUp 0.5s ease forwards'; });
    } else {
      card.classList.add('hidden');
    }
  });
}

// ===== PLACES AUTOCOMPLETE =====
(function initPlacesAutocomplete() {
  const input    = document.getElementById('destination');
  const dropdown = document.getElementById('places-dropdown');
  if (!input || !dropdown) return;
  let debounceTimer = null;

  input.addEventListener('input', function () {
    const val = this.value.trim();
    clearTimeout(debounceTimer);
    if (val.length < 2) { dropdown.classList.remove('show'); return; }
    debounceTimer = setTimeout(() => fetchPlaces(val), 300);
  });

  async function fetchPlaces(query) {
    dropdown.innerHTML = '<div class="places-item places-loading"><i class="fa-solid fa-circle-notch fa-spin"></i> Searching...</div>';
    dropdown.classList.add('show');
    try {
      const res  = await fetch('/api/places/autocomplete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: query }),
      });
      const data = await res.json();
      if (!data.suggestions || data.suggestions.length === 0) {
        dropdown.innerHTML = '<div class="places-item places-loading">No results found</div>';
        return;
      }
      dropdown.innerHTML = '';
      data.suggestions.slice(0, 5).forEach(s => {
        const pp   = s.placePrediction;
        const main = pp?.structuredFormat?.mainText?.text || pp?.text?.text || '';
        const sec  = pp?.structuredFormat?.secondaryText?.text || '';
        const item = document.createElement('div');
        item.className = 'places-item';
        item.innerHTML = `<i class="fa-solid fa-location-dot places-icon"></i><div><div class="places-main">${main}</div>${sec ? '<div class="places-sec">' + sec + '</div>' : ''}</div>`;
        item.addEventListener('mousedown', () => {
          input.value = main;
          dropdown.classList.remove('show');
        });
        dropdown.appendChild(item);
      });
    } catch {
      dropdown.innerHTML = '<div class="places-item places-loading">Error fetching suggestions</div>';
    }
  }

  input.addEventListener('blur', () => setTimeout(() => dropdown.classList.remove('show'), 200));
  input.addEventListener('focus', () => { if (dropdown.children.length > 0 && input.value.trim().length >= 2) dropdown.classList.add('show'); });
})();

// ===== SEARCH ROOMS =====
function searchTents() {
  const dest     = document.getElementById('destination').value.trim();
  const checkin  = document.getElementById('checkin').value;
  const checkout = document.getElementById('checkout').value;
  const guests   = document.getElementById('guests').value;
  if (!dest) { showToast('⚠️ Please enter a destination.'); return; }
  if (!checkin || !checkout) { showToast('⚠️ Please select check-in and check-out dates.'); return; }
  if (new Date(checkout) <= new Date(checkin)) { showToast('⚠️ Check-out must be after check-in.'); return; }
  showToast(`🔍 Searching campsites in ${dest} for ${guests}...`);
  setTimeout(() => { document.getElementById('tents').scrollIntoView({ behavior: 'smooth' }); }, 800);
}

// ===== BOOK ROOM =====
function bookTent(name, price, type) {
  selectedTent = { name, price, type };
  const checkin  = document.getElementById('checkin').value;
  const checkout = document.getElementById('checkout').value;
  const guests   = document.getElementById('guests').value;
  if (checkin)  document.getElementById('modal-checkin').value  = checkin;
  if (checkout) document.getElementById('modal-checkout').value = checkout;
  if (guests)   document.getElementById('modal-guests').value   = guests;
  document.getElementById('selected-tent-info').innerHTML = `
    <div><div class="tent-name">${name}</div></div>
    <span class="tent-type-badge">${type}</span>
    <div class="tent-price-tag">&#8377;${price.toLocaleString('en-IN')}<small style="font-size:0.7rem;font-weight:500;color:#888">/night</small></div>
  `;
  updatePriceSummary();
  openModal('booking-modal');
}

// ===== UPDATE PRICE SUMMARY =====
function updatePriceSummary() {
  const checkin  = document.getElementById('modal-checkin').value;
  const checkout = document.getElementById('modal-checkout').value;
  let nights = 1;
  if (checkin && checkout) {
    const diff = (new Date(checkout) - new Date(checkin)) / (1000 * 60 * 60 * 24);
    if (diff > 0) nights = diff;
  }
  const subtotal = selectedTent.price * nights;
  const tax      = Math.round(subtotal * 0.18);
  const total    = subtotal + tax;
  const inr      = n => '\u20B9' + n.toLocaleString('en-IN');
  document.getElementById('price-summary').innerHTML = `
    <div class="summary-row"><span>${inr(selectedTent.price)} × ${nights} night${nights > 1 ? 's' : ''}</span><span>${inr(subtotal)}</span></div>
    <div class="summary-row"><span>GST & Fees (18%)</span><span>${inr(tax)}</span></div>
    <div class="summary-total"><span>Total</span><span>${inr(total)}</span></div>
  `;
}
document.getElementById('modal-checkin').addEventListener('change',  updatePriceSummary);
document.getElementById('modal-checkout').addEventListener('change', updatePriceSummary);

// ===== SUBMIT BOOKING =====
async function submitBooking(e) {
  e.preventDefault();
  const fname    = document.getElementById('fname').value.trim();
  const lname    = document.getElementById('lname').value.trim();
  const email    = document.getElementById('email').value.trim();
  const phone    = document.getElementById('phone').value.trim();
  const checkin  = document.getElementById('modal-checkin').value;
  const checkout = document.getElementById('modal-checkout').value;
  const guests   = document.getElementById('modal-guests').value;
  const requests = document.getElementById('requests').value.trim();
  if (new Date(checkout) <= new Date(checkin)) { showToast('⚠️ Check-out must be after check-in.'); return; }
  try {
    const res = await fetch('/api/bookings', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fname, lname, email, phone, campsite: selectedTent.name, campId: selectedTent.id || '', checkin, checkout, guests, requests, price: selectedTent.price }),
    });
    if (!res.ok) { const err = await res.json(); showToast('⚠️ Booking failed: ' + err.error); return; }
    const booking = await res.json();
    closeModal('booking-modal');
    setTimeout(() => {
      document.getElementById('success-message').textContent = `Hi ${fname} ${lname}! Your ${selectedTent.name} is booked from ${formatDate(checkin)} to ${formatDate(checkout)}.`;
      document.getElementById('booking-ref').textContent = booking.ref;
      openModal('success-modal');
      document.getElementById('booking-form').reset();
    }, 300);
  } catch (err) {
    showToast('⚠️ Could not connect to server. Please try again.');
    console.error('Booking error:', err);
  }
}

// ===== HELPERS =====
function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
function showToast(message) {
  let toast = document.querySelector('.toast');
  if (!toast) { toast = document.createElement('div'); toast.className = 'toast'; document.body.appendChild(toast); }
  toast.innerHTML = `<i class="fa-solid fa-bell"></i> ${message}`;
  toast.classList.add('show');
  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => toast.classList.remove('show'), 3500);
}

// ===== CAMPSITE DATA =====
const campsiteData = {
  alpine: {
    name: 'Alpine Base Camp', location: 'Old Manali, Manali', state: 'Himachal Pradesh',
    type: 'Basic', price: 999, capacity: '2 Campers', area: '15 m²',
    altitude: '2,050 m', difficulty: 'Easy', bestSeason: 'Mar–Jun, Sep–Nov',
    nearestCity: 'Manali (3 km)', rating: 4.7, reviews: 312,
    image: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=900',
    description: 'Nestled in the Himalayan foothills above Old Manali, Alpine Base Camp offers an authentic canvas-tent camping experience under a starlit sky. Surrounded by towering pine forests and snow-capped peaks, this is the perfect escape for travellers seeking raw mountain beauty.',
    included: ['Canvas tent with sleeping bags & pillows', 'Bonfire every evening', 'Breakfast + Dinner (Himachali cuisine)', 'Guided nature walk (2 hrs)', 'Free parking', 'First-aid kit on site'],
    activities: ['Mountain Trekking', 'Paragliding', 'Snow Activities', 'Solang Valley Day Trip', 'Rohtang Pass Visit', 'River Rafting', 'Night Sky Photography'],
    facilities: [{ icon: 'fa-toilet', label: 'Shared Washtent' }, { icon: 'fa-fire', label: 'Bonfire Nightly' }, { icon: 'fa-sun', label: 'Solar Lighting' }, { icon: 'fa-kit-medical', label: 'First Aid' }, { icon: 'fa-car', label: 'Free Parking' }, { icon: 'fa-bowl-food', label: 'Meals Included' }],
    weather: 'Daytime: 10–22°C · Nights: −2 to 8°C. Carry warm layers, fleece jacket & a windcheater year-round.',
    tips: ['Carry warm clothes even in May–June', 'Avoid heavy monsoon (Jul–Aug)', 'Stay hydrated at altitude', 'Carry SPF 50+ sunscreen & lip balm'],
    cancelPolicy: 'Free cancellation up to 48 hours before check-in. 50% refund within 24 hours.',
  },
  riverside: {
    name: 'Riverside Adventure Camp', location: 'Shivpuri, Rishikesh', state: 'Uttarakhand',
    type: 'Deluxe', price: 1999, capacity: '2 Campers', area: '20 m²',
    altitude: '370 m', difficulty: 'Moderate', bestSeason: 'Oct–Jun',
    nearestCity: 'Rishikesh (16 km)', rating: 4.8, reviews: 527,
    image: 'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?w=900',
    description: 'Perched on the sandy banks of the sacred Ganga in Shivpuri, the Riverside Adventure Camp is a paradise for adrenaline seekers and spiritual travellers alike. Fall asleep to the rush of the river, wake to misty Himalayan mornings.',
    included: ['Deluxe dome tent with beds & bedding', 'All 3 meals (breakfast, lunch, dinner)', 'Bonfire with music every night', '16 km Grade 3–4 rafting trip', 'Yoga & meditation session (morning)', 'Welcome drink & free parking'],
    activities: ['White Water Rafting', 'Bungee Jumping', 'Zip-lining', 'Cliff Jumping', 'Kayaking', 'Yoga & Meditation', 'Temple Visits', 'Beach Volleyball'],
    facilities: [{ icon: 'fa-toilet', label: 'Shared Washtent' }, { icon: 'fa-droplet', label: 'Hot Water' }, { icon: 'fa-fire', label: 'Bonfire Nightly' }, { icon: 'fa-wifi', label: 'Basic WiFi' }, { icon: 'fa-car', label: 'Parking' }, { icon: 'fa-bowl-food', label: 'All Meals' }],
    weather: 'Daytime: 15–30°C · Nights: 8–18°C. Lightweight clothes + one warm layer for evenings.',
    tips: ['Avoid Jul–Sep – rafting closed during monsoon', 'Carry quick-dry clothes for rafting', 'Book rafting slots in advance on weekends', 'Keep valuables in waterproof bags'],
    cancelPolicy: 'Free cancellation up to 72 hours before check-in. No refund after that.',
  },
  himalayan: {
    name: 'Himalayan High Camp', location: 'Kaza, Spiti Valley', state: 'Himachal Pradesh',
    type: 'Luxury', price: 3499, capacity: '3 Campers', area: '28 m²',
    altitude: '3,800 m', difficulty: 'Moderate', bestSeason: 'Jun–Sep',
    nearestCity: 'Kaza (8 km)', rating: 4.9, reviews: 189,
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900',
    description: 'At 3,800 metres above sea level in the remote Spiti Valley, the Himalayan High Camp is one of the most extraordinary camping experiences in all of Asia. The silence is absolute, the skies are the clearest in India.',
    included: ['Insulated heated tent with thick quilts', 'All 3 meals (local Spitian dishes)', 'Bonfire & stargazing session', 'Guided monastery visit (Key/Dhankar)', 'Emergency oxygen cylinder', 'Altitude acclimatisation briefing'],
    activities: ['Stargazing', 'Key Monastery Visit', 'Pin Valley Trek', 'Chandratal Lake Day Trip', 'Photography Walks', 'Fossil Hunting', 'Dhankar Monastery', 'Village Homestay Walk'],
    facilities: [{ icon: 'fa-temperature-arrow-up', label: 'Heated Tent' }, { icon: 'fa-toilet', label: 'Attached Washtent' }, { icon: 'fa-sun', label: 'Solar Power' }, { icon: 'fa-kit-medical', label: 'O₂ Cylinder' }, { icon: 'fa-fire', label: 'Bonfire' }, { icon: 'fa-bowl-food', label: 'All Meals' }],
    weather: 'Daytime: 5–20°C · Nights: −5 to 2°C. Heavy woolens, thermals, and quality sleeping bag are essential.',
    tips: ['Acclimatise in Kaza for 1 day before camping', 'No alcohol at high altitude', 'Carry prescription medicines & Diamox', 'Only accessible Jun–Sep — road closes in winter'],
    cancelPolicy: 'Free cancellation up to 5 days before check-in. 25% refund within 5 days.',
  },
  forest: {
    name: 'Forest Canopy Tent', location: 'Madikeri, Coorg', state: 'Karnataka',
    type: 'Basic', price: 1199, capacity: '2 Campers', area: '18 m²',
    altitude: '1,525 m', difficulty: 'Easy', bestSeason: 'Oct–May',
    nearestCity: 'Madikeri (12 km)', rating: 4.6, reviews: 248,
    image: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=900',
    description: 'Deep inside the misty coffee and spice plantations of Coorg — the Scotland of India — the Forest Canopy Tent sits under an ancient canopy of silver oak and coffee trees.',
    included: ['Dome tent with sleeping bags', 'Breakfast (filter coffee + South Indian)', 'Evening bonfire', 'Guided coffee plantation tour', 'Bird watching walk (morning)', 'Free parking'],
    activities: ['Coffee Plantation Tour', 'Waterfall Trek (Abbey/Iruppu)', 'Bird Watching', 'Nature Photography', 'Zip-lining', 'Coorg River Rafting', 'Namdroling Monastery', 'Spice Garden Walk'],
    facilities: [{ icon: 'fa-toilet', label: 'Shared Washtent' }, { icon: 'fa-droplet', label: 'Hot Water' }, { icon: 'fa-fire', label: 'Bonfire' }, { icon: 'fa-leaf', label: 'Nature Trails' }, { icon: 'fa-car', label: 'Parking' }, { icon: 'fa-mug-hot', label: 'Fresh Coffee' }],
    weather: 'Daytime: 15–28°C · Nights: 10–18°C. Light woolens for evenings. Heavy rains June–September.',
    tips: ['Best visited Oct–Feb for clear skies', 'Carry mosquito repellent', 'Stay off forest trails during monsoon', 'Try local Kodava pork curry!'],
    cancelPolicy: 'Free cancellation up to 48 hours before check-in.',
  },
  jungle: {
    name: 'Jungle Glamping Suite', location: 'Dhikuli, Jim Corbett', state: 'Uttarakhand',
    type: 'Glamping', price: 4999, capacity: '4 Campers', area: '40 m²',
    altitude: '385 m', difficulty: 'Easy', bestSeason: 'Nov–Jun',
    nearestCity: 'Ramnagar (10 km)', rating: 4.9, reviews: 411,
    image: 'https://images.unsplash.com/photo-1525811902-f2342640856e?w=900',
    description: 'The Jungle Glamping Suite at Jim Corbett National Park — India\'s oldest tiger reserve — is where ultimate luxury meets raw wilderness.',
    included: ['Luxury canvas suite with king bed & AC', 'All 3 meals (multi-cuisine)', 'Jeep safari into Corbett (1 morning)', 'Private deck with jungle views', 'Butler & tent service', 'Bonfire + cultural evening', 'Welcome fruit basket'],
    activities: ['Jeep Safari (Tiger Zone)', 'Elephant Safari', 'Bird Watching (600+ species)', 'River Walk', 'Corbett Museum Visit', 'Night Jungle Walk', 'Fishing', 'Nature Photography'],
    facilities: [{ icon: 'fa-snowflake', label: 'Air Conditioning' }, { icon: 'fa-toilet', label: 'Attached Washtent' }, { icon: 'fa-wifi', label: 'High-Speed WiFi' }, { icon: 'fa-bell-concierge', label: 'Butler Service' }, { icon: 'fa-fire', label: 'Private Bonfire' }, { icon: 'fa-car', label: 'Parking + Pickup' }],
    weather: 'Daytime: 20–38°C · Nights: 10–22°C. Light cotton clothes + full-sleeve shirts against insects.',
    tips: ['Book jeep safari slots 60 days in advance', 'Carry binoculars for wildlife spotting', 'Do NOT approach or feed any wildlife', 'Park closed Jul 15 – Oct 15 annually'],
    cancelPolicy: 'Free cancellation up to 7 days before check-in. 50% refund within 7 days.',
  },
  desert: {
    name: 'Desert Star Camp', location: 'Sam Sand Dunes, Jaisalmer', state: 'Rajasthan',
    type: 'Deluxe', price: 2499, capacity: '2 Campers', area: '22 m²',
    altitude: '225 m', difficulty: 'Easy', bestSeason: 'Oct–Mar',
    nearestCity: 'Jaisalmer (42 km)', rating: 4.8, reviews: 634,
    image: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=900',
    description: 'In the golden heart of the Thar Desert at the iconic Sam Sand Dunes, the Desert Star Camp offers an unforgettable Rajasthani night under a canopy of a billion stars.',
    included: ['Traditional Bedouin tent with decorated interiors', 'Camel ride at sunset', 'Cultural folk music & dance evening', 'Rajasthani dinner thali + breakfast', 'Sunrise dune walk', 'Welcome masala chai & snacks'],
    activities: ['Camel Safari', 'Dune Bashing (4×4)', 'Sunrise Photography', 'Folk Music Evening', 'Stargazing', 'ATV Quad Biking', 'Jaisalmer Fort Visit', 'Village Culture Walk'],
    facilities: [{ icon: 'fa-wind', label: 'Desert Cooler' }, { icon: 'fa-toilet', label: 'Attached Washtent' }, { icon: 'fa-fire', label: 'Campfire' }, { icon: 'fa-music', label: 'Folk Evenings' }, { icon: 'fa-car', label: 'Pickup from City' }, { icon: 'fa-bowl-food', label: 'Meals Included' }],
    weather: 'Oct–Mar: Daytime 15–28°C · Nights 4–12°C. Carry a warm shawl/jacket — nights are cold!',
    tips: ['Avoid Apr–Sep (extreme heat 45°C+)', 'Carry sunglasses & scarf for sand', 'Nights are very cold Oct–Feb, pack warm', 'Bargain politely at local market in Jaisalmer'],
    cancelPolicy: 'Free cancellation up to 48 hours before check-in. Full charge within 24 hours.',
  },
};

// ===== VIEW CAMPSITE DETAILS =====
function viewDetails(id) {
  const c = campsiteData[id];
  if (!c) return;
  const inr = n => '\u20B9' + n.toLocaleString('en-IN');
  const starHtml = (r) => {
    const full = Math.floor(r); const half = (r % 1) >= 0.5;
    return '<i class="fa-solid fa-star"></i>'.repeat(full) + (half ? '<i class="fa-solid fa-star-half-stroke"></i>' : '') + '<i class="fa-regular fa-star"></i>'.repeat(5 - full - (half ? 1 : 0));
  };
  const badgeClass = { Basic: '', Deluxe: 'badge-deluxe', Luxury: 'badge-suite', Glamping: 'badge-villa' }[c.type] || '';
  document.getElementById('details-inner').innerHTML = `
    <div class="details-hero-img" style="background-image:url('${c.image}')">
      <div class="details-hero-overlay"></div>
      <div class="details-hero-meta">
        <span class="badge ${badgeClass}">${c.type}</span>
        <h2>${c.name}</h2>
        <p class="d-location"><i class="fa-solid fa-location-dot"></i> ${c.location}, ${c.state} &nbsp;·&nbsp; <i class="fa-solid fa-mountain"></i> ${c.altitude}</p>
        <div class="d-rating">
          <span class="stars">${starHtml(c.rating)}</span>
          <span class="score">${c.rating}</span>
          <span class="count">(${c.reviews} reviews)</span>
          <span style="color:rgba(255,255,255,0.5);margin-left:4px">&nbsp;·&nbsp; Nearest: ${c.nearestCity}</span>
        </div>
      </div>
    </div>
    <div class="details-body">
      <div class="details-quick-facts">
        <div class="d-fact"><i class="fa-solid fa-mountain"></i><span class="fact-val">${c.altitude}</span><span class="fact-label">Altitude</span></div>
        <div class="d-fact"><i class="fa-solid fa-calendar-days"></i><span class="fact-val">${c.bestSeason}</span><span class="fact-label">Best Season</span></div>
        <div class="d-fact"><i class="fa-solid fa-person-hiking"></i><span class="fact-val">${c.difficulty}</span><span class="fact-label">Difficulty</span></div>
        <div class="d-fact"><i class="fa-solid fa-users"></i><span class="fact-val">${c.capacity}</span><span class="fact-label">Capacity</span></div>
      </div>
      <div class="details-section"><h4><i class="fa-solid fa-circle-info"></i> About This Camp</h4><p style="font-size:0.9rem;color:var(--text);line-height:1.78">${c.description}</p></div>
      <div class="details-section"><h4><i class="fa-solid fa-circle-check"></i> What's Included</h4><ul class="included-list">${c.included.map(i => `<li><i class="fa-solid fa-check"></i>${i}</li>`).join('')}</ul></div>
      <div class="details-section"><h4><i class="fa-solid fa-bolt"></i> Activities Available</h4><div class="activity-tags">${c.activities.map(a => `<span class="activity-tag"><i class="fa-solid fa-caret-right" style="font-size:0.65rem"></i> ${a}</span>`).join('')}</div></div>
      <div class="details-section"><h4><i class="fa-solid fa-star-of-life"></i> Camp Facilities</h4><div class="facilities-grid">${c.facilities.map(f => `<div class="facility-item"><i class="fa-solid ${f.icon}"></i>${f.label}</div>`).join('')}</div></div>
      <div class="details-section"><h4><i class="fa-solid fa-cloud-sun"></i> Weather & Climate</h4><div class="details-weather"><i class="fa-solid fa-temperature-half"></i><span>${c.weather}</span></div></div>
      <div class="details-section"><h4><i class="fa-solid fa-lightbulb"></i> Tips & What to Carry</h4><ul class="tips-list">${c.tips.map(t => `<li><i class="fa-solid fa-caret-right"></i>${t}</li>`).join('')}</ul></div>
      <div class="details-cancel"><i class="fa-solid fa-rotate-left"></i><span><strong>Cancellation Policy:</strong> ${c.cancelPolicy}</span></div>
    </div>
    <div class="details-book-bar">
      <div class="details-book-price"><span>${inr(c.price)}</span> / night<div style="font-size:0.73rem;color:#aaa;margin-top:2px">+ 18% GST &nbsp;·&nbsp; Incl. meals & activities</div></div>
      <button class="btn-details-book" onclick="closeModal('details-modal'); setTimeout(() => bookTent('${c.name}', ${c.price}, '${c.type}'), 300)"><i class="fa-solid fa-campground"></i> Book This Camp</button>
    </div>
  `;
  openModal('details-modal');
}

// ===== MOBILE MENU =====
let menuOpen = false;
function toggleMenu() {
  menuOpen = !menuOpen;
  document.getElementById('mobile-drawer').classList.toggle('open', menuOpen);
  document.getElementById('drawer-overlay').classList.toggle('active', menuOpen);
  document.getElementById('hamburger').classList.toggle('open', menuOpen);
  document.body.style.overflow = menuOpen ? 'hidden' : '';
}

// ===== BACK TO TOP =====
function scrollToTop() { window.scrollTo({ top: 0, behavior: 'smooth' }); }

// ===== NAVBAR SCROLL EFFECT =====
window.addEventListener('scroll', () => {
  const nav = document.querySelector('.navbar');
  nav.classList.toggle('scrolled', window.scrollY > 50);
  const btn = document.getElementById('back-to-top');
  if (btn) btn.classList.toggle('visible', window.scrollY > 400);
});

// ===== SCROLL-REVEAL ANIMATIONS =====
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal, .reveal-up').forEach(el => revealObserver.observe(el));

// ===== STATS COUNTER ANIMATION =====
const statsObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      document.querySelectorAll('.stat-num').forEach(el => {
        const target = parseInt(el.dataset.target, 10);
        let current = 0;
        const step = target / (2000 / 16);
        const timer = setInterval(() => {
          current = Math.min(current + step, target);
          el.textContent = Math.floor(current).toLocaleString();
          if (current >= target) clearInterval(timer);
        }, 16);
      });
      statsObserver.disconnect();
    }
  });
}, { threshold: 0.4 });
const statsSection = document.querySelector('.stats');
if (statsSection) statsObserver.observe(statsSection);

// ===== TESTIMONIALS SLIDER =====
const testimonialsData = [
  { name: 'Arjun Sharma', role: 'Adventure Enthusiast, Delhi', rating: 5, text: 'The Alpine Base Camp in Manali was absolutely magical! Waking up to snow-capped Himalayas and a hot cup of chai — an experience I will never forget. WildCamp India is simply the best!', avatar: 'AS' },
  { name: 'Priya Nair', role: 'Family Trip, Bengaluru', rating: 5, text: 'We booked the Jungle Glamping Suite in Corbett for our family vacation. Spotting a tiger from the private deck while sipping masala chai — it honestly does not get better than this!', avatar: 'PN' },
  { name: 'Rahul Verma', role: 'Solo Traveler, Mumbai', rating: 5, text: 'Riverside Adventure Camp in Rishikesh was the perfect solo escape. The bonfire nights, river rafting, yoga at sunrise, and the staff felt like family. Highly recommend!', avatar: 'RV' },
  { name: 'Sneha Kapoor', role: "Couple's Getaway, Pune", rating: 5, text: 'The Himalayan High Camp in Spiti Valley was a dream come true for us. The silence, the stars, the Milky Way stretching across the sky — pure bliss. Already planning our next trip!', avatar: 'SK' },
  { name: 'Vikram Reddy', role: 'Outdoor Blogger, Hyderabad', rating: 4, text: 'Desert Star Camp in Jaisalmer blew my mind. Camel rides at dusk, Rajasthani folk music around the fire, and sleeping under a billion stars in the Thar Desert — absolutely incredible!', avatar: 'VR' },
];
let currentSlide = 0;
let autoSlideTimer;
function renderTestimonials() {
  const track = document.getElementById('testimonials-track');
  const dotsEl = document.getElementById('testimonial-dots');
  if (!track || !dotsEl) return;
  track.innerHTML = testimonialsData.map((t, i) => `
    <div class="testimonial-card${i === 0 ? ' active' : ''}">
      <div class="t-stars">${'<i class="fa-solid fa-star"></i>'.repeat(t.rating)}${'<i class="fa-regular fa-star"></i>'.repeat(5 - t.rating)}</div>
      <p class="t-text">"${t.text}"</p>
      <div class="t-author"><div class="t-avatar">${t.avatar}</div><div><div class="t-name">${t.name}</div><div class="t-role">${t.role}</div></div></div>
    </div>
  `).join('');
  dotsEl.innerHTML = testimonialsData.map((_, i) => `<button class="t-dot${i === 0 ? ' active' : ''}" onclick="goToSlide(${i})"></button>`).join('');
}
function goToSlide(index) {
  const cards = document.querySelectorAll('.testimonial-card');
  const dots  = document.querySelectorAll('.t-dot');
  if (!cards.length) return;
  cards[currentSlide].classList.remove('active');
  dots[currentSlide].classList.remove('active');
  currentSlide = ((index % testimonialsData.length) + testimonialsData.length) % testimonialsData.length;
  cards[currentSlide].classList.add('active');
  dots[currentSlide].classList.add('active');
  resetAutoSlide();
}
function nextSlide() { goToSlide(currentSlide + 1); }
function prevSlide() { goToSlide(currentSlide - 1); }
function resetAutoSlide() { clearInterval(autoSlideTimer); autoSlideTimer = setInterval(nextSlide, 5000); }
renderTestimonials();
resetAutoSlide();

// ===== RENDER CAMPSITES (API + Fallback) =====
const TYPE_BADGE = { Basic: '', Deluxe: 'badge-deluxe', Luxury: 'badge-suite', Glamping: 'badge-villa' };
async function renderAdminCampsites() {
  let apiCamps;
  try {
    const res = await fetch('/api/campsites');
    if (!res.ok) return;
    apiCamps = await res.json();
  } catch (err) {
    console.warn('API unavailable – using hardcoded campsite data.', err);
    apiCamps = Object.entries(campsiteData).map(([id, c]) => ({ ...c, id }));
  }
  if (!apiCamps || !apiCamps.length) return;
  const grid = document.getElementById('tents-grid');
  apiCamps.forEach((c, idx) => {
    if (document.querySelector(`.tent-card[data-id="${c.id}"]`)) return;
    const base = campsiteData[c.id] || {};
    campsiteData[c.id] = { ...base, ...c };
    const type      = (c.type || 'Basic').toLowerCase();
    const badgeClass = TYPE_BADGE[c.type] || '';
    const inr        = n => '\u20B9' + Number(n).toLocaleString('en-IN');
    const locStr     = typeof c.location === 'object' ? (c.location.address || c.location.city || '') : (c.location || '');
    const locShort   = locStr ? locStr.split(',')[0].trim() : '';
    const stateStr   = typeof c.location === 'object' ? (c.location.state || c.state || '') : (c.state || '');
    const stateShort = stateStr ? stateStr.split(' ').slice(-1)[0] : '';
    const locLabel   = [locShort, stateShort].filter(Boolean).join(', ');
    const card = document.createElement('div');
    card.className = 'tent-card';
    card.dataset.type  = type;
    card.dataset.id    = c.id;
    card.dataset.admin = 'true';
    card.style.animationDelay = `${idx * 0.1}s`;
    card.innerHTML = `
      <div class="tent-img" style="background-image:url('${c.image || ''}')" onclick="window.location.href='/camps/${c.id}'">
        <span class="badge ${badgeClass}">${c.type || 'Basic'}</span>
        ${locLabel ? `<span class="location-tag"><i class="fa-solid fa-location-dot"></i> ${locLabel}</span>` : ''}
        <div class="img-view-btn"><i class="fa-solid fa-eye"></i> View Details</div>
      </div>
      <div class="tent-body">
        <h3>${c.name}</h3>
        <p class="tent-desc">${c.description ? c.description.substring(0, 110) + (c.description.length > 110 ? '…' : '') : ''}</p>
        <div class="tent-features">
          <span><i class="fa-solid fa-campground"></i> ${c.type || 'Tent'}</span>
          ${c.area     ? `<span><i class="fa-solid fa-maximize"></i> ${c.area}</span>` : ''}
          ${c.capacity ? `<span><i class="fa-solid fa-user"></i> ${c.capacity}</span>` : ''}
        </div>
        <div class="tent-footer">
          <div class="price"><span>${inr(c.price)}</span> / night</div>
          <div class="card-actions">
            <button class="btn-details" onclick="window.location.href='/camps/${c.id}'"><i class="fa-solid fa-circle-info"></i> Details</button>
            <button class="btn-book" onclick="bookTent('${c.name.replace(/'/g, "\\'")}', ${c.price}, '${c.type}')">Book Now</button>
          </div>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
}
renderAdminCampsites();

// ===== HERO BACKGROUND SLIDESHOW =====
let heroSlideIndex = 0;
const heroBgs = document.querySelectorAll('.hero-bg-layer');
const heroSDots = document.querySelectorAll('.hero-sdot');
function goHeroSlide(idx) {
  heroBgs.forEach(bg => bg.classList.remove('active'));
  heroSDots.forEach(d => d.classList.remove('active'));
  heroSlideIndex = idx;
  heroBgs[heroSlideIndex].classList.add('active');
  heroSDots[heroSlideIndex].classList.add('active');
}
setInterval(() => {
  goHeroSlide((heroSlideIndex + 1) % heroBgs.length);
}, 5000);

// ===== PARTICLE CANVAS =====
(function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, particles = [];
  function resize() { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; }
  resize();
  window.addEventListener('resize', resize);
  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * w;
      this.y = Math.random() * h;
      this.size = Math.random() * 2 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.3;
      this.speedY = (Math.random() - 0.5) * 0.3;
      this.opacity = Math.random() * 0.5 + 0.1;
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      if (this.x < 0 || this.x > w || this.y < 0 || this.y > h) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(34, 197, 94, ${this.opacity})`;
      ctx.fill();
    }
  }
  const count = Math.min(80, Math.floor(w * h / 15000));
  for (let i = 0; i < count; i++) particles.push(new Particle());
  function animate() {
    ctx.clearRect(0, 0, w, h);
    particles.forEach(p => { p.update(); p.draw(); });
    // Draw connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(34, 197, 94, ${0.08 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(animate);
  }
  animate();
})();

// ===== AUTH & OTP HANDLERS =====
let currentPhone = '';
let loginToken = '';

async function handleSendOtp(e) {
  e.preventDefault();
  const phone = document.getElementById('login-phone').value.replace(/\D/g, '');
  if (phone.length !== 10) return showToast('⚠️ Enter a valid 10-digit mobile number.');
  document.getElementById('btn-send-otp').innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
  try {
    const res = await fetch('/api/users/otp/send', {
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
    const res = await fetch('/api/users/otp/verify', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: currentPhone, otp })
    });
    const data = await res.json();
    document.getElementById('btn-verify-otp').innerText = 'Verify & Sign In';
    if (!res.ok) return showToast('⚠️ ' + data.error);
    
    loginToken = data.token;
    localStorage.setItem('user_token', loginToken);
    
    closeModal('login-modal');
    
    if (data.isNewUser || !data.user.isProfileComplete) {
      document.getElementById('profile-name').value = data.user.name || '';
      document.getElementById('profile-email').value = data.user.email || '';
      document.getElementById('profile-phone-group').style.display = 'none';
      document.getElementById('profile-otp-group').style.display = 'none';
      openModal('profile-modal');
    } else {
      finalizeSignIn(data.user.name || 'Camper');
    }
  } catch (err) {
    document.getElementById('btn-verify-otp').innerText = 'Verify & Sign In';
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
    const res = await fetch('/api/users/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-user-token': localStorage.getItem('user_token') },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    document.getElementById('btn-save-profile').innerText = 'Save & Continue';
    if (!res.ok) return showToast('⚠️ ' + data.error);
    
    closeModal('profile-modal');
    finalizeSignIn(data.user.name);
  } catch (err) {
    document.getElementById('btn-save-profile').innerText = 'Save & Continue';
    showToast('⚠️ Could not connect to server.');
  }
}

async function handleProfileSendOtp() {
  const phone = document.getElementById('profile-phone').value.replace(/\D/g, '');
  if (phone.length !== 10) return showToast('⚠️ Enter a valid 10-digit mobile number.');
  document.getElementById('btn-profile-send-otp').innerText = '...';
  try {
    const res = await fetch('/api/users/otp/send', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone })
    });
    const data = await res.json();
    document.getElementById('btn-profile-send-otp').innerText = 'Sent!';
    setTimeout(() => document.getElementById('btn-profile-send-otp').innerText = 'Resend', 2000);
    if (!res.ok) return showToast('⚠️ ' + data.error);
    if (data.devOtp) {
      document.getElementById('profile-otp').value = data.devOtp; // Auto-fill for dev
    } else {
      showToast('OTP sent securely via SMS.');
    }
  } catch (err) {
    document.getElementById('btn-profile-send-otp').innerText = 'Send OTP';
    showToast('⚠️ Could not connect to server.');
  }
}

function finalizeSignIn(name) {
  localStorage.setItem('user_name', name);
  showToast(`✅ Welcome, ${name} 🏕️`);
  const authBtn = document.querySelector('.btn-nav:not(.drawer-signin)');
  if (authBtn) {
    authBtn.innerHTML = `<i class="fa-solid fa-user"></i> ${name}`;
    authBtn.onclick = () => openModal('logout-modal');
  }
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
    localStorage.setItem('user_token', token);
    window.history.replaceState({}, document.title, '/');
    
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
    window.history.replaceState({}, document.title, '/');
    showToast('⚠️ Authentication failed. Please try again.');
  } else {
    // Check if already logged in from localStorage
    const savedToken = localStorage.getItem('user_token');
    const savedName = localStorage.getItem('user_name');
    if (savedToken && savedName) {
      finalizeSignIn(savedName);
    }
  }
});

// ===== SIGNOUT FUNCTION =====
window.performSignOut = () => {
  try {
    fetch('/api/users/logout', { method: 'POST', headers: { 'x-user-token': localStorage.getItem('user_token') } });
  } catch(e) {}
  localStorage.removeItem('user_token');
  localStorage.removeItem('user_name');
  closeModal('logout-modal');
  showToast('👋 Successfully signed out.');
  setTimeout(() => window.location.reload(), 1000);
};


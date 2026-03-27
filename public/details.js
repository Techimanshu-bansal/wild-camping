// Fallback data in case API is unavailable or slow
const fallbackData = {
  alpine: { name: 'Alpine Base Camp', location: 'Old Manali, Manali', state: 'Himachal Pradesh', type: 'Basic', price: 999, capacity: '2 Campers', area: '15 m²', altitude: '2,050 m', difficulty: 'Easy', bestSeason: 'Mar–Jun, Sep–Nov', nearestCity: 'Manali (3 km)', rating: 4.7, reviews: 312, image: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=900', description: 'Nestled in the Himalayan foothills above Old Manali, Alpine Base Camp offers an authentic canvas-tent camping experience under a starlit sky.', included: ['Canvas tent with sleeping bags & pillows', 'Bonfire every evening', 'Breakfast + Dinner'], activities: ['Mountain Trekking', 'Paragliding', 'River Rafting'], facilities: [{ icon: 'fa-toilet', label: 'Shared Washtent' }, { icon: 'fa-fire', label: 'Bonfire Nightly' }], weather: 'Daytime: 10–22°C · Nights: −2 to 8°C.', tips: ['Carry warm clothes', 'Avoid heavy monsoon'], cancelPolicy: 'Free cancellation up to 48 hours before check-in.' },
  riverside: { name: 'Riverside Adventure Camp', location: 'Shivpuri, Rishikesh', state: 'Uttarakhand', type: 'Deluxe', price: 1999, capacity: '2 Campers', area: '20 m²', altitude: '370 m', difficulty: 'Moderate', bestSeason: 'Oct–Jun', nearestCity: 'Rishikesh (16 km)', rating: 4.8, reviews: 527, image: 'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?w=900', description: 'Perched on the sandy banks of the sacred Ganga in Shivpuri, the Riverside Adventure Camp is a paradise.', included: ['Deluxe dome tent', 'All 3 meals', '16 km rafting'], activities: ['White Water Rafting', 'Bungee Jumping'], facilities: [{ icon: 'fa-droplet', label: 'Hot Water' }], weather: 'Daytime: 15–30°C · Nights: 8–18°C.', tips: ['Avoid Jul–Sep'], cancelPolicy: 'Free cancellation up to 72 hours before check-in.' },
  himalayan: { name: 'Himalayan High Camp', location: 'Kaza, Spiti Valley', state: 'Himachal Pradesh', type: 'Luxury', price: 3499, capacity: '3 Campers', area: '28 m²', altitude: '3,800 m', difficulty: 'Moderate', bestSeason: 'Jun–Sep', nearestCity: 'Kaza (8 km)', rating: 4.9, reviews: 189, image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900', description: 'At 3,800 metres above sea level in the remote Spiti Valley, the Himalayan High Camp is extraordinary.', included: ['Insulated heated tent', 'All 3 meals', 'O2 cylinder'], activities: ['Stargazing', 'Key Monastery Visit'], facilities: [{ icon: 'fa-temperature-arrow-up', label: 'Heated Tent' }], weather: 'Daytime: 5–20°C · Nights: −5 to 2°C.', tips: ['Acclimatise in Kaza'], cancelPolicy: 'Free cancellation up to 5 days before check-in.' },
  forest: { name: 'Forest Canopy Tent', location: 'Madikeri, Coorg', state: 'Karnataka', type: 'Basic', price: 1199, capacity: '2 Campers', area: '18 m²', altitude: '1,525 m', difficulty: 'Easy', bestSeason: 'Oct–May', nearestCity: 'Madikeri (12 km)', rating: 4.6, reviews: 248, image: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=900', description: 'Deep inside the misty coffee and spice plantations of Coorg.', included: ['Dome tent', 'Breakfast', 'Plantation tour'], activities: ['Coffee Plantation Tour', 'Waterfall Trek'], facilities: [{ icon: 'fa-leaf', label: 'Nature Trails' }], weather: 'Daytime: 15–28°C · Nights: 10–18°C.', tips: ['Best Oct–Feb'], cancelPolicy: 'Free cancellation up to 48 hours before check-in.' },
  jungle: { name: 'Jungle Glamping Suite', location: 'Dhikuli, Jim Corbett', state: 'Uttarakhand', type: 'Glamping', price: 4999, capacity: '4 Campers', area: '40 m²', altitude: '385 m', difficulty: 'Easy', bestSeason: 'Nov–Jun', nearestCity: 'Ramnagar (10 km)', rating: 4.9, reviews: 411, image: 'https://images.unsplash.com/photo-1525811902-f2342640856e?w=900', description: 'The Jungle Glamping Suite at Jim Corbett National Park.', included: ['Luxury canvas suite', 'All 3 meals', 'Jeep safari'], activities: ['Jeep Safari', 'Bird Watching'], facilities: [{ icon: 'fa-snowflake', label: 'Air Conditioning' }], weather: 'Daytime: 20–38°C · Nights: 10–22°C.', tips: ['Book early'], cancelPolicy: 'Free cancellation up to 7 days before check-in.' },
  desert: { name: 'Desert Star Camp', location: 'Sam Sand Dunes, Jaisalmer', state: 'Rajasthan', type: 'Deluxe', price: 2499, capacity: '2 Campers', area: '22 m²', altitude: '225 m', difficulty: 'Easy', bestSeason: 'Oct–Mar', nearestCity: 'Jaisalmer (42 km)', rating: 4.8, reviews: 634, image: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=900', description: 'In the golden heart of the Thar Desert.', included: ['Bedouin tent', 'Camel ride', 'Folk evening'], activities: ['Camel Safari', 'Dune Bashing'], facilities: [{ icon: 'fa-wind', label: 'Desert Cooler' }], weather: '15–28°C', tips: ['Avoid Apr–Sep'], cancelPolicy: 'Free cancellation up to 48 hours before check-in.' }
};

const pathname = window.location.pathname;
const campId = pathname.split('/').pop() || 'alpine'; // Fallback to alpine if directly accessed

const INR = n => '₹' + Number(n).toLocaleString('en-IN');

const PASTEL = [
  { bg: '#fde8d8', color: '#9a3412', border: '#fed7aa' },
  { bg: '#dbeafe', color: '#1e3a8a', border: '#bfdbfe' },
  { bg: '#d1fae5', color: '#064e3b', border: '#a7f3d0' },
  { bg: '#fef3c7', color: '#78350f', border: '#fde68a' },
  { bg: '#ede9fe', color: '#4c1d95', border: '#ddd6fe' },
  { bg: '#fce7f3', color: '#831843', border: '#fbcfe8' },
  { bg: '#cffafe', color: '#164e63', border: '#a5f3fc' },
  { bg: '#ecfdf5', color: '#14532d', border: '#bbf7d0' }
];

const TYPE_BADGE = {
  Basic:    { bg: '#d1fae5', color: '#065f46', border: '#a7f3d0' },
  Deluxe:   { bg: '#fde8d8', color: '#9a3412', border: '#fed7aa' },
  Luxury:   { bg: '#ede9fe', color: '#4c1d95', border: '#ddd6fe' },
  Glamping: { bg: '#fef3c7', color: '#78350f', border: '#fde68a' },
};

const DIFF_STYLE = {
  Easy:     { bg: '#d1fae5', color: '#065f46' },
  Moderate: { bg: '#fef3c7', color: '#78350f' },
  Hard:     { bg: '#fee2e2', color: '#991b1b' },
};

const TABS = [
  { id: 'about',      label: 'About',      icon: 'fa-circle-info'   },
  { id: 'facilities', label: 'Facilities', icon: 'fa-star'          },
  { id: 'included',   label: 'Inclusions', icon: 'fa-check-circle'  },
  { id: 'activities', label: 'Activities', icon: 'fa-person-hiking' },
  { id: 'tips',       label: 'Tips',       icon: 'fa-lightbulb'     },
];

let camp = null;
let currentTab = 'about';

async function fetchCampsite() {
  try {
    const res = await fetch('/api/campsites');
    if (res.ok) {
      const dbCamps = await res.json();
      camp = dbCamps.find(c => c.id === campId);
    }
  } catch (err) {
    console.warn("API unavailable, trusting local fallback", err);
  }
  
  if (!camp) {
    camp = fallbackData[campId] || null;
    if (camp) camp.id = campId;
  }
  
  render();
}

function setTab(tabId) {
  currentTab = tabId;
  renderTabContent();
  document.querySelectorAll('.cdp-tab').forEach(t => {
    t.style.background = t.dataset.id === tabId ? 'linear-gradient(135deg,#2d6a4f,#40916c)' : 'transparent';
    t.style.color = t.dataset.id === tabId ? '#fff' : '#6b7280';
    t.style.borderBottom = t.dataset.id === tabId ? '2px solid #1a4731' : '2px solid transparent';
  });
}

function renderTabContent() {
  const container = document.getElementById('tab-content-container');
  if (!container) return;
  
  let html = '';
  
  if (currentTab === 'about') {
    html = `
      <div style="display:flex; flex-direction:column; gap:24px;">
        <div>
          <h2 style="color:#1f2937; font-size:20px; font-weight:700; margin-bottom:14px;">
           <i class="fa-solid fa-circle-info" style="color:#2d6a4f; margin-right:10px;"></i>About this Camp
          </h2>
          <p style="color:#4b5563; line-height:1.85; font-size:15px; background:#fff; padding:24px 28px; border-radius:16px; box-shadow:0 2px 14px rgba(0,0,0,.06); border-left:4px solid #2d6a4f;">
            ${camp.description || 'Experience the beauty of the wild!'}
          </p>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:16px;">
          <div style="background:#dbeafe; border:1px solid #bfdbfe; border-radius:14px; padding:18px 20px;">
            <div style="font-weight:700; color:#1e3a8a; margin-bottom:6px; display:flex; align-items:center; gap:8px;">
              <i class="fa-solid fa-calendar-days"></i> Best Season
            </div>
            <div style="color:#1e40af; font-size:15px; font-weight:600;">${camp.bestSeason || 'Year round'}</div>
          </div>
          <div style="background:#fef3c7; border:1px solid #fde68a; border-radius:14px; padding:18px 20px;">
            <div style="font-weight:700; color:#92400e; margin-bottom:6px; display:flex; align-items:center; gap:8px;">
              <i class="fa-solid fa-gauge-simple"></i> Difficulty
            </div>
            <div style="color:#78350f; font-size:15px; font-weight:600;">${camp.difficulty || 'Easy'}</div>
          </div>
          <div style="background:#d1fae5; border:1px solid #a7f3d0; border-radius:14px; padding:18px 20px;">
            <div style="font-weight:700; color:#065f46; margin-bottom:6px; display:flex; align-items:center; gap:8px;">
              <i class="fa-solid fa-city"></i> Nearest City
            </div>
            <div style="color:#064e3b; font-size:15px; font-weight:600;">${camp.nearestCity || 'Nearby town'}</div>
          </div>
          <div style="background:#ede9fe; border:1px solid #ddd6fe; border-radius:14px; padding:18px 20px;">
            <div style="font-weight:700; color:#4c1d95; margin-bottom:6px; display:flex; align-items:center; gap:8px;">
              <i class="fa-solid fa-mountain"></i> Altitude
            </div>
            <div style="color:#4c1d95; font-size:15px; font-weight:600;">${camp.altitude || 'Varies'}</div>
          </div>
        </div>
        <div style="background:#fef3c7; border:1px solid #fde68a; border-radius:14px; padding:16px 22px; display:flex; gap:14px; align-items:flex-start;">
          <i class="fa-solid fa-circle-info" style="color:#d97706; margin-top:2px; font-size:18px;"></i>
          <div><div style="font-weight:700; color:#92400e; margin-bottom:4px;">Cancellation Policy</div><div style="color:#78350f; font-size:14px; line-height:1.6;">${camp.cancelPolicy || 'Standard'}</div></div>
        </div>
      </div>
    `;
  } else if (currentTab === 'facilities') {
    html = `
      <div>
        <h2 style="color:#1f2937; font-size:20px; font-weight:700; margin-bottom:24px;">
         <i class="fa-solid fa-star" style="color:#2d6a4f; margin-right:10px;"></i>Camp Facilities
        </h2>
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(160px, 1fr)); gap:16px;">
          ${(camp.facilities || []).map((f, i) => {
            const p = PASTEL[i % PASTEL.length];
            return `<div class="cdp-fac" style="background:${p.bg}; border-radius:18px; padding:28px 18px; text-align:center; box-shadow:0 3px 14px rgba(0,0,0,.07); border:1px solid ${p.border}; animation: cdpFadeUp .45s ease ${i * 0.07}s both; transition: all .25s;">
              <div style="width:60px; height:60px; background:${p.bg}; border-radius:50%; display:flex; align-items:center; justify-content:center; margin:0 auto 14px;">
                <i class="fa-solid ${f.icon}" style="font-size:24px; color:${p.color}"></i>
              </div>
              <div style="font-weight:700; color:#1f2937; font-size:13px;">${f.label}</div>
            </div>`;
          }).join('')}
        </div>
      </div>
    `;
  } else if (currentTab === 'included') {
    html = `
      <div>
        <h2 style="color:#1f2937; font-size:20px; font-weight:700; margin-bottom:24px;">
         <i class="fa-solid fa-check-circle" style="color:#2d6a4f; margin-right:10px;"></i>What's Included
        </h2>
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(270px, 1fr)); gap:14px;">
          ${(camp.included || []).map((item, i) => `
            <div class="cdp-incl" style="background:#fff; border-radius:14px; padding:16px 20px; display:flex; align-items:center; gap:14px; box-shadow:0 2px 10px rgba(0,0,0,.05); border:1px solid #d1fae5; animation: cdpSlideIn .4s ease ${i * 0.06}s both;">
              <div style="width:34px; height:34px; background:linear-gradient(135deg,#d1fae5,#a7f3d0); border-radius:50%; display:flex; align-items:center; justify-content:center;">
                <i class="fa-solid fa-check" style="color:#059669; font-size:14px;"></i>
              </div>
              <span style="color:#374151; font-size:14px; font-weight:500;">${item}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else if (currentTab === 'activities') {
    html = `
      <div>
        <h2 style="color:#1f2937; font-size:20px; font-weight:700; margin-bottom:24px;">
         <i class="fa-solid fa-person-hiking" style="color:#2d6a4f; margin-right:10px;"></i>Things to Do
        </h2>
        <div style="display:flex; flex-wrap:wrap; gap:12px; margin-bottom:32px;">
          ${(camp.activities || []).map((act, i) => {
            const p = PASTEL[i % PASTEL.length];
            return `<span class="cdp-act" style="background:${p.bg}; color:${p.color}; border:1px solid ${p.border}; padding:10px 22px; border-radius:30px; font-size:14px; font-weight:600; display:flex; align-items:center; gap:8px; animation: cdpZoomIn .35s ease ${i * 0.05}s both;">
              <i class="fa-solid fa-person-hiking" style="font-size:13px;"></i> ${act}
            </span>`;
          }).join('')}
        </div>
      </div>
    `;
  } else if (currentTab === 'tips') {
    html = `
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(280px, 1fr)); gap:24px;">
        <div style="background:linear-gradient(135deg, #dbeafe, #eff6ff); border:1px solid #bfdbfe; border-radius:18px; padding:28px; animation: cdpSlideIn .4s ease both;">
          <h3 style="color:#1e3a8a; font-size:17px; font-weight:700; margin-bottom:16px; display:flex; align-items:center; gap:10px;"><span style="font-size:24px;">🌤️</span> Weather & Climate</h3>
          <p style="color:#1e40af; line-height:1.75; font-size:14px;">${camp.weather || 'Unknown'}</p>
        </div>
        <div style="background:#fff; border-radius:18px; padding:28px; box-shadow:0 4px 20px rgba(0,0,0,.07); border:1px solid #fef3c7; animation: cdpSlideIn .4s ease .12s both;">
          <h3 style="color:#1f2937; font-size:17px; font-weight:700; margin-bottom:16px; display:flex; align-items:center; gap:10px;"><span style="font-size:24px;">💡</span> Pro Tips</h3>
          <div style="display:flex; flex-direction:column; gap:14px;">
            ${(camp.tips || []).map((tip, i) => `
              <div style="display:flex; gap:12px; align-items:flex-start; animation: cdpFadeUp .35s ease ${i * .08}s both;">
                <div style="background:${PASTEL[i % PASTEL.length].bg}; color:${PASTEL[i % PASTEL.length].color}; border-radius:50%; width:28px; height:28px; display:flex; align-items:center; justify-content:center; flex-shrink:0; font-size:12px; font-weight:800;">${i+1}</div>
                <span style="color:#374151; font-size:14px; line-height:1.6;">${tip}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }
  
  container.innerHTML = html;
}

function render() {
  const root = document.getElementById('root');
  if (!camp) {
    root.innerHTML = `
      <div style="min-height:100vh; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:20px;">
        <i class="fa-solid fa-tent-arrow-turn-left" style="font-size:60px; color:#2d6a4f;"></i>
        <p style="font-size:22px; font-weight:700;">Camp not found</p>
        <button onclick="window.location.href='/'" class="btn-confirm" style="width: auto;">← Back to Home</button>
      </div>`;
    return;
  }

  const typeBadge = TYPE_BADGE[camp.type] || TYPE_BADGE.Basic;
  const starsArray = [1,2,3,4,5].map(v => v <= Math.round(camp.rating || 0));

  const stats = [
    { icon: 'fa-campground', label: 'Type', val: camp.type },
    { icon: 'fa-mountain', label: 'Altitude', val: camp.altitude },
    { icon: 'fa-maximize', label: 'Tent Size', val: camp.area },
    { icon: 'fa-users', label: 'Capacity', val: camp.capacity },
    { icon: 'fa-gauge-simple', label: 'Difficulty', val: camp.difficulty, style: DIFF_STYLE[camp.difficulty] },
    { icon: 'fa-calendar-days', label: 'Best Season', val: camp.bestSeason },
  ];

  let html = `
    <!-- HERO -->
    <div style="position:relative; height:clamp(300px, 45vw, 480px); overflow:hidden; margin-top:60px; animation:cdpZoomIn .7s ease both;">
      <img src="${camp.image}" style="width:100%; height:100%; object-fit:cover; display:block;" />
      <div style="position:absolute; inset:0; background:linear-gradient(180deg, rgba(0,0,0,.18) 0%, rgba(0,0,0,.72) 100%);"></div>
      
      <div style="position:absolute; bottom:0; left:0; right:0; padding:clamp(20px,4vw,40px); animation:cdpHero .8s ease .2s both;">
        <div style="display:flex; gap:8px; margin-bottom:12px; flex-wrap:wrap;">
          <span style="background:${typeBadge.bg}; color:${typeBadge.color}; border:1px solid ${typeBadge.border}; padding:4px 14px; border-radius:20px; font-size:12px; font-weight:700;">${camp.type || 'Basic'}</span>
        </div>
        <h1 style="color:#fff; font-size:clamp(22px,4vw,38px); font-weight:800; margin:0 0 10px; line-height:1.2; text-shadow:0 2px 12px rgba(0,0,0,.5);">${camp.name}</h1>
        <div style="display:flex; align-items:center; gap:20px; flex-wrap:wrap;">
          <span style="color:rgba(255,255,255,.9); font-size:14px; display:flex; align-items:center; gap:6px;"><i class="fa-solid fa-location-dot" style="color:#86efac;"></i>${camp.location}, ${camp.state}</span>
          <span style="display:flex; align-items:center; gap:4px;">
            ${starsArray.map(f => `<i class="${f ? 'fa-solid' : 'fa-regular'} fa-star" style="color:#fbbf24; font-size:13px;"></i>`).join('')}
            <span style="color:#fff; font-weight:700; margin-left:4px; font-size:14px;">${camp.rating || 'N/A'}</span>
          </span>
        </div>
      </div>
    </div>

    <!-- QUICK STATS -->
    <div style="padding:24px clamp(16px,4vw,40px); display:flex; gap:12px; flex-wrap:wrap; animation:cdpFadeUp .6s ease .45s both; justify-content:center;">
      ${stats.filter(s=>s.val).map((s, i) => {
        const p = s.style || PASTEL[i % PASTEL.length];
        return `
        <div class="cdp-stat" style="background:#fff; border-radius:14px; padding:12px 18px; display:flex; align-items:center; gap:10px; box-shadow:0 2px 10px rgba(0,0,0,.06); border:1px solid #f0f4f0;">
          <div style="width:38px; height:38px; background:${p.bg}; border-radius:50%; display:flex; align-items:center; justify-content:center;"><i class="fa-solid ${s.icon}" style="font-size:14px; color:${p.color};"></i></div>
          <div><div style="font-size:10px; color:#9ca3af; font-weight:700; text-transform:uppercase;">${s.label}</div><div style="font-size:13px; font-weight:700; color:#1f2937;">${s.val}</div></div>
        </div>`;
      }).join('')}
    </div>

    <!-- TABS -->
    <div style="background:#fff; padding:0 clamp(16px,4vw,40px); display:flex; gap:4px; flex-wrap:wrap; border-bottom:2px solid #f0f0f0; position:sticky; top:60px; z-index:20; box-shadow:0 4px 16px rgba(0,0,0,.07);">
      ${TABS.map(t => `
        <button class="cdp-tab" data-id="${t.id}" onclick="setTab('${t.id}')" style="background:${currentTab===t.id?'linear-gradient(135deg,#2d6a4f,#40916c)':'transparent'}; color:${currentTab===t.id?'#fff':'#6b7280'}; border:none; border-bottom:${currentTab===t.id?'2px solid #1a4731':'2px solid transparent'}; border-radius:10px 10px 0 0; padding:12px 18px; font-weight:600; font-size:14px; cursor:pointer; display:flex; align-items:center; gap:7px; transition:all .22s; margin-bottom:-2px;">
          <i class="fa-solid ${t.icon}"></i> ${t.label}
        </button>
      `).join('')}
    </div>

    <!-- TAB CONTENT CONTAINER -->
    <div id="tab-content-container" style="padding:clamp(24px,4vw,40px); max-width:1140px; margin:0 auto; animation:cdpFadeUp .4s ease both;"></div>

    <!-- STICKY BOOK BAR -->
    <div style="position:fixed; bottom:0; left:0; right:0; background:rgba(255,255,255,.96); backdrop-filter:blur(12px); padding:14px clamp(20px,4vw,40px); box-shadow:0 -4px 24px rgba(0,0,0,.1); z-index:100; display:flex; align-items:center; justify-content:space-between; border-top:1px solid #f0f0f0;">
      <div>
        <div style="display:flex; align-items:baseline; gap:5px;"><span style="font-size:clamp(18px,3vw,24px); font-weight:800; color:#2d6a4f;">${INR(camp.price)}</span><span style="font-size:12px; color:#9ca3af;">/night</span></div>
        <div style="font-size:12px; color:#6b7280;"><i class="fa-solid fa-star" style="color:#fbbf24"></i> ${camp.rating} · ${camp.reviews} reviews</div>
      </div>
      <button class="cdp-bookbtn" onclick="window.location.href='/?book=${camp.id}#tents'" style="background:linear-gradient(135deg,#2d6a4f,#40916c); color:#fff; border:none; border-radius:12px; padding:12px 32px; font-size:15px; font-weight:700; cursor:pointer; transition:all .25s; box-shadow:0 4px 16px rgba(45,106,79,.35); display:flex; align-items:center; gap:8px;">
        <i class="fa-solid fa-tent"></i> Book Now
      </button>
    </div>
  `;
  
  root.innerHTML = html;
  setTab('about'); // Initialize default tab
}

document.addEventListener('DOMContentLoaded', fetchCampsite);

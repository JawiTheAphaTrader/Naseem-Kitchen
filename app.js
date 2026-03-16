/* ============================================================
   Naseem Kitchen – app.js
   APIs used (all FREE, no paid tier needed):
     • TheMealDB  – recipes         (free, no key)
     • YouTube Data API v3          (free quota: 10k/day, key required — get free at console.cloud.google.com)
     • Wikipedia  – history/origins (free, no key)
   ============================================================ */

// ─── CONFIG ────────────────────────────────────────────────
// Get a FREE YouTube Data API v3 key at:
// https://console.cloud.google.com → APIs & Services → YouTube Data API v3
// Then set the environment variable YOUTUBE_API_KEY in Vercel
// (The proxy at /api/youtube.js injects it server-side so it's never exposed)
const YT_PROXY = '/api/youtube';   // our Vercel proxy
const MEAL_API = 'https://www.themealdb.com/api/json/v1/1';
const WIKI_API = 'https://en.wikipedia.org/api/rest_v1/page/summary/';

// ─── FOOD BACKGROUND IMAGES (Unsplash – free, no key) ──────
const BG_IMAGES = [
  'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=1600&q=80', // pancakes
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1600&q=80', // salad bowl
  'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?w=1600&q=80', // meat dish
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1600&q=80', // grilled
  'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1600&q=80', // veggie bowl
  'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1600&q=80', // burger
  'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=1600&q=80', // pasta
  'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=1600&q=80', // colourful food
  'https://images.unsplash.com/photo-1559847844-5315695dadae?w=1600&q=80', // noodles
  'https://images.unsplash.com/photo-1547592180-85f173990554?w=1600&q=80', // breakfast
];

// ─── FEATURED DISHES for welcome grid ──────────────────────
const FEATURED = [
  { name: 'Chicken Biryani',  cuisine: 'South Asian',   img: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&q=80' },
  { name: 'Shakshuka',        cuisine: 'Middle Eastern', img: 'https://images.unsplash.com/photo-1584278860047-22db9ff82bed?w=600&q=80' },
  { name: 'Pad Thai',         cuisine: 'Thai',           img: 'https://images.unsplash.com/photo-1559847844-5315695dadae?w=600&q=80' },
  { name: 'Butter Chicken',   cuisine: 'Indian',         img: 'https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?w=600&q=80' },
  { name: 'Sushi',            cuisine: 'Japanese',       img: 'https://images.unsplash.com/photo-1563612116625-3012372fccce?w=600&q=80' },
  { name: 'Tacos',            cuisine: 'Mexican',        img: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&q=80' },
  { name: 'Moussaka',         cuisine: 'Greek',          img: 'https://images.unsplash.com/photo-1574484284002-952d92456975?w=600&q=80' },
  { name: 'Baklava',          cuisine: 'Turkish',        img: 'https://images.unsplash.com/photo-1519676867240-f03562e64548?w=600&q=80' },
];

// ─── FLOATING FOOD EMOJIS ──────────────────────────────────
const FOOD_EMOJIS = ['🍕','🍜','🥘','🍛','🥗','🍣','🥙','🍱','🧆','🥚','🫕','🥩','🍗','🌮','🥞','🍲','🧇','🥐','🫙','🌽'];

// ─── DOM refs ───────────────────────────────────────────────
const bgStage      = document.getElementById('bgStage');
const floatiesEl   = document.getElementById('floaties');
const heroHeader   = document.getElementById('heroHeader');
const searchInput  = document.getElementById('searchInput');
const searchBtn    = document.getElementById('searchBtn');
const welcomeState = document.getElementById('welcomeState');
const welcomeGrid  = document.getElementById('welcomeGrid');
const loadingState = document.getElementById('loadingState');
const loadingMsg   = document.getElementById('loadingMsg');
const errorState   = document.getElementById('errorState');
const errorText    = document.getElementById('errorText');
const resultsState = document.getElementById('resultsState');
const playerOverlay = document.getElementById('playerOverlay');
const playerIframe  = document.getElementById('playerIframe');
const playerTitle   = document.getElementById('playerTitle');

// ══════════════════════════════════════════════════════════
//  INIT
// ══════════════════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  initBackground();
  initFloaties();
  renderFeaturedGrid();
});

searchInput.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(); });
playerOverlay.addEventListener('click',  e => { if (e.target === playerOverlay) closePlayer(); });
document.addEventListener('keydown',     e => { if (e.key === 'Escape') closePlayer(); });

// ─── ANIMATED BACKGROUND ───────────────────────────────────
function initBackground() {
  const shuffled = [...BG_IMAGES].sort(() => Math.random() - 0.5);
  shuffled.forEach((url, i) => {
    const slide = document.createElement('div');
    slide.className = 'bg-slide';
    slide.style.backgroundImage = `url('${url}')`;
    if (i === 0) slide.classList.add('active');
    bgStage.prepend(slide); // insert before overlay
  });

  let current = 0;
  const slides = bgStage.querySelectorAll('.bg-slide');

  setInterval(() => {
    slides[current].classList.remove('active');
    slides[current].classList.add('exit');
    setTimeout(() => slides[current].classList.remove('exit'), 2000);
    current = (current + 1) % slides.length;
    slides[current].classList.add('active');
  }, 5000);
}

// ─── FLOATING FOOD PARTICLES ────────────────────────────────
function initFloaties() {
  for (let i = 0; i < 18; i++) spawnFloatie(i * 900);
}

function spawnFloatie(delay = 0) {
  const el = document.createElement('span');
  el.className = 'floatie';
  el.textContent = FOOD_EMOJIS[Math.floor(Math.random() * FOOD_EMOJIS.length)];
  const duration = 14000 + Math.random() * 16000;
  const size     = 1.4 + Math.random() * 1.6;
  el.style.cssText = `
    left: ${Math.random() * 100}%;
    font-size: ${size}rem;
    animation-duration: ${duration}ms;
    animation-delay: ${delay}ms;
  `;
  floatiesEl.appendChild(el);
  // recycle
  setTimeout(() => {
    el.remove();
    spawnFloatie(0);
  }, delay + duration);
}

// ─── FEATURED GRID ──────────────────────────────────────────
function renderFeaturedGrid() {
  const label = document.createElement('p');
  label.className = 'welcome-label';
  label.textContent = '✦ Popular dishes to explore ✦';
  welcomeGrid.before(label);

  FEATURED.forEach((dish, i) => {
    const card = document.createElement('div');
    card.className = 'feat-card';
    card.style.animationDelay = `${i * 0.07}s`;
    card.innerHTML = `
      <img src="${dish.img}" alt="${dish.name}" loading="lazy"
           onerror="this.style.display='none'"/>
      <div class="feat-card-overlay"></div>
      <div class="feat-card-body">
        <div class="feat-card-tag">${dish.cuisine}</div>
        <div class="feat-card-name">${dish.name}</div>
      </div>
    `;
    card.addEventListener('click', () => quickSearch(dish.name));
    welcomeGrid.appendChild(card);
  });
}

// ─── STATE HELPERS ──────────────────────────────────────────
function showState(id) {
  [welcomeState, loadingState, resultsState, errorState].forEach(el => {
    el.classList.add('hidden');
  });
  document.getElementById(id).classList.remove('hidden');
}

function setLoading(msg) {
  loadingMsg.textContent = msg || 'Gathering ingredients…';
  showState('loadingState');
}

// ══════════════════════════════════════════════════════════
//  SEARCH FLOW
// ══════════════════════════════════════════════════════════
function quickSearch(dish) {
  searchInput.value = dish;
  doSearch();
}

async function doSearch() {
  const query = searchInput.value.trim();
  if (!query) { searchInput.focus(); return; }

  searchBtn.disabled = true;
  heroHeader.classList.add('compact');
  window.scrollTo({ top: 0, behavior: 'smooth' });

  try {
    // 1. Fetch recipe from TheMealDB
    setLoading('Searching the recipe vault…');
    const meal = await fetchMeal(query);
    if (!meal) {
      errorText.textContent = `We couldn't find "${query}". Try a slightly different spelling.`;
      showState('errorState');
      return;
    }

    // 2. Fetch Wikipedia history
    setLoading('Digging through culinary history…');
    const history = await fetchHistory(meal.strMeal, meal.strArea, meal.strCategory);

    // 3. Fetch YouTube videos
    setLoading('Finding the best video tutorials…');
    const videos = await fetchVideos(meal.strMeal);

    // 4. Render
    renderResults(meal, history, videos);

  } catch (err) {
    console.error(err);
    errorText.textContent = 'Something went wrong. Please check your connection and try again.';
    showState('errorState');
  } finally {
    searchBtn.disabled = false;
  }
}

// ══════════════════════════════════════════════════════════
//  API CALLS
// ══════════════════════════════════════════════════════════

// ─── TheMealDB ──────────────────────────────────────────────
async function fetchMeal(query) {
  const res  = await fetch(`${MEAL_API}/search.php?s=${encodeURIComponent(query)}`);
  const data = await res.json();
  if (!data.meals || !data.meals.length) {
    // Try searching by first word
    const word = query.split(' ')[0];
    const res2  = await fetch(`${MEAL_API}/search.php?s=${encodeURIComponent(word)}`);
    const data2 = await res2.json();
    return data2.meals ? data2.meals[0] : null;
  }
  return data.meals[0];
}

// ─── Wikipedia ──────────────────────────────────────────────
async function fetchHistory(mealName, area, category) {
  const candidates = [
    mealName,
    mealName.split(' ').slice(0, 2).join(' '),
    `${mealName} dish`,
  ];

  for (const term of candidates) {
    try {
      const res  = await fetch(WIKI_API + encodeURIComponent(term), {
        headers: { Accept: 'application/json' }
      });
      if (!res.ok) continue;
      const data = await res.json();
      if (data.extract && data.extract.length > 80) {
        return data.extract;
      }
    } catch { /* try next */ }
  }

  // Fallback generic paragraph
  return `${mealName} is a beloved ${category ? category.toLowerCase() : 'dish'}${area ? ` from ${area}` : ''}, with a rich culinary heritage passed down through generations. Its preparation reflects the cultural traditions, spice trade routes, and agricultural heritage of its home region. Enjoyed by millions worldwide, this dish continues to evolve while staying rooted in its authentic origins.`;
}

// ─── YouTube (via our /api/youtube proxy) ──────────────────
async function fetchVideos(mealName) {
  try {
    const res  = await fetch(`${YT_PROXY}?q=${encodeURIComponent(mealName + ' recipe')}`);
    if (!res.ok) throw new Error('YouTube proxy failed');
    const data = await res.json();
    return data.items || [];
  } catch (e) {
    console.warn('YouTube fetch failed, returning empty:', e);
    return [];
  }
}

// ══════════════════════════════════════════════════════════
//  RENDER
// ══════════════════════════════════════════════════════════
function renderResults(meal, history, ytVideos) {
  // Build ingredients list from TheMealDB's 20 ingredient fields
  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const ing = (meal[`strIngredient${i}`] || '').trim();
    const mea = (meal[`strMeasure${i}`]    || '').trim();
    if (ing) ingredients.push(`${mea} ${ing}`.trim());
  }

  // Split instructions into steps
  const rawSteps = (meal.strInstructions || '')
    .split(/\r?\n|\. (?=[A-Z])/)
    .map(s => s.replace(/^STEP\s*\d+\s*/i, '').trim())
    .filter(s => s.length > 12);

  const ingredientHTML = ingredients
    .map(i => `<li>${esc(i)}</li>`)
    .join('');

  const stepsHTML = rawSteps
    .map(s => `<li>${esc(s.replace(/\.+$/, '') + '.')}</li>`)
    .join('');

  const historyHTML = history
    .split(/\n+/)
    .filter(p => p.trim())
    .map(p => `<p>${esc(p)}</p>`)
    .join('');

  const heroImg = meal.strMealThumb || BG_IMAGES[0];

  const videosHTML = buildVideosHTML(ytVideos, meal.strMeal);

  const area = meal.strArea || '';
  const cat  = meal.strCategory || '';

  resultsState.innerHTML = `
    <div class="recipe-hero">
      <div class="recipe-hero-img" style="background-image:url('${esc(heroImg)}')"></div>
      <div class="recipe-hero-overlay"></div>
      <div class="recipe-hero-body">
        <div class="recipe-badge">${esc(area || cat || 'Recipe')}</div>
        <h2 class="recipe-name">${esc(meal.strMeal)}</h2>
        <p class="recipe-tagline">${esc(cat)} ${area ? '· ' + area : ''}</p>
        <div class="meta-bar">
          ${ingredients.length ? `<span class="meta-pill">🧂 ${ingredients.length} ingredients</span>` : ''}
          ${rawSteps.length    ? `<span class="meta-pill">📋 ${rawSteps.length} steps</span>` : ''}
          ${area               ? `<span class="meta-pill">📍 ${esc(area)}</span>` : ''}
          ${cat                ? `<span class="meta-pill">🏷 ${esc(cat)}</span>` : ''}
          ${meal.strYoutube    ? `<a class="meta-pill" href="${esc(meal.strYoutube)}" target="_blank" rel="noopener" style="text-decoration:none;cursor:pointer">▶ Official Video</a>` : ''}
        </div>
      </div>
    </div>

    <div class="content-grid">
      <div class="card" style="animation-delay:0.05s">
        <div class="card-label">Ingredients</div>
        <ul class="ingredient-list">${ingredientHTML}</ul>
      </div>
      <div class="card" style="animation-delay:0.1s">
        <div class="card-label">Method</div>
        <ol class="step-list">${stepsHTML}</ol>
      </div>
      <div class="history-card">
        <div class="card-label">History &amp; Origins</div>
        ${historyHTML}
      </div>
    </div>

    ${videosHTML}
  `;

  showState('resultsState');
  resultsState.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ─── VIDEO CARDS ────────────────────────────────────────────
function buildVideosHTML(items, fallbackTitle) {
  if (!items || items.length === 0) {
    // Fallback: link to YouTube search
    const q = encodeURIComponent(fallbackTitle + ' recipe');
    return `
      <div class="videos-section">
        <h3 class="section-heading">Watch &amp; Learn</h3>
        <p style="color:rgba(255,254,249,0.6);font-size:14px;padding:0.5rem 0;">
          YouTube search not configured — 
          <a href="https://www.youtube.com/results?search_query=${q}"
             target="_blank" rel="noopener"
             style="color:var(--gold);text-decoration:underline">
            search YouTube directly ↗
          </a>
        </p>
      </div>`;
  }

  const cards = items.slice(0, 3).map((item, i) => {
    const id      = item.id?.videoId || '';
    const title   = item.snippet?.title || 'Recipe Video';
    const channel = item.snippet?.channelTitle || '';
    const thumb   = item.snippet?.thumbnails?.medium?.url || `https://img.youtube.com/vi/${id}/mqdefault.jpg`;

    return `
      <button class="video-card" style="animation-delay:${0.05 + i*0.07}s"
              onclick="playVideo('${esc(id)}','${esc(title).replace(/'/g,"&#39;")}')"
              aria-label="Play: ${esc(title)}">
        <div class="video-thumb">
          <img src="${esc(thumb)}" alt="${esc(title)}" loading="lazy" onerror="this.style.visibility='hidden'"/>
          <div class="play-btn">
            <div class="play-circle">
              <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            </div>
          </div>
        </div>
        <div class="video-info">
          <div class="video-title">${esc(title)}</div>
          ${channel ? `<div class="video-channel">${esc(channel)}</div>` : ''}
        </div>
      </button>`;
  }).join('');

  return `
    <div class="videos-section">
      <h3 class="section-heading">Watch &amp; Learn</h3>
      <div class="videos-grid">${cards}</div>
    </div>`;
}

// ─── PLAYER ────────────────────────────────────────────────
function playVideo(id, title) {
  if (!id) return;
  playerTitle.textContent = title || 'Now playing';
  playerIframe.src = `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`;
  playerOverlay.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closePlayer() {
  playerIframe.src = '';
  playerOverlay.classList.add('hidden');
  document.body.style.overflow = '';
}

// ─── HTML ESCAPE ───────────────────────────────────────────
function esc(s) {
  return String(s || '')
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;');
}

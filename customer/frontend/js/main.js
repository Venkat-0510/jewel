const API_BASE = location.origin; // assuming served by same origin

const collections = [
  { name: 'Wedding', image: 'https://images.unsplash.com/photo-1520962918287-7448c2878f65?q=80&w=1200&auto=format&fit=crop' },
  { name: 'Daily Wear', image: 'https://images.unsplash.com/photo-1556228453-efd1e0d4f8f6?q=80&w=1200&auto=format&fit=crop' },
  { name: 'Diamond Specials', image: 'https://images.unsplash.com/photo-1617038260897-5e38c68903f1?q=80&w=1200&auto=format&fit=crop' },
  { name: 'Festive Offers', image: 'https://images.unsplash.com/photo-1617038260317-02b558e5a5f8?q=80&w=1200&auto=format&fit=crop' }
];

const wrap = document.getElementById('collections');
if (wrap) {
  wrap.innerHTML = collections.map(c => `
    <a class="card" href="./catalog.html?collection=${encodeURIComponent(c.name)}">
      <img src="${c.image}" alt=" {c.name}">
      <div class="p">
        <h3>${c.name}</h3>
        <p class="muted">Explore ${c.name} picks</p>
      </div>
    </a>
  `).join('');
}

// Show live rates if available
fetch(`${API_BASE}/api/rates/latest`).then(r=>r.json()).then(rate=>{
  if (!rate || !rate.goldRate) return;
  const footer = document.querySelector('footer');
  const p = document.createElement('p');
  p.className = 'muted';
  p.textContent = `Gold: ₹${rate.goldRate}/g • Silver: ₹${rate.silverRate}/g`;
  footer.appendChild(p);
}).catch(()=>{});


// ====== Certificate Data (Edit to add your certificates) ======
const certificates = [
  { id: 1, title: 'React - Frontend Certification', file: 'assets/certs/cert-react.jpg', type: 'image', tags: ['React', 'Frontend'] },
  { id: 2, title: 'Python for Everybody', file: 'assets/certs/cert-python.pdf', type: 'pdf', tags: ['Python'] },
  { id: 3, title: 'AWS Cloud Practitioner', file: 'assets/certs/cert-aws.jpg', type: 'image', tags: ['AWS', 'Cloud'] },
  { id: 4, title: 'Data Structures - Certificate', file: 'assets/certs/cert-ds.jpg', type: 'image', tags: ['CS', 'Algorithms'] },
];

// ===== Variables =====
let itemsPerPage = 6;
let currentPage = 1;

// ===== DOM =====
const grid = document.getElementById('certGrid');
const loadMoreBtn = document.getElementById('loadMoreBtn');
const tagButtons = document.getElementById('tagButtons');
const searchInput = document.getElementById('searchInput');

const viewerModal = new bootstrap.Modal(document.getElementById('viewerModal'));
const viewerContent = document.getElementById('viewerContent');
const viewerTitle = document.getElementById('viewerTitle');
const viewerTags = document.getElementById('viewerTags');
const openNewBtn = document.getElementById('openNewBtn');
const downloadBtn = document.getElementById('downloadBtn');

// ===== Footer Year =====
document.getElementById('copyYear').textContent = new Date().getFullYear();

// ===== Build Tag Buttons =====
function buildTags() {
  const allTags = new Set();
  certificates.forEach(c => c.tags.forEach(t => allTags.add(t)));

  // "All" button
  const allBtn = document.createElement('button');
  allBtn.className = 'btn btn-dark active';
  allBtn.dataset.tag = 'all';
  allBtn.textContent = 'All';
  tagButtons.appendChild(allBtn);

  // Create tag buttons
  Array.from(allTags)
    .sort()
    .forEach(tag => {
      const btn = document.createElement('button');
      btn.className = 'btn btn-outline-secondary';
      btn.dataset.tag = tag;
      btn.textContent = tag;
      tagButtons.appendChild(btn);
    });
}

// ===== Render Certificate Grid =====
function renderGrid({ tag = 'all', q = '' } = {}) {
  grid.innerHTML = '';

  const searchQuery = q.trim().toLowerCase();

  // Filtering
  let filtered = certificates.filter(c => {
    const tagMatch = tag === 'all' ? true : c.tags.includes(tag);
    const titleMatch =
      c.title.toLowerCase().includes(searchQuery) ||
      c.tags.join(' ').toLowerCase().includes(searchQuery);
    return tagMatch && titleMatch;
  });

  // Pagination
  const end = currentPage * itemsPerPage;
  const visibleItems = filtered.slice(0, end);

  // Create Cards
  visibleItems.forEach(c => {
    const col = document.createElement('div');
    col.className = 'col-sm-6 col-md-4';

    col.innerHTML = `
      <div class="cert-card" data-id="${c.id}">
        <img class="cert-thumb" src="${c.type === 'image' ? c.file : c.thumb || 'assets/pdf-thumb.png'}" alt="${c.title}">
        <div class="cert-body">
          <h5 class="cert-title">${c.title}</h5>
          <div class="cert-sub mt-2">
            ${c.tags.map(t => `<span class="tag">${t}</span>`).join('')}
          </div>
        </div>
      </div>
    `;

    grid.appendChild(col);
  });

  // Show/Hide Load More
  loadMoreBtn.style.display = filtered.length > end ? 'block' : 'none';

  // Click Handler
  document.querySelectorAll('.cert-card').forEach(card => {
    card.onclick = () => openViewer(card.dataset.id);
  });
}

// ===== Open Viewer Modal =====
function openViewer(id) {
  const cert = certificates.find(c => c.id == id);
  if (!cert) return;

  viewerTitle.textContent = cert.title;
  viewerTags.textContent = cert.tags.join(' • ');

  openNewBtn.href = cert.file;
  downloadBtn.href = cert.file;
  downloadBtn.setAttribute('download', '');

  viewerContent.innerHTML = '';

  if (cert.type === 'image') {
    viewerContent.innerHTML = `<img src="${cert.file}" class="img-fluid rounded shadow">`;
  } else {
    viewerContent.innerHTML = `
      <iframe src="${cert.file}" class="w-100" style="height:70vh; border-radius:10px;"></iframe>
      <p class="text-center mt-2 text-muted">If the PDF does not load, click "Open in new tab".</p>
    `;
  }

  viewerModal.show();
}

// ===== Tag Button Click =====
tagButtons.addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (!btn) return;

  // Active State
  tagButtons.querySelectorAll('button').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  currentPage = 1;
  renderGrid({ tag: btn.dataset.tag, q: searchInput.value });
});

// ===== Search Input =====
searchInput.addEventListener('input', () => {
  currentPage = 1;
  const activeTag = tagButtons.querySelector('button.active')?.dataset.tag || 'all';
  renderGrid({ tag: activeTag, q: searchInput.value });
});

// ===== Load More =====
loadMoreBtn.addEventListener('click', () => {
  currentPage++;
  const activeTag = tagButtons.querySelector('button.active')?.dataset.tag || 'all';
  renderGrid({ tag: activeTag, q: searchInput.value });
});

// ===== Init =====
buildTags();
renderGrid();

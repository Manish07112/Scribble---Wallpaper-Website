let currentCategory = '';
const savedImages = [];
const accessKey = 'uvYVpWegEux0o6Ac5Vy4yEb6_hHTPEg64mN9JpYW-e0';

function toggleTheme() { document.body.classList.toggle('dark-mode'); }
function toggleMenu() { document.getElementById('navMenu').classList.toggle('active'); }

async function loadImages(category = '') {
  currentCategory = category;
  const gallery = document.getElementById('gallery');
  gallery.innerHTML = '<p class="loading">Loading...</p>';

  const keywords = category ? [category] : ['nature', 'city', 'anime', 'abstract', 'cars', 'space', 'technology', 'animals', 'flowers'];
  const query = keywords[Math.floor(Math.random() * keywords.length)];

  try {
    const res = await fetch(`https://api.unsplash.com/search/photos?query=${query}&per_page=12&client_id=${accessKey}`);
    const data = await res.json();
    gallery.innerHTML = '';

    data.results.forEach((photo) => {
      const wrapper = createImageWrapper(photo.urls.regular, photo.alt_description || query);
      gallery.appendChild(wrapper);
    });
    adjustGridSpans();
  } catch (err) {
    console.error('Error fetching images:', err);
    gallery.innerHTML = '<p style="text-align:center; color:#f00;">Failed to load images.</p>';
  }
}

async function searchImages() {
  const term = document.getElementById('searchInput').value.trim();
  if (!term) return loadImages();

  const gallery = document.getElementById('gallery');
  gallery.innerHTML = '<p class="loading">Loading...</p>';

  try {
    const res = await fetch(`https://api.unsplash.com/search/photos?query=${term}&per_page=12&client_id=${accessKey}`);
    const data = await res.json();
    gallery.innerHTML = '';

    data.results.forEach((photo) => {
      const wrapper = createImageWrapper(photo.urls.regular, photo.alt_description || term);
      gallery.appendChild(wrapper);
    });
    adjustGridSpans();
  } catch (err) {
    console.error('Error fetching search results:', err);
    gallery.innerHTML = '<p style="text-align:center; color:#f00;">Search failed.</p>';
  }
}

function createImageWrapper(imgUrl, altText) {
  const wrapper = document.createElement('div');
  wrapper.className = 'img-wrapper';

  const img = document.createElement('img');
  img.src = imgUrl;
  img.alt = altText;

  const downloadBtn = document.createElement('button');
  downloadBtn.className = 'download-btn';
  downloadBtn.innerText = 'Download';
  downloadBtn.onclick = async () => {
    try {
      const response = await fetch(imgUrl);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `wallpaper-${Date.now()}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error('Download failed:', err);
      alert('Download failed. Please try again.');
    }
  };

  const saveBtn = document.createElement('a');
  saveBtn.className = 'save-icon';
  saveBtn.innerText = '❤';
  if (savedImages.includes(imgUrl)) saveBtn.classList.add('saved');
  saveBtn.onclick = () => saveImage(imgUrl, saveBtn);

  wrapper.appendChild(img);
  wrapper.appendChild(downloadBtn);
  wrapper.appendChild(saveBtn);

  return wrapper;
}

function adjustGridSpans() {
  const rowHeight = parseInt(window.getComputedStyle(document.querySelector('.gallery')).getPropertyValue('grid-auto-rows'));
  const wrappers = document.querySelectorAll('.img-wrapper');
  wrappers.forEach(wrapper => {
    const img = wrapper.querySelector('img');
    if (img.complete) {
      const rowSpan = Math.ceil((img.offsetHeight + 20) / rowHeight);
      wrapper.style.gridRowEnd = `span ${rowSpan}`;
    } else {
      img.onload = () => {
        const rowSpan = Math.ceil((img.offsetHeight + 20) / rowHeight);
        wrapper.style.gridRowEnd = `span ${rowSpan}`;
      };
    }
  });
}

function saveImage(url, btn) {
  if (!savedImages.includes(url)) {
    savedImages.push(url);
    localStorage.setItem('savedImages', JSON.stringify(savedImages));
    alert('Image saved!');
    btn.classList.add('saved');
  }
}

function showSavedImages() {
  const gallery = document.getElementById('gallery');
  gallery.innerHTML = '';

  if (savedImages.length === 0) {
    gallery.innerHTML = '<p style="text-align:center; color:#aaa;">No saved images.</p>';
    return;
  }

  savedImages.forEach((imgUrl) => {
    const wrapper = createImageWrapper(imgUrl, 'saved');
    gallery.appendChild(wrapper);
  });
  adjustGridSpans();
}

function loadSavedImages() {
  const stored = localStorage.getItem('savedImages');
  if (stored) {
    const parsed = JSON.parse(stored);
    parsed.forEach((url) => {
      if (!savedImages.includes(url)) savedImages.push(url);
    });
  }
}

loadSavedImages();
loadImages();
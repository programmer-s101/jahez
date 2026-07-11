/**
 * Jahez List PWA - Main App Logic
 */

let appData = null;
let currentPageId = 'welcome';
let currentEditItemIndex = -1;

// --- DOM Elements ---
const els = {
  splash: document.getElementById('splash'),
  app: document.getElementById('app'),
  tabsContainer: document.getElementById('tabs-container'),
  addPageBtn: document.getElementById('add-page-btn'),
  mainContent: document.getElementById('main-content'),
  
  // Item Modal
  itemModal: document.getElementById('item-modal'),
  closeModalBtn: document.getElementById('close-modal-btn'),
  cancelModalBtn: document.getElementById('cancel-modal-btn'),
  saveItemBtn: document.getElementById('save-item-btn'),
  deleteItemModalBtn: document.getElementById('delete-item-modal-btn'),
  itemForm: document.getElementById('item-form'),
  
  // Welcome Modal
  welcomeModal: document.getElementById('welcome-modal'),
  closeWelcomeBtn: document.getElementById('close-welcome-btn'),
  saveWelcomeBtn: document.getElementById('save-welcome-btn'),
  
  welcomeImgInput: document.getElementById('welcome-img'),
  welcomeImgPreview: document.getElementById('welcome-img-preview'),
  welcomeImgData: document.getElementById('welcome-img-data'),
  welcomeImgUploadText: document.getElementById('welcome-img-upload-text')
};

let defaultWelcomeImgData = '';

async function imageToDataUri(url) {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = () => resolve(url);
      reader.readAsDataURL(blob);
    });
  } catch (e) {
    console.error("Failed to convert image to data URI:", e);
    return url;
  }
}

// --- Initialization ---
async function initApp() {
  await DB.init();
  appData = await DB.load();
  
  // Ensure array
  if (!appData.pages) appData.pages = [];
  if (!appData.welcomeDetails) appData.welcomeDetails = { names: '', date: '' };

  // Pre-load default welcome cover as base64 to avoid html2canvas path resolution issues
  defaultWelcomeImgData = await imageToDataUri('assets/welcome-bg.png');

  renderTabs();
  renderAllPages();
  switchTab('welcome');

  // Hide splash
  setTimeout(() => {
    els.splash.classList.add('hidden');
    els.app.classList.add('visible');
  }, 1000);

  setupEvents();
}

// --- Rendering ---
function renderTabs() {
  // Remove existing tabs
  document.querySelectorAll('.tab-btn').forEach(el => el.remove());

  // Welcome Tab
  const welcomeTab = document.createElement('button');
  welcomeTab.className = 'tab-btn';
  welcomeTab.innerHTML = '<span class="tab-icon">🌸</span> Welcome';
  welcomeTab.dataset.pageId = 'welcome';
  welcomeTab.onclick = () => switchTab('welcome');
  els.tabsContainer.insertBefore(welcomeTab, els.addPageBtn);

  // List Pages Tabs
  appData.pages.forEach((page, idx) => {
    const tab = document.createElement('button');
    tab.className = 'tab-btn';
    tab.innerHTML = `<span class="tab-icon">📄</span> Page ${idx + 1}`;
    tab.dataset.pageId = page.id;
    tab.onclick = () => switchTab(page.id);
    els.tabsContainer.insertBefore(tab, els.addPageBtn);
  });
}

function renderAllPages() {
  els.mainContent.innerHTML = '';
  els.mainContent.appendChild(createWelcomePageHTML());
  
  appData.pages.forEach((page, idx) => {
    els.mainContent.appendChild(createListPageHTML(page, idx + 1));
  });
}

function createWelcomePageHTML() {
  const wrap = document.createElement('div');
  wrap.className = 'page-view';
  wrap.id = 'page-welcome';
  
  const d = appData.welcomeDetails;
  
  // Use custom uploaded cover if exists, otherwise default to generated cover image
  const imgUrl = d.image || defaultWelcomeImgData || 'assets/welcome-bg.png';

  wrap.innerHTML = `
    <div class="page-preview-wrapper">
      <div class="page-controls">
        <h2>Welcome Page</h2>
        <button class="btn btn-outline btn-sm" onclick="openWelcomeModal()">✏️ Upload Custom Cover</button>
        <button class="btn btn-primary btn-sm" onclick="exportPage('jahez-welcome', 'Welcome_Page')">⬇ Save Image</button>
      </div>
      <div id="jahez-welcome" class="jahez-page welcome-page" style="padding: 0; display: block; width: 100%; aspect-ratio: 1 / 1.4142; background-image: url('${imgUrl}'); background-size: contain; background-repeat: no-repeat; background-position: center; background-color: #fdf6ec; border: none; box-shadow: none; min-height: auto;">
        <!-- Image is rendered as background-image for perfect PWA printing support -->
      </div>
    </div>
  `;
  return wrap;
}

function createListPageHTML(page, pageNumber) {
  const wrap = document.createElement('div');
  wrap.className = 'page-view';
  wrap.id = `page-${page.id}`;
  
  const d = new Date(page.dateCreated);
  const dateStr = `${d.getDate()}/${d.getMonth()+1}/${d.getFullYear()}`;

  // Calculate cumulative serial offset
  const pageIdx = appData.pages.findIndex(p => p.id === page.id);
  let offset = 0;
  for (let i = 0; i < pageIdx; i++) {
    offset += appData.pages[i].items.length;
  }

  let rows = '';
  // Render active items
  if (page.items.length > 0) {
    rows += page.items.map((item, idx) => `
      <tr>
        <td>${offset + idx + 1}</td>
        <td style="text-align: left">${item.en}</td>
        <td>${item.qty}</td>
        <td class="ur-text">${item.ur}</td>
        <td class="actions-cell" data-html2canvas-ignore="true">
          <button class="row-action-btn" onclick="editItem('${page.id}', ${idx})">✏️</button>
        </td>
      </tr>
    `).join('');
  }

  // Pad the table with empty rows up to 16
  const emptyRowsCount = 16 - page.items.length;
  for (let i = 0; i < emptyRowsCount; i++) {
    const emptyIdx = page.items.length + i;
    rows += `
      <tr class="empty-placeholder-row">
        <td>${offset + emptyIdx + 1}</td>
        <td style="text-align: left">&nbsp;</td>
        <td>&nbsp;</td>
        <td class="ur-text">&nbsp;</td>
        <td class="actions-cell" data-html2canvas-ignore="true" style="opacity: 0.2;">
          <span style="font-size: 0.75rem;">—</span>
        </td>
      </tr>
    `;
  }

  const isPageFull = page.items.length >= 16;
  const displayDate = page.customDate || dateStr;

  wrap.innerHTML = `
    <div class="page-preview-wrapper">
      <div class="page-controls">
        <h2>Page ${pageNumber}</h2>
        <div style="display: flex; align-items: center; gap: 0.35rem; margin-right: 0.5rem;" data-html2canvas-ignore="true">
          <label style="font-size: 0.78rem; font-weight: 500; color: var(--text-mid);">Edit Date:</label>
          <input type="text" class="form-input" style="padding: 0.2rem 0.4rem; font-size: 0.78rem; width: 100px; height: auto;" value="${displayDate}" onchange="updatePageDate('${page.id}', this.value)">
        </div>
        <button class="btn btn-outline btn-sm btn-danger" onclick="deletePage('${page.id}')">🗑️ Delete Page</button>
        <button class="btn btn-primary btn-sm" onclick="exportPage('jahez-page-${page.id}', 'Jahez_Page_${pageNumber}')">⬇ Save Image</button>
      </div>
      <div id="jahez-page-${page.id}" class="jahez-page list-page">
        <div class="lp-header">
          <div class="lp-bismillah">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم</div>
          <div class="lp-title-ur">فہرست جہیز</div>
          <div class="lp-title-en">JAHEZ LIST ♥</div>
          <div class="lp-meta">
            <div class="lp-meta-box">Page: ${pageNumber}</div>
            <div class="lp-meta-box">Date: ${displayDate}</div>
          </div>
        </div>
        <table class="items-table">
          <thead>
            <tr>
              <th style="width: 40px">Sr#</th>
              <th style="text-align: left">Item Details</th>
              <th>Quantity</th>
              <th class="ur">تفصیل سامان</th>
              <th data-html2canvas-ignore="true">Action</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
            <tr class="add-item-row" data-html2canvas-ignore="true" style="${isPageFull ? 'display: none;' : ''}">
              <td colspan="5">
                <button class="btn btn-gold btn-sm" onclick="openItemModal('${page.id}')">+ Add New Item</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `;
  return wrap;
}

// --- Navigation ---
function switchTab(pageId) {
  currentPageId = pageId;
  
  // Update Tabs UI
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.pageId === pageId);
  });

  // Update Views
  document.querySelectorAll('.page-view').forEach(view => {
    view.classList.toggle('active', view.id === `page-${pageId}`);
  });
}

// --- Actions ---
async function addPage() {
  const newPage = {
    id: Date.now().toString(),
    dateCreated: Date.now(),
    items: []
  };
  appData.pages.push(newPage);
  await DB.save(appData);
  
  renderTabs();
  els.mainContent.appendChild(createListPageHTML(newPage, appData.pages.length));
  switchTab(newPage.id);
}

async function deletePage(id) {
  if (confirm('Are you sure you want to delete this entire page?')) {
    appData.pages = appData.pages.filter(p => p.id !== id);
    await DB.save(appData);
    renderTabs();
    renderAllPages();
    switchTab('welcome');
  }
}

// --- Welcome Edit ---
window.openWelcomeModal = () => {
  document.getElementById('welcome-names').value = appData.welcomeDetails.names || '';
  document.getElementById('welcome-date').value = appData.welcomeDetails.date || '';
  
  if (appData.welcomeDetails.image) {
    els.welcomeImgPreview.src = appData.welcomeDetails.image;
    els.welcomeImgPreview.style.display = 'block';
    els.welcomeImgUploadText.style.display = 'none';
    els.welcomeImgData.value = appData.welcomeDetails.image;
  } else {
    els.welcomeImgPreview.style.display = 'none';
    els.welcomeImgPreview.src = '';
    els.welcomeImgUploadText.style.display = 'block';
    els.welcomeImgData.value = '';
  }
  
  els.welcomeModal.classList.add('open');
};

els.closeWelcomeBtn.onclick = () => els.welcomeModal.classList.remove('open');

els.saveWelcomeBtn.onclick = async () => {
  appData.welcomeDetails.names = document.getElementById('welcome-names').value.trim();
  appData.welcomeDetails.date = document.getElementById('welcome-date').value.trim();
  appData.welcomeDetails.image = document.getElementById('welcome-img-data').value;
  await DB.save(appData);
  
  renderAllPages();
  switchTab('welcome');
  els.welcomeModal.classList.remove('open');
};


// --- Item Modal ---
window.openItemModal = (pageId) => {
  currentPageId = pageId;
  const page = appData.pages.find(p => p.id === pageId);
  if (page && page.items.length >= 16) {
    alert("To fit perfectly in A4 PDF, a maximum of 16 items is allowed per page. Please add a new page (+ Add Page) for more items!");
    return;
  }
  
  currentEditItemIndex = -1;
  els.itemForm.reset();
  els.deleteItemModalBtn.style.display = 'none';
  
  document.getElementById('modal-title').innerText = 'Add New Item';
  els.itemModal.classList.add('open');
};

window.editItem = (pageId, itemIndex) => {
  currentPageId = pageId;
  currentEditItemIndex = itemIndex;
  const page = appData.pages.find(p => p.id === pageId);
  const item = page.items[itemIndex];
  
  document.getElementById('item-en').value = item.en;
  document.getElementById('item-qty').value = item.qty;
  document.getElementById('item-ur').value = item.ur;
  
  els.deleteItemModalBtn.style.display = 'inline-flex';
  
  document.getElementById('modal-title').innerText = 'Edit Item';
  els.itemModal.classList.add('open');
};

const closeItemModal = () => els.itemModal.classList.remove('open');
els.closeModalBtn.onclick = closeItemModal;
els.cancelModalBtn.onclick = (e) => { e.preventDefault(); closeItemModal(); };

els.saveItemBtn.onclick = async (e) => {
  e.preventDefault();
  
  const en = document.getElementById('item-en').value.trim();
  const qty = document.getElementById('item-qty').value.trim();
  const ur = document.getElementById('item-ur').value.trim();
  
  if (!en || !qty || !ur) {
    alert('Please fill out English name, Quantity, and Urdu name.');
    return;
  }
  
  const page = appData.pages.find(p => p.id === currentPageId);
  
  if (currentEditItemIndex === -1) {
    if (page.items.length >= 16) {
      alert("To fit perfectly in A4 PDF, a maximum of 16 items is allowed per page. Please add a new page (+ Add Page) for more items!");
      return;
    }
    page.items.push({ en, qty, ur });
  } else {
    // Preserve image if any exists from old data, but otherwise just save text fields
    const oldItem = page.items[currentEditItemIndex];
    page.items[currentEditItemIndex] = { en, qty, ur, image: oldItem ? oldItem.image : undefined };
  }
  
  await DB.save(appData);
  closeItemModal();
  renderAllPages();
  switchTab(currentPageId);
};

window.updatePageDate = async (pageId, newDate) => {
  const page = appData.pages.find(p => p.id === pageId);
  if (page) {
    page.customDate = newDate;
    await DB.save(appData);
    renderAllPages();
    switchTab(pageId);
  }
};

// --- Events ---
function setupEvents() {
  els.addPageBtn.addEventListener('click', addPage);

  // Modal Delete Item Button Click
  if (els.deleteItemModalBtn) {
    els.deleteItemModalBtn.onclick = async (e) => {
      e.preventDefault();
      if (confirm('Are you sure you want to delete this item?')) {
        const page = appData.pages.find(p => p.id === currentPageId);
        if (page && currentEditItemIndex !== -1) {
          page.items.splice(currentEditItemIndex, 1);
          await DB.save(appData);
          closeItemModal();
          renderAllPages();
          switchTab(currentPageId);
        }
      }
    };
  }
  
  // Welcome Image Upload Event
  if (els.welcomeImgInput) {
    els.welcomeImgInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.src = ev.target.result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 1000;
          let width = img.width;
          let height = img.height;

          if (width > MAX_WIDTH) {
            height = Math.round((height * MAX_WIDTH) / width);
            width = MAX_WIDTH;
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          
          const resizedBase64 = canvas.toDataURL('image/jpeg', 0.9);
          
          els.welcomeImgPreview.src = resizedBase64;
          els.welcomeImgPreview.style.display = 'block';
          els.welcomeImgUploadText.style.display = 'none';
          els.welcomeImgData.value = resizedBase64;
        };
      };
      reader.readAsDataURL(file);
    });
  }
}

// Start app
window.addEventListener('DOMContentLoaded', initApp);

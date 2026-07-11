/**
 * Jahez List PWA - Export Logic (Image & PDF)
 * Uses html2canvas and jsPDF.
 */

// Global export configs
const EXPORT_SCALE = 2; // scale for html2canvas to improve quality

/**
 * Export a single page as Image (PNG)
 */
window.exportPage = async (elementId, filename) => {
  const el = document.getElementById(elementId);
  if (!el) return;

  // Temporarily force styles for accurate capture
  const originalBorder = el.style.border;
  const originalBoxShadow = el.style.boxShadow;
  
  try {
    const canvas = await html2canvas(el, {
      scale: EXPORT_SCALE,
      useCORS: true,
      backgroundColor: '#fdf6ec',
      onclone: (clonedDoc) => {
        // Ensure actions buttons are hidden (handled by data-html2canvas-ignore in HTML)
      }
    });

    const link = document.createElement('a');
    link.download = `${filename}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  } catch (error) {
    console.error("Export failed:", error);
    alert('Failed to save image.');
  }
};

/**
 * Export ALL pages as a single PDF
 */
document.getElementById('download-all-btn').addEventListener('click', async () => {
  if (!appData || appData.pages.length === 0) {
    alert("Add some list pages first before exporting PDF!");
    // We still export if only welcome page is there, but warning if empty app
  }

  const overlay = document.getElementById('progress-overlay');
  const progressBar = document.getElementById('progress-bar');
  const progressText = document.getElementById('progress-text');
  
  overlay.classList.add('show');
  
  try {
    // A4 dimensions in mm
    const pdf = new jspdf.jsPDF('p', 'mm', 'a4');
    const a4Width = 210;
    const a4Height = 297;

    // Collect all pages in order: welcome -> page 1 -> page 2 ...
    const pagesToExport = [];
    
    // 1. Welcome Page
    pagesToExport.push(document.getElementById('jahez-welcome'));
    
    // 2. List Pages
    appData.pages.forEach(p => {
      const pageEl = document.getElementById(`jahez-page-${p.id}`);
      if (pageEl) pagesToExport.push(pageEl);
    });

    // Make all pages visible temporarily so html2canvas can capture them properly
    // (If they have display:none from being in a hidden tab, html2canvas will render empty)
    const allViews = document.querySelectorAll('.page-view');
    const previousDisplayStates = [];
    allViews.forEach(v => {
      previousDisplayStates.push({ el: v, class: v.className });
      v.className = 'page-view active'; // Force all to be active
      v.style.display = 'block'; // Force layout
    });

    for (let i = 0; i < pagesToExport.length; i++) {
      const el = pagesToExport[i];
      
      // Update progress UI
      const percent = Math.round((i / pagesToExport.length) * 100);
      progressBar.style.width = `${percent}%`;
      progressText.innerText = `Generating Page ${i + 1} of ${pagesToExport.length}...`;
      
      // Wait a tick for UI update
      await new Promise(r => setTimeout(r, 50));

      const canvas = await html2canvas(el, {
        scale: EXPORT_SCALE,
        useCORS: true,
        backgroundColor: '#fdf6ec'
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      
      // Calculate scaled dimensions to fit A4 while maintaining aspect ratio
      const imgProps = pdf.getImageProperties(imgData);
      let pdfWidth = a4Width;
      let pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      let xOffset = 0;
      let yOffset = 0;

      // If the content is taller than A4 height, scale down to fit height instead
      if (pdfHeight > a4Height) {
        pdfHeight = a4Height;
        pdfWidth = (imgProps.width * pdfHeight) / imgProps.height;
        xOffset = (a4Width - pdfWidth) / 2; // Center horizontally
      }

      if (i > 0) pdf.addPage();
      
      pdf.addImage(imgData, 'JPEG', xOffset, yOffset, pdfWidth, pdfHeight);
    }

    // Restore original tab view states
    allViews.forEach((v, idx) => {
      v.className = previousDisplayStates[idx].class;
      v.style.display = '';
    });

    progressBar.style.width = '100%';
    progressText.innerText = 'Done!';
    
    setTimeout(() => {
      pdf.save('Jahez_List.pdf');
      overlay.classList.remove('show');
    }, 500);

  } catch (error) {
    console.error("PDF Export failed:", error);
    alert('Failed to generate PDF.');
    overlay.classList.remove('show');
    
    // Try to restore views just in case
    document.querySelectorAll('.page-view').forEach(v => {
      v.style.display = '';
    });
    switchTab(currentPageId);
  }
});

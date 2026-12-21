import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export async function exportSlidesToPdf(
  slides: HTMLElement[],
  onProgress: (msg: string) => void
): Promise<void> {
  const printStage = document.getElementById('pdf-print-stage');
  if (!printStage) throw new Error('Không tìm thấy vùng in PDF.');

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const bgColor = isDark ? '#0B0D11' : '#F7F6F2';

  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'px',
    format: [1280, 720],
    hotfixes: ['px_scaling'],
  });

  printStage.style.backgroundColor = bgColor;
  printStage.style.backgroundImage = isDark
    ? 'linear-gradient(to right, rgba(243,244,246,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(243,244,246,0.05) 1px, transparent 1px)'
    : 'linear-gradient(to right, rgba(17,19,24,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,19,24,0.06) 1px, transparent 1px)';
  printStage.style.backgroundSize = '32px 32px';

  for (let i = 0; i < slides.length; i++) {
    onProgress(`Đang xuất PDF slide ${i + 1} / ${slides.length}...`);

    printStage.innerHTML = '';
    const wrapper = document.createElement('div');
    wrapper.className = 'deck-stage';
    wrapper.style.width = '1920px';
    wrapper.style.height = '1080px';
    wrapper.style.transform = 'scale(0.6666667)';
    wrapper.style.transformOrigin = 'top left';

    const clone = slides[i].cloneNode(true) as HTMLElement;
    clone.classList.add('is-active');
    clone.style.opacity = '1';
    clone.style.visibility = 'visible';
    clone.style.position = 'relative';

    // Reset any animated opacity/transform states to crisp final visibility
    clone.querySelectorAll<HTMLElement>('[data-anim]').forEach((node) => {
      node.style.opacity = '1';
      node.style.transform = 'none';
    });

    // Ensure Gantt bars are at full width
    clone.querySelectorAll<HTMLElement>('.gantt-bar').forEach((bar) => {
      const w = bar.dataset.width;
      if (w) bar.style.width = `${w}%`;
    });

    // Ensure SVG drawn paths are fully visible
    clone.querySelectorAll<SVGGeometryElement>('.svg-draw').forEach((p) => {
      p.style.strokeDashoffset = '0';
    });

    // Ensure counters show final value
    clone.querySelectorAll<HTMLElement>('[data-counter]').forEach((c) => {
      const target = Number(c.dataset.counter ?? '0');
      const dec = Number(c.dataset.decimals ?? '0');
      c.textContent = target.toFixed(dec);
    });

    wrapper.appendChild(clone);
    printStage.appendChild(wrapper);

    await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 80)));

    const canvas = await html2canvas(printStage, {
      width: 1280,
      height: 720,
      scale: 1.5,
      backgroundColor: bgColor,
      useCORS: true,
      logging: false,
    });

    const imgData = canvas.toDataURL('image/png', 0.95);
    if (i > 0) pdf.addPage([1280, 720], 'landscape');
    pdf.addImage(imgData, 'PNG', 0, 0, 1280, 720, undefined, 'FAST');
  }

  printStage.innerHTML = '';
  onProgress('Đang đóng gói Nexus_Engine_Thuyet_Minh_NCKH.pdf...');
  pdf.save('Nexus_Engine_Thuyet_Minh_NCKH.pdf');
}

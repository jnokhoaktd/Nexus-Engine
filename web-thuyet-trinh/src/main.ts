import 'katex/dist/katex.min.css';
import './styles/tokens.css';
import './styles/slides.css';

import { SLIDES_META } from './data/slidesMeta';
import { NexusScene3D } from './engine/scene3d';
import { SlideController, createSlide01 } from './slides/slide01';
import { createSlide02 } from './slides/slide02';
import { createSlide03 } from './slides/slide03';
import { createSlide04 } from './slides/slide04';
import { createSlide05 } from './slides/slide05';
import { createSlide06 } from './slides/slide06';
import { createSlide07 } from './slides/slide07';
import { createSlide08 } from './slides/slide08';
import { exportSlidesToPdf } from './export/pdfExport';
import { exportSlidesToPptx } from './export/pptxExport';

class PresentationApp {
  private stage = document.getElementById('stage')!;
  private controlBar = document.getElementById('control-bar')!;
  private dotsContainer = document.getElementById('progress-dots')!;
  private counterEl = document.getElementById('slide-counter')!;
  private overviewModal = document.getElementById('overview-modal')!;
  private overviewGrid = document.getElementById('overview-grid')!;
  private notesDrawer = document.getElementById('notes-drawer')!;
  private notesTitle = document.getElementById('notes-slide-title')!;
  private notesBody = document.getElementById('notes-body')!;
  private toastEl = document.getElementById('export-toast')!;
  private toastText = document.getElementById('export-toast-text')!;
  private themeLabel = document.getElementById('theme-label')!;

  private scene3d: NexusScene3D;
  private slides: SlideController[] = [];
  private currentIndex = 0;
  private hideTimer: number | null = null;
  private currentTheme: 'light' | 'dark' = 'light';

  constructor() {
    const canvas = document.getElementById('scene-3d') as HTMLCanvasElement;
    this.scene3d = new NexusScene3D(canvas);

    this.slides = [
      createSlide01(() => this.goTo(1)),
      createSlide02(),
      createSlide03(),
      createSlide04(),
      createSlide05(),
      createSlide06(),
      createSlide07(),
      createSlide08(),
    ];

    this.slides.forEach((s) => this.stage.appendChild(s.element));

    this.buildControls();
    this.buildOverviewGrid();
    this.scaleStage();
    window.addEventListener('resize', () => this.scaleStage());

    this.bindKeyboardAndPointer();
    this.goTo(0);
    this.resetAutoHide();
  }

  private scaleStage(): void {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const scale = Math.min(vw / 1920, vh / 1080);
    this.stage.style.transform = `scale(${scale})`;
  }

  private buildControls(): void {
    this.dotsContainer.innerHTML = '';
    this.slides.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.className = 'progress-dot';
      dot.title = `Slide 0${idx + 1}`;
      dot.addEventListener('click', () => this.goTo(idx));
      this.dotsContainer.appendChild(dot);
    });

    document.getElementById('btn-prev')?.addEventListener('click', () => this.prev());
    document.getElementById('btn-next')?.addEventListener('click', () => this.next());
    document.getElementById('btn-grid')?.addEventListener('click', () => this.toggleGrid());
    document.getElementById('btn-close-grid')?.addEventListener('click', () => this.toggleGrid(false));
    document.getElementById('btn-notes')?.addEventListener('click', () => this.toggleNotes());
    document.getElementById('btn-close-notes')?.addEventListener('click', () => this.toggleNotes(false));
    document.getElementById('btn-fullscreen')?.addEventListener('click', () => this.toggleFullscreen());
    document.getElementById('btn-theme')?.addEventListener('click', () => this.toggleTheme());

    document.getElementById('btn-export-pdf')?.addEventListener('click', () => this.handlePdfExport());
    document.getElementById('btn-export-pptx')?.addEventListener('click', () => this.handlePptxExport());
  }

  private buildOverviewGrid(): void {
    this.overviewGrid.innerHTML = '';
    SLIDES_META.forEach((meta) => {
      const tile = document.createElement('button');
      tile.className = 'overview-tile';
      tile.dataset.idx = String(meta.index);
      tile.innerHTML = `
        <span class="overview-tile-num">SLIDE ${meta.code}</span>
        <span class="overview-tile-title">${meta.title}</span>
        <span class="overview-tile-desc">${meta.shortDesc}</span>
      `;
      tile.addEventListener('click', () => {
        this.goTo(meta.index);
        this.toggleGrid(false);
      });
      this.overviewGrid.appendChild(tile);
    });
  }

  public goTo(index: number): void {
    const clamped = Math.max(0, Math.min(this.slides.length - 1, index));
    const prevSlide = this.slides[this.currentIndex];
    if (prevSlide && this.currentIndex !== clamped) {
      prevSlide.leave?.();
      prevSlide.element.classList.remove('is-active');
    }

    this.currentIndex = clamped;
    const nextSlide = this.slides[this.currentIndex];
    nextSlide.element.classList.add('is-active');
    nextSlide.enter();

    this.scene3d.transitionToSlide(this.currentIndex);
    this.updateChrome();
  }

  public next(): void {
    if (this.currentIndex < this.slides.length - 1) {
      this.goTo(this.currentIndex + 1);
    }
  }

  public prev(): void {
    if (this.currentIndex > 0) {
      this.goTo(this.currentIndex - 1);
    }
  }

  private updateChrome(): void {
    const code = String(this.currentIndex + 1).padStart(2, '0');
    const total = String(this.slides.length).padStart(2, '0');
    this.counterEl.textContent = `${code} / ${total}`;

    this.dotsContainer.querySelectorAll('.progress-dot').forEach((d, idx) => {
      d.classList.toggle('is-active', idx === this.currentIndex);
    });

    this.overviewGrid.querySelectorAll('.overview-tile').forEach((t, idx) => {
      t.classList.toggle('is-current', idx === this.currentIndex);
    });

    const meta = SLIDES_META[this.currentIndex];
    this.notesTitle.textContent = `Slide ${meta.code}: ${meta.title}`;
    this.notesBody.innerHTML = meta.notes.map((n) => `<p>• ${n}</p>`).join('');
  }

  private toggleGrid(force?: boolean): void {
    const show = force ?? this.overviewModal.hidden;
    this.overviewModal.hidden = !show;
  }

  private toggleNotes(force?: boolean): void {
    const show = force ?? this.notesDrawer.hidden;
    this.notesDrawer.hidden = !show;
  }

  private toggleFullscreen(): void {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  private toggleTheme(): void {
    this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', this.currentTheme);
    this.themeLabel.textContent = this.currentTheme === 'light' ? '◐ Tối' : '☀ Sáng';
    this.scene3d.setTheme(this.currentTheme);
  }

  private resetAutoHide(): void {
    this.controlBar.classList.remove('is-hidden');
    if (this.hideTimer !== null) window.clearTimeout(this.hideTimer);
    this.hideTimer = window.setTimeout(() => {
      const hovered = this.controlBar.matches(':hover');
      if (!hovered) {
        this.controlBar.classList.add('is-hidden');
      }
    }, 3200);
  }

  private bindKeyboardAndPointer(): void {
    window.addEventListener('mousemove', () => this.resetAutoHide());
    this.controlBar.addEventListener('mouseenter', () => {
      if (this.hideTimer !== null) window.clearTimeout(this.hideTimer);
      this.controlBar.classList.remove('is-hidden');
    });
    this.controlBar.addEventListener('mouseleave', () => this.resetAutoHide());

    window.addEventListener('keydown', (e) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      this.resetAutoHide();

      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        this.next();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.prev();
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        this.toggleFullscreen();
      } else if (e.key.toLowerCase() === 'g') {
        e.preventDefault();
        this.toggleGrid();
      } else if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        this.toggleNotes();
      } else if (e.key === 'Escape') {
        this.toggleGrid(false);
        this.toggleNotes(false);
      }
    });
  }

  private showToast(msg: string): void {
    this.toastText.textContent = msg;
    this.toastEl.hidden = false;
  }

  private hideToast(): void {
    this.toastEl.hidden = true;
  }

  private async handlePdfExport(): Promise<void> {
    try {
      this.showToast('Đang chuẩn bị xuất PDF 1280x720...');
      await exportSlidesToPdf(
        this.slides.map((s) => s.element),
        (msg) => this.showToast(msg)
      );
      this.showToast('Đã xuất xong Nexus_Engine_Thuyet_Minh_NCKH.pdf');
      setTimeout(() => this.hideToast(), 2500);
    } catch (err) {
      console.error(err);
      this.showToast('Lỗi khi xuất PDF. Kiểm tra console để biết chi tiết.');
      setTimeout(() => this.hideToast(), 3500);
    }
  }

  private async handlePptxExport(): Promise<void> {
    try {
      this.showToast('Đang khởi tạo file PPTX...');
      await exportSlidesToPptx((msg) => this.showToast(msg));
      this.showToast('Đã xuất xong Nexus_Engine_Thuyet_Minh_NCKH.pptx');
      setTimeout(() => this.hideToast(), 2500);
    } catch (err) {
      console.error(err);
      this.showToast('Lỗi khi xuất PPTX. Kiểm tra console để biết chi tiết.');
      setTimeout(() => this.hideToast(), 3500);
    }
  }
}

new PresentationApp();

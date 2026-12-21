import gsap from 'gsap';

export interface SlideController {
  element: HTMLElement;
  enter: () => void;
  leave?: () => void;
}

export function createSlide01(onStart: () => void): SlideController {
  const el = document.createElement('section');
  el.className = 'slide';
  el.dataset.slide = '0';

  el.innerHTML = `
    <div class="slide-body" style="padding-top: 12px;">
      <div class="cover-grid">
        <div class="cover-left">
          <div class="cover-inst-badge" data-anim="stagger">
            <span>ĐỀ TÀI NCKH SINH VIÊN • TRƯỜNG ĐẠI HỌC NGÂN HÀNG TP.HCM (HUB)</span>
          </div>

          <div class="slide-title-mask">
            <h1 class="cover-title" data-anim="title">
              NEXUS <span class="cover-title-accent">ENGINE</span>
            </h1>
          </div>

          <p class="cover-subtitle" data-anim="stagger">
            Nền tảng phân tích định lượng dựa trên điện toán đám mây phục vụ dự báo rủi ro và hỗ trợ ra quyết định
          </p>

          <div class="cover-actions" data-anim="stagger">
            <button id="btn-start-deck" class="slide-btn slide-btn-primary">
              <span>Bắt đầu thuyết minh</span>
              <span>➔</span>
            </button>
            <div class="badge badge-cobalt">
              <span>8 Slides • Mô phỏng trực tiếp</span>
            </div>
          </div>

          <div style="display:flex; gap:16px; margin-top: 10px;" data-anim="stagger">
            <div class="badge badge-emerald">Python Quant Core</div>
            <div class="badge badge-cobalt">Hybrid Compute 4-bit</div>
            <div class="badge badge-vermilion">Holt-Winters &amp; RaR</div>
          </div>
        </div>

        <div class="cover-meta-card" data-anim="stagger">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom: 2px solid var(--border-crisp); padding-bottom: 12px;">
            <span class="mono-tag">HỒ SƠ NHÓM NGHIÊN CỨU</span>
            <span class="badge badge-cobalt">HUB • 2026–2027</span>
          </div>

          <div class="team-row">
            <span class="team-role">CHỦ NHIỆM ĐỀ TÀI</span>
            <span class="team-name">Trần Đăng Khoa</span>
            <span class="team-detail">Lớp DH42KH01 — MSSV: 031342260024</span>
          </div>

          <div class="team-row">
            <span class="team-role">THÀNH VIÊN THỰC HIỆN</span>
            <span class="team-name">Trần Kim Mỹ Duyên</span>
            <span class="team-detail">Lớp DH42TM01 — MSSV: 031542260009</span>
          </div>

          <div class="team-row">
            <span class="team-role">GIẢNG VIÊN HƯỚNG DẪN</span>
            <span class="team-name">Đinh Nguyễn Duy Hải</span>
            <span class="team-detail">Khoa Khoa học dữ liệu trong kinh doanh — HUB</span>
          </div>
        </div>
      </div>
    </div>

    <div class="slide-footer">
      <span>NEXUS ENGINE • ARCHITECTURAL QUANTITATIVE PRESENTATION</span>
      <span>Phím tắt: ← / → chuyển slide • G lưới tổng quan • N ghi chú</span>
    </div>
  `;

  const startBtn = el.querySelector<HTMLButtonElement>('#btn-start-deck');
  startBtn?.addEventListener('click', onStart);

  return {
    element: el,
    enter: () => {
      const title = el.querySelector('[data-anim="title"]');
      const items = el.querySelectorAll('[data-anim="stagger"]');
      gsap.fromTo(title, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.75, ease: 'power3.out' });
      gsap.fromTo(
        items,
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.08, delay: 0.1, ease: 'power2.out' }
      );
    },
  };
}

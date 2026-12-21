import katex from 'katex';
import gsap from 'gsap';

export function tex(formula: string, displayMode = false): string {
  return katex.renderToString(formula, {
    throwOnError: false,
    displayMode,
    strict: false,
  });
}

export function animateCounters(container: HTMLElement): void {
  const els = container.querySelectorAll<HTMLElement>('[data-counter]');
  els.forEach((el) => {
    const target = Number(el.dataset.counter ?? '0');
    const decimals = Number(el.dataset.decimals ?? '0');
    const prefix = el.dataset.prefix ?? '';
    const suffix = el.dataset.suffix ?? '';
    const obj = { val: 0 };

    gsap.to(obj, {
      val: target,
      duration: 1.15,
      ease: 'power2.out',
      onUpdate: () => {
        el.textContent = `${prefix}${obj.val.toFixed(decimals)}${suffix}`;
      },
    });
  });
}

export function animateStrokeDraw(svgRoot: Element | null, selector = '.svg-draw'): void {
  if (!svgRoot) return;
  const paths = svgRoot.querySelectorAll<SVGGeometryElement>(selector);
  paths.forEach((path, idx) => {
    const len = typeof path.getTotalLength === 'function' ? path.getTotalLength() : 320;
    path.style.strokeDasharray = `${len}`;
    path.style.strokeDashoffset = `${len}`;
    gsap.to(path, {
      strokeDashoffset: 0,
      duration: 1.05,
      delay: 0.15 + idx * 0.12,
      ease: 'power2.out',
    });
  });
}

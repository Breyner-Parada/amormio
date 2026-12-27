import { gsap } from 'gsap';

const HEART =
	'<svg viewBox="0 0 24 24" width="100%" height="100%"><path fill="currentColor" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';

export const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Corazones que suben flotando dentro de un contenedor */
export function floatingHearts(container: HTMLElement, count: number) {
	if (reduced) return;
	for (let i = 0; i < count; i++) {
		const el = document.createElement('div');
		const size = gsap.utils.random(14, 38);
		el.innerHTML = HEART;
		el.className = 'absolute text-rose-soft';
		Object.assign(el.style, {
			width: `${size}px`,
			height: `${size}px`,
			left: `${gsap.utils.random(0, 100)}%`,
			top: '105%',
			opacity: '0',
		});
		container.appendChild(el);
		gsap.to(el, {
			y: () => -(container.clientHeight + 150),
			x: `+=${gsap.utils.random(-60, 60)}`,
			rotation: gsap.utils.random(-40, 40),
			opacity: gsap.utils.random(0.35, 0.75),
			duration: gsap.utils.random(7, 14),
			delay: gsap.utils.random(0, 10),
			repeat: -1,
			ease: 'none',
		});
	}
}

/** Resplandores del fondo con parallax */
export function glowParallax() {
	if (!reduced) {
		// Resplandores que se desplazan a distinta velocidad con el scroll
		const scrub = { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 1.2 };
		gsap.to('.glow-a', { y: -420, x: 80, ease: 'none', scrollTrigger: scrub });
		gsap.to('.glow-b', { y: 380, x: -80, ease: 'none', scrollTrigger: scrub });
		gsap.to('.glow-c', { y: -300, x: 120, ease: 'none', scrollTrigger: scrub });
	}
}

const HEART_COLORS = ['#e5486f', '#f6a5b9', '#ff7a9c', '#b3204a'];

export function spawnHeart(x: number, y: number, dx: number, dy: number, size: number, duration: number) {
	const el = document.createElement('div');
	el.innerHTML = HEART;
	Object.assign(el.style, {
		position: 'fixed',
		left: `${x}px`,
		top: `${y}px`,
		width: `${size}px`,
		height: `${size}px`,
		pointerEvents: 'none',
		zIndex: '45',
		color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
	});
	document.body.appendChild(el);
	gsap.fromTo(
		el,
		{ xPercent: -50, yPercent: -50, scale: 0.3, opacity: 0.9 },
		{ x: dx, y: dy, rotation: gsap.utils.random(-45, 45), scale: 1, opacity: 0, duration, ease: 'power2.out', onComplete: () => el.remove() }
	);
}

/** Corazones al mover el mouse y al tocar. Se llama una sola vez: vive en window, no en la página. */
export function cursorHearts() {
	const photoOpen = () => document.documentElement.classList.contains('lb-open');
	if (!reduced) {
		// Estela de corazones al mover el mouse (solo con mouse, no en pantallas táctiles)
		let lastX = 0;
		let lastY = 0;
		window.addEventListener('pointermove', (e) => {
			if (e.pointerType !== 'mouse' || photoOpen()) return;
			if (Math.hypot(e.clientX - lastX, e.clientY - lastY) < 38) return;
			lastX = e.clientX;
			lastY = e.clientY;
			spawnHeart(e.clientX, e.clientY, gsap.utils.random(-25, 25), gsap.utils.random(-70, -35), gsap.utils.random(10, 18), 1.2);
		});

		// Explosión de corazones al tocar / hacer clic en cualquier parte
		window.addEventListener('pointerdown', (e) => {
			if (photoOpen()) return;
			for (let i = 0; i < 7; i++) {
				const angle = (Math.PI * 2 * i) / 7 + gsap.utils.random(-0.3, 0.3);
				const r = gsap.utils.random(45, 95);
				spawnHeart(e.clientX, e.clientY, Math.cos(angle) * r, Math.sin(angle) * r, gsap.utils.random(11, 20), 0.9);
			}
		});
	}
}

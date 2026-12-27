import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { floatingHearts, glowParallax, reduced } from './effects';
import { showMusicButton, startMusic } from './music';
import { onPage } from './page';

// El sobre se abre una vez por visita: al volver desde otra página ya no aparece
let opened = false;
document.addEventListener('astro:before-swap', (e) => {
	if (!opened) return;
	e.newDocument.getElementById('intro')?.remove();
	e.newDocument.documentElement.classList.remove('locked');
});

onPage('#hero', (signal) => {
	if (document.getElementById('intro')) setupEnvelope();
	else startContent();
	glowParallax();

	function setupEnvelope() {
		// ---------- Estado inicial ----------
		const intro = document.getElementById('intro')!;
		const envelope = document.getElementById('envelope')!;
		const flap = document.getElementById('env-flap')!;
		const letter = document.getElementById('env-letter')!;
		const seal = envelope.querySelector('.env-seal')!;
		const hint = document.getElementById('intro-hint')!;

		floatingHearts(document.getElementById('intro-hearts')!, 14);

		gsap.set('[data-hero]', { opacity: 0, y: 40 });
		gsap.from(envelope, { y: 60, scale: 0.85, opacity: 0, duration: 1.2, ease: 'back.out(1.6)' });
		gsap.from(hint, { opacity: 0, y: 20, duration: 1, delay: 0.6 });

		// Latido del sello + balanceo suave del sobre
		const idle = gsap.timeline({ repeat: -1 });
		idle
			.to(seal, { scale: 1.18, duration: 0.35, ease: 'power2.out' })
			.to(seal, { scale: 1, duration: 0.5, ease: 'power2.in' })
			.to({}, { duration: 0.6 });
		const sway = gsap.to(envelope, { rotation: 1.5, yoyo: true, repeat: -1, duration: 2.2, ease: 'sine.inOut' });
		const hintPulse = gsap.to(hint, { opacity: 0.45, yoyo: true, repeat: -1, duration: 1.1, ease: 'sine.inOut', delay: 1.6 });

		// ---------- Abrir el sobre ----------
		envelope.addEventListener('click', () => {
			if (opened) return;
			opened = true;
			idle.kill();
			sway.kill();
			hintPulse.kill();
			startMusic(); // debe llamarse dentro del clic para que el navegador permita el audio

			const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' } });
			tl.to(envelope, { rotation: 0, duration: 0.3 })
				.to(seal, { scale: 1.5, duration: 0.25, ease: 'power2.out' })
				.to(seal, { scale: 0, opacity: 0, rotation: 25, duration: 0.35, ease: 'back.in(2)' })
				.to(hint, { opacity: 0, y: 20, duration: 0.4 }, '<')
				.to(flap, { rotateX: 180, duration: 0.8 }, '-=0.1')
				.set(flap, { zIndex: 1 }, '<0.35')
				.to(letter, { y: () => -envelope.clientHeight * 0.5, duration: 0.9, ease: 'power2.out' })
				.set(letter, { zIndex: 6 })
				.to(letter, { scale: 1.45, duration: 0.7 }, '+=0.1')
				.to(envelope, { opacity: 0, scale: 1.4, duration: 0.7 }, '<0.2')
				.to(intro, { opacity: 0, duration: 0.7 }, '<0.1')
				.add(() => {
					intro.remove();
					document.documentElement.classList.remove('locked');
					ScrollTrigger.refresh();
					startContent();
				});
		});
	}

	// ---------- Contenido ----------
	function startContent() {
		showMusicButton();

		floatingHearts(document.getElementById('ambient-hearts')!, 22);

		gsap.to('[data-hero]', { opacity: 1, y: 0, duration: 1.2, stagger: 0.25, ease: 'power3.out' });
		gsap.to('#scroll-cue', { scaleY: 0.4, transformOrigin: 'top', yoyo: true, repeat: -1, duration: 1, ease: 'sine.inOut' });
		gsap.to('#final-heart', { scale: 1.12, duration: 0.5, yoyo: true, repeat: -1, ease: 'power1.inOut' });
	}

	// Revelar elementos al hacer scroll
	gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
		gsap.from(el, { scrollTrigger: { trigger: el, start: 'top 88%' }, y: 40, opacity: 0, duration: 1, ease: 'power3.out' });
	});

	gsap.utils.toArray<HTMLElement>('[data-reveal-side]').forEach((el) => {
		const dir = el.dataset.revealSide === 'left' ? -60 : 60;
		gsap.from(el, { scrollTrigger: { trigger: el, start: 'top 85%' }, x: dir, opacity: 0, duration: 1, ease: 'power3.out' });
	});

	gsap.utils.toArray<HTMLElement>('[data-photo]').forEach((el, i) => {
		gsap.fromTo(
			el,
			{ y: 80, scale: 0.8, opacity: 0, rotation: gsap.utils.random(-12, 12) },
			{
				scrollTrigger: { trigger: el, start: 'top 90%' },
				y: 0,
				scale: 1,
				opacity: 1,
				rotation: Number(el.dataset.tilt),
				duration: 1,
				delay: (i % 3) * 0.12,
				ease: 'back.out(1.4)',
			}
		);
	});

	gsap.from('[data-reason]', {
		scrollTrigger: { trigger: '#razones', start: 'top 70%' },
		y: 50,
		opacity: 0,
		scale: 0.9,
		duration: 0.8,
		stagger: 0.12,
		ease: 'power3.out',
	});

	// ---------- Carta: se escribe sola ----------
	const typeGroups = gsap.utils.toArray<HTMLElement>('[data-type]').map((el) => {
		const text = el.textContent!.trim();
		const chars: HTMLElement[] = [];
		el.setAttribute('aria-label', text);
		el.textContent = '';
		text.split(/\s+/).forEach((word, wi, words) => {
			// Cada palabra va en un bloque para que el salto de línea no corte palabras a la mitad
			const w = document.createElement('span');
			w.className = 'type-word';
			w.setAttribute('aria-hidden', 'true');
			for (const ch of Array.from(word)) {
				const c = document.createElement('span');
				c.className = 'type-char';
				c.textContent = ch;
				w.appendChild(c);
				chars.push(c);
			}
			el.appendChild(w);
			if (wi < words.length - 1) el.appendChild(document.createTextNode(' '));
		});
		return chars;
	});

	if (reduced) {
		gsap.set(typeGroups.flat(), { opacity: 1 });
	} else {
		const typing = gsap.timeline({ paused: true });
		typeGroups.forEach((chars) => typing.to(chars, { opacity: 1, duration: 0.05, stagger: 0.022, ease: 'none' }, '+=0.5'));
		ScrollTrigger.create({ trigger: '#letter-paper', start: 'top 65%', once: true, onEnter: () => typing.play() });
	}

	// ---------- Galería ampliada ----------
	const lb = document.getElementById('lightbox')!;
	const lbFigure = document.getElementById('lb-figure')!;
	const lbImg = document.getElementById('lb-img') as HTMLImageElement;
	const lbCaption = document.getElementById('lb-caption')!;
	const lbCount = document.getElementById('lb-count')!;
	const thumbs = Array.from(document.querySelectorAll<HTMLElement>('[data-photo][data-src]'));
	let current = -1;
	let lastFocus: HTMLElement | null = null;

	async function showPhoto(index: number, dir: number) {
		current = (index + thumbs.length) % thumbs.length;
		const t = thumbs[current];
		lbImg.src = t.dataset.src!;
		lbImg.alt = t.dataset.caption ?? '';
		lbCaption.textContent = t.dataset.caption ?? '';
		lbCount.textContent = `${current + 1} / ${thumbs.length}`;
		await lbImg.decode().catch(() => {});
		for (const n of [current - 1, current + 1]) new Image().src = thumbs[(n + thumbs.length) % thumbs.length].dataset.src!;
		gsap.fromTo(
			lbFigure,
			{ x: dir * 90, scale: dir ? 1 : 0.85, opacity: 0, rotation: dir * 4 },
			{ x: 0, scale: 1, opacity: 1, rotation: Number(t.dataset.tilt) / 2, duration: 0.5, ease: 'power3.out' }
		);
	}

	function openPhoto(index: number) {
		lastFocus = document.activeElement as HTMLElement;
		lb.classList.replace('hidden', 'flex');
		document.documentElement.classList.add('lb-open');
		gsap.fromTo(lb, { opacity: 0 }, { opacity: 1, duration: 0.3 });
		showPhoto(index, 0);
		document.getElementById('lb-close')!.focus();
	}

	function closePhoto() {
		if (current < 0) return;
		current = -1;
		gsap.to(lb, {
			opacity: 0,
			duration: 0.25,
			onComplete: () => {
				lb.classList.replace('flex', 'hidden');
				document.documentElement.classList.remove('lb-open');
				lastFocus?.focus({ preventScroll: true });
			},
		});
	}

	thumbs.forEach((t, i) => {
		t.addEventListener('click', () => openPhoto(i));
		t.addEventListener('keydown', (e) => {
			if (e.key === 'Enter' || e.key === ' ') {
				e.preventDefault();
				openPhoto(i);
			}
		});
	});
	document.getElementById('lb-close')!.addEventListener('click', closePhoto);
	document.getElementById('lb-prev')!.addEventListener('click', () => showPhoto(current - 1, -1));
	document.getElementById('lb-next')!.addEventListener('click', () => showPhoto(current + 1, 1));
	lb.addEventListener('click', (e) => {
		if (e.target === lb) closePhoto();
	});
	document.addEventListener('keydown', (e) => {
		if (current < 0) return;
		if (e.key === 'Escape') closePhoto();
		if (e.key === 'ArrowLeft') showPhoto(current - 1, -1);
		if (e.key === 'ArrowRight') showPhoto(current + 1, 1);
	}, { signal });
	// Deslizar con el dedo para cambiar de foto
	let swipeX = 0;
	lb.addEventListener('pointerdown', (e) => (swipeX = e.clientX));
	lb.addEventListener('pointerup', (e) => {
		const dx = e.clientX - swipeX;
		if (current >= 0 && Math.abs(dx) > 60 && (e.target as HTMLElement).closest('#lb-figure')) {
			showPhoto(current + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
		}
	});

	// ---------- Contador ----------
	const counter = document.getElementById('contador')!;
	const start = new Date(counter.dataset.start!).getTime();
	const units = {
		days: counter.querySelector('[data-unit=days]')!,
		hours: counter.querySelector('[data-unit=hours]')!,
		minutes: counter.querySelector('[data-unit=minutes]')!,
		seconds: counter.querySelector('[data-unit=seconds]')!,
	};
	function tick() {
		const s = Math.floor(Math.max(0, Date.now() - start) / 1000);
		units.days.textContent = String(Math.floor(s / 86400));
		units.hours.textContent = String(Math.floor((s % 86400) / 3600));
		units.minutes.textContent = String(Math.floor((s % 3600) / 60));
		units.seconds.textContent = String(s % 60);
	}
	tick();
	const timer = setInterval(tick, 1000);
	signal.addEventListener('abort', () => clearInterval(timer));
});

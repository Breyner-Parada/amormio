import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { floatingHearts, glowParallax, reduced, spawnHeart } from './effects';
import { showMusicButton } from './music';
import { onPage } from './page';

onPage('#ruleta', () => {
	showMusicButton();
	floatingHearts(document.getElementById('ambient-hearts')!, 22);
	glowParallax();

	const wheel = document.getElementById('wheel')!;
	const spinBtn = document.getElementById('wheel-spin') as HTMLButtonElement;
	const ticket = document.getElementById('wheel-ticket')!;
	const saveBtn = document.getElementById('ticket-save') as HTMLButtonElement;
	const plans = Array.from(wheel.querySelectorAll<SVGGElement>('[data-plan]')).map((el) => ({
		emoji: el.dataset.emoji!,
		title: el.dataset.title!,
		text: el.dataset.text!,
	}));
	const slice = 360 / plans.length;
	let wheelRotation = 0;
	let winner = -1;

	function celebrate() {
		if (reduced) return;
		const box = wheel.getBoundingClientRect();
		for (let i = 0; i < 28; i++) {
			const angle = (Math.PI * 2 * i) / 28;
			const r = gsap.utils.random(120, 280);
			spawnHeart(box.left + box.width / 2, box.top + box.height / 2, Math.cos(angle) * r, Math.sin(angle) * r, gsap.utils.random(16, 32), 1.6);
		}
	}

	function showTicket() {
		const plan = plans[winner];
		document.getElementById('ticket-title')!.textContent = `${plan.title} ${plan.emoji}`;
		document.getElementById('ticket-text')!.textContent = plan.text;
		saveBtn.disabled = false;
		saveBtn.textContent = 'Guardar vale';
		ticket.classList.remove('hidden');
		ScrollTrigger.refresh(); // la página creció: recalcular el parallax
		if (reduced) gsap.set(ticket, { opacity: 1 });
		else gsap.fromTo(ticket, { y: 40, scale: 0.85, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.8, ease: 'back.out(1.6)' });
		ticket.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' });
	}

	spinBtn.addEventListener('click', () => {
		if (spinBtn.disabled) return;
		spinBtn.disabled = true;
		saveBtn.disabled = true;
		gsap.set(ticket, { opacity: 0.3 }); // el vale anterior se atenúa mientras gira
		// No repetir el mismo plan dos veces seguidas
		let next = Math.floor(Math.random() * plans.length);
		if (next === winner) next = (next + 1) % plans.length;
		winner = next;

		// La flecha está arriba: el centro del plan ganador debe terminar en 0°
		const target = 360 - (winner + 0.5) * slice + gsap.utils.random(-0.35, 0.35) * slice;
		const base = wheelRotation - (wheelRotation % 360);
		wheelRotation = base + 360 * 6 + target;
		gsap.to(wheel, {
			rotation: wheelRotation,
			duration: reduced ? 0 : 5,
			ease: 'power4.out',
			onComplete: () => {
				spinBtn.disabled = false;
				celebrate();
				showTicket();
			},
		});
	});

	// Los vales se guardan en este navegador
	const TICKETS_KEY = 'vales-citas';
	type Ticket = { title: string; emoji: string; date: string };
	let tickets: Ticket[] = [];
	try {
		const stored = JSON.parse(localStorage.getItem(TICKETS_KEY) ?? '[]');
		if (Array.isArray(stored)) tickets = stored;
	} catch {
		// Sin almacenamiento disponible: la ruleta funciona igual
	}

	function renderTickets() {
		document.getElementById('saved-tickets')!.classList.toggle('hidden', tickets.length === 0);
		document.getElementById('saved-list')!.replaceChildren(
			...tickets.map((t) => {
				const li = document.createElement('li');
				li.className = 'glass flex items-center justify-between gap-4 rounded-2xl px-5 py-3';
				const label = document.createElement('span');
				label.textContent = `${t.emoji} ${t.title} · ${t.date}`;
				const used = document.createElement('button');
				used.type = 'button';
				used.className = 'shrink-0 cursor-pointer py-2 text-sm font-semibold text-rose-deep underline';
				used.textContent = 'Ya lo usamos';
				used.setAttribute('aria-label', `Quitar el vale ${t.title}: ya lo usamos`);
				used.addEventListener('click', () => {
					tickets = tickets.filter((other) => other !== t);
					storeTickets();
				});
				li.append(label, used);
				return li;
			})
		);
		ScrollTrigger.refresh();
	}

	function storeTickets() {
		let ok = true;
		try {
			localStorage.setItem(TICKETS_KEY, JSON.stringify(tickets));
		} catch {
			ok = false;
		}
		renderTickets();
		return ok;
	}

	saveBtn.addEventListener('click', () => {
		const { title, emoji } = plans[winner];
		const date = new Date().toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });
		tickets = [{ title, emoji, date }, ...tickets];
		saveBtn.disabled = true;
		saveBtn.textContent = storeTickets() ? '¡Guardado! 💖' : 'No se pudo guardar en este navegador';
	});
	renderTickets();
});

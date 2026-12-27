import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Ejecuta `setup` cada vez que se muestra una página que contiene `selector`.
 * Al navegar, los scripts no se vuelven a cargar: por eso toda la lógica de una página va aquí dentro.
 * `signal` se aborta al salir; úsalo en listeners de window/document y para limpiar intervalos.
 */
export function onPage(selector: string, setup: (signal: AbortSignal) => void) {
	const ready = new WeakSet<Element>();
	const run = () => {
		const root = document.querySelector(selector);
		if (!root || ready.has(root)) return;
		ready.add(root);
		const controller = new AbortController();
		document.addEventListener(
			'astro:before-swap',
			() => {
				controller.abort();
				ScrollTrigger.getAll().forEach((t) => t.kill());
				gsap.killTweensOf('#page *');
			},
			{ once: true }
		);
		setup(controller.signal);
	};
	run();
	document.addEventListener('astro:after-swap', run);
}

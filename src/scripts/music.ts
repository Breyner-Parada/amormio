import { gsap } from 'gsap';

// El reproductor se conserva entre páginas (transition:persist), así que esto corre una sola vez
const audio = document.getElementById('bg-music') as HTMLAudioElement;
const musicBtn = document.getElementById('music-toggle')!;
const targetVolume = Number(audio.dataset.volume ?? 0.5);
let musicFailed = false;

// Sin archivo de música, el botón simplemente no aparece
function disableMusic() {
	musicFailed = true;
	musicBtn.remove();
}
audio.addEventListener('error', disableMusic);
if (audio.error) disableMusic(); // el error pudo ocurrir antes de que corriera este script

function syncMusicButton() {
	const playing = !audio.paused;
	musicBtn.setAttribute('aria-pressed', String(playing));
	musicBtn.setAttribute('aria-label', playing ? 'Pausar música' : 'Reproducir música');
	musicBtn.classList.toggle('is-paused', !playing);
}
audio.addEventListener('play', syncMusicButton);
audio.addEventListener('pause', syncMusicButton);

export function startMusic() {
	if (musicFailed) return;
	audio.volume = 0;
	audio
		.play()
		.then(() => gsap.to(audio, { volume: targetVolume, duration: 3, ease: 'power1.in' }))
		.catch((err) => {
			if (err?.name === 'NotSupportedError') disableMusic();
		});
}

musicBtn.addEventListener('click', () => {
	if (audio.paused) {
		audio
			.play()
			.then(() => gsap.to(audio, { volume: targetVolume, duration: 1 }))
			.catch(() => {});
	} else {
		audio.pause();
	}
});

/** Muestra el botón de música; seguro de llamar en cada página */
export function showMusicButton() {
	if (musicFailed || !musicBtn.classList.contains('hidden')) return;
	syncMusicButton();
	musicBtn.classList.replace('hidden', 'flex');
	gsap.to(musicBtn, { opacity: 1, duration: 1, delay: 1 });
}

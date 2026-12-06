// Calendrier proposé pour le projet, sans engagement des entreprises illustrées.
export const programming = [
    { date: '2027-01-09', category: 'Rencontres', title: 'Entre entreprises d’ici', description: 'Échangez entre entrepreneurs et développez votre réseau local.', image: 'marche.jpg', alt: 'Illustration du marché et de ses espaces de rencontre.' },
    { date: '2026-12-12', end: '2026-12-13', category: 'Artisanat', title: 'Le week-end des créateurs', description: 'Des objets faits main et les gens qui les créent.', image: 'entreprises/voyageur-photo.jpg', alt: 'Créations artisanales de l’Atelier Voyageur.' },
    { date: '2026-12-14', end: '2026-12-20', category: 'Temps des fêtes', title: 'Les cadeaux d’ici', description: 'Des créations et des coffrets locaux à offrir.', image: 'entreprises/josephine-photo.jpg', alt: 'Objets et idées cadeaux de la Boutique Joséphine.' },
    { date: '2026-12-13', category: 'Saveurs locales', title: 'Les découvertes gourmandes', description: 'Des dégustations et des produits locaux à découvrir.', image: 'entreprises/richesses-photo.jpg', alt: 'Pains de la boulangerie Les Vraies Richesses.' },
    { date: '2027-01-16', category: 'Seconde main', title: 'La chasse aux trouvailles', description: 'Objets vintage, décoration et seconde main à dénicher.', image: 'marche.jpg', alt: 'Illustration des comptoirs et objets du marché.' },
    { date: '2027-01-23', category: 'Ateliers', title: 'Créer, réparer, réinventer', description: 'Apprenez avec les artisans à donner une nouvelle vie aux objets.', image: 'entreprises/moonday-photo.jpg', alt: 'Atelier de création de bougies chez Moonday.' }
];

const localToday = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};
export const upcomingProgramming = (date = localToday()) => programming
    .filter(event => (event.end || event.date) >= date)
    .slice().sort((a, b) => a.date.localeCompare(b.date));

const dateText = date => new Intl.DateTimeFormat('fr-CA', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${date}T12:00:00`));
const eventDate = event => {
    const start = event.end && event.date.slice(0, 7) === event.end.slice(0, 7) ? Number(event.date.slice(8)) : dateText(event.date);
    return `<time datetime="${event.date}">${start}</time>${event.end ? ` au <time datetime="${event.end}">${dateText(event.end)}</time>` : ''}`;
};
const producerActivities = [
    { category: 'Ateliers', title: 'Partagez votre savoir-faire', description: 'Initiez les visiteurs à votre métier avec un atelier pratique.', image: 'entreprises/moonday-photo.jpg', alt: 'Atelier de création de bougies chez Moonday.' },
    { category: 'Dégustations', title: 'Faites goûter vos produits', description: 'Présentez vos saveurs et échangez directement avec les visiteurs.', image: 'entreprises/richesses-photo.jpg', alt: 'Pains de la boulangerie Les Vraies Richesses.' },
    { category: 'Lancements', title: 'Dévoilez vos nouveautés', description: 'Une nouvelle collection ou un premier produit? Faites-le découvrir au marché.', image: 'entreprises/josephine-photo.jpg', alt: 'Objets et idées cadeaux de la Boutique Joséphine.' },
    { category: 'Rencontres', title: 'Créez des liens', description: 'Racontez votre démarche aux visiteurs et imaginez des collaborations entre exposants.', image: 'marche.jpg', alt: 'Illustration des espaces de rencontre du marché.' }
];

export function programmingCarousel({ producer = false } = {}) {
    const events = producer ? producerActivities : upcomingProgramming();
    const title = producer ? 'Faites découvrir votre univers.' : 'Programmation découvertes';
    return `<section class="programming" aria-labelledby="events-title">
        <div class="home-events-heading"><div><h2 id="events-title">${title}</h2>${producer ? '<p class="producer-programming-intro">Un atelier, une dégustation ou un lancement? Proposez une activité pour mettre vos produits et votre savoir-faire de l’avant.</p>' : ''}</div>${events.length > 1 ? '<div class="event-navigation"><button type="button" class="event-arrow" id="events-prev" aria-label="Événements précédents" aria-controls="events-track">←</button><button type="button" class="event-arrow" id="events-next" aria-label="Événements suivants" aria-controls="events-track">→</button></div>' : ''}</div>
        ${events.length ? `<div class="events-track" id="events-track" role="group" aria-roledescription="carrousel" aria-labelledby="events-title" tabindex="0">${events.map(event => `<div class="event-slide illustrated-event" role="group" aria-label="${event.title}">
            <div class="event-visual"><img class="event-image" src="${import.meta.env.BASE_URL}${event.image}" alt="${event.alt}" width="600" height="360" loading="lazy" draggable="false">${event.date ? `<p class="event-date">${eventDate(event)}</p>` : ''}</div>
            <div class="event-copy"><div class="event-slide-top">${event.category}</div><h3>${event.title}</h3><p>${event.description}</p></div>
        </div>`).join('')}</div>` : '<p>Les prochaines activités seront annoncées ici.</p>'}
        ${producer ? '<div class="programming-action"><a class="btn" href="#/contact">Proposer une activité</a></div>' : ''}
    </section>`;
}

export function initProgramming() {
    const track = document.querySelector('#events-track');
    if (!track) return () => {};
    const slides = [...track.children];
    const previous = document.querySelector('#events-prev'), next = document.querySelector('#events-next');
    const events = new AbortController();
    const options = { signal: events.signal };
    const stride = () => slides.length > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : track.clientWidth;
    function update() {
        if (previous) previous.disabled = track.scrollLeft <= 2;
        if (next) next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
    }
    function move(direction) {
        const index = Math.round(track.scrollLeft / stride());
        track.scrollTo({ left: (index + direction) * stride(), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    }
    previous?.addEventListener('click', () => move(-1), options);
    next?.addEventListener('click', () => move(1), options);
    track.addEventListener('scroll', update, { ...options, passive: true });
    track.addEventListener('keydown', e => {
        track.classList.remove('is-pointer-active');
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); move(e.key === 'ArrowRight' ? 1 : -1); }
    }, options);
    let drag = null;
    track.addEventListener('blur', () => track.classList.remove('is-pointer-active'), options);
    track.addEventListener('pointerdown', e => {
        track.classList.add('is-pointer-active');
        if (e.pointerType !== 'mouse' || e.button !== 0) return;
        e.preventDefault();
        track.focus({ preventScroll: true });
        drag = { id: e.pointerId, x: e.clientX, scroll: track.scrollLeft };
        track.classList.add('is-dragging');
        track.setPointerCapture(e.pointerId);
    }, options);
    track.addEventListener('pointermove', e => {
        if (drag?.id === e.pointerId) track.scrollLeft = drag.scroll + drag.x - e.clientX;
    }, options);
    const stopDrag = e => {
        if (drag?.id !== e.pointerId) return;
        const left = Math.round(track.scrollLeft / stride()) * stride();
        drag = null;
        track.classList.remove('is-dragging');
        if (track.hasPointerCapture(e.pointerId)) track.releasePointerCapture(e.pointerId);
        track.scrollTo({ left, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    };
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) track.addEventListener(type, stopDrag, options);
    const observer = new ResizeObserver(update); observer.observe(track); update();
    return () => { events.abort(); observer.disconnect(); };
}

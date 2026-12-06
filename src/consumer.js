import { kiosques } from './data.js';
import { categories, commercantsPermanents, categoryFor, categoryIcon, publicImage, safeHttpUrl } from './entreprises.js';
import { dateField, initDatePicker } from './calendar.js';
import { programmingCarousel, initProgramming } from './programming.js';

const esc = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const asset = file => `${import.meta.env.BASE_URL}entreprises/${file}`;
const photoFor = business => business.permanent ? asset(business.photo) : publicImage(business.photo);
const logoFor = business => business.permanent && business.logo ? asset(business.logo) : publicImage(business.logo);

export function exposantsDuJour(reservations, date) {
    return reservations.filter(item => item.debut <= date && item.fin >= date && kiosques.some(k => k.id === item.kiosque && !k.permanent)).flatMap(item => {
        const text = (value, max) => typeof value === 'string' ? value.slice(0, max) : '';
        const partner = item.partage === true && text(item.partenaire?.nom, 120).trim() ? item.partenaire : null;
        const exhibitors = [{ nom: item.entreprise, profil: item.profil, suffix: '', sharedWith: partner?.nom }, ...(partner ? [{ ...partner, suffix: '-partner', sharedWith: item.entreprise }] : [])];
        return exhibitors.map(exhibitor => {
            const profile = exhibitor.profil && typeof exhibitor.profil === 'object' ? exhibitor.profil : {};
            return { id: `reservation-${item.id}${exhibitor.suffix}`, kiosque: item.kiosque, nom: text(exhibitor.nom, 120) || `Exposant ${item.kiosque}`, sharedWith: text(exhibitor.sharedWith, 120), categorie: categoryFor(profile.categorie || item.categorie)[0], description: text(profile.description, 280), produits: text(profile.produits, 180).split(',').map(value => value.trim()).filter(Boolean).slice(0, 8), site: safeHttpUrl(profile.site), instagram: safeHttpUrl(profile.instagram), facebook: safeHttpUrl(profile.facebook), logo: publicImage(profile.logo), photo: publicImage(profile.photo), photoAlt: `Produits de ${text(exhibitor.nom, 120)}`, permanent: false };
        });
    });
}

export function consumerPage() {
    return `<main id="main" class="wrap consumer-page">${programmingCarousel()}<div class="consumer-heading"><div><h1>Les trouvailles d’ici.</h1></div><div class="consumer-date">${dateField('visit-date', 'visite', 'Votre visite')}</div></div>
    <div class="consumer-toolbar"><div class="market-filters" role="group" aria-label="Catégories"><button type="button" data-category="all" aria-pressed="true">Tout</button>${categories.map(([id, label]) => `<button type="button" data-category="${id}" aria-pressed="false">${categoryIcon(id)}${label}</button>`).join('')}</div><div class="view-switch consumer-view-switch" role="group" aria-label="Affichage du marché"><button type="button" data-market-view="3d" aria-pressed="false" aria-controls="consumer-plan">3D</button><button type="button" data-market-view="list" aria-pressed="true" aria-controls="consumer-list">Liste</button></div></div>
    <p id="directory-count" class="directory-count" role="status"></p>
    <p class="consumer-view-status" id="consumer-view-status" role="status"></p>
    <section id="consumer-plan" class="consumer-plan" aria-label="Marché en 3D et fiche de l’entreprise" hidden></section>
    <div id="consumer-list">
    <section id="market-day-section" hidden aria-labelledby="market-day-title"><h2 id="market-day-title">Aujourd’hui</h2><div class="merchant-grid" id="market-day-grid" role="list"></div></section>
    <section aria-labelledby="market-permanent-title"><h2 id="market-permanent-title">Les permanents</h2><div class="merchant-grid" id="market-permanent-grid" role="list"></div><p id="market-empty" hidden>Aucune entreprise dans cette catégorie à cette date.</p></section>
    </div><dialog class="visitor-dialog" id="visitor-dialog" aria-labelledby="business-title"><button type="button" class="visitor-close" aria-label="Fermer la fiche">✕</button><div class="visitor-dialog-layout"><div class="visitor-map"><div id="consumer-scene" role="group" aria-label="Plan 3D du marché. Les kiosques des entreprises peuvent être sélectionnés."></div><div class="map-controls" role="group" aria-label="Contrôles du plan"><button type="button" data-map-control="in" aria-label="Agrandir le plan">+</button><button type="button" data-map-control="out" aria-label="Réduire le plan">−</button><button type="button" data-map-control="reset" aria-label="Recentrer le plan">↺</button></div></div><div class="visitor-detail" id="visitor-detail"></div></div></dialog></main>`;
}

export function initConsumer({ read, today }) {
    const cleanupProgramming = initProgramming();
    const events = new AbortController(), options = { signal: events.signal };
    const dialog = document.querySelector('#visitor-dialog');
    const dialogLayout = dialog.querySelector('.visitor-dialog-layout');
    const mapPane = dialog.querySelector('.visitor-map'), detailPane = dialog.querySelector('.visitor-detail');
    const plan = document.querySelector('#consumer-plan');
    const date = document.querySelector('#visit-date'); date.value = date.min = today();
    const permanent = commercantsPermanents.map(item => ({ ...item, permanent: true }));
    let businesses = [], shownBusinesses = [], category = 'all', view = 'list', selected = null, scene = null, sceneTask = null, alive = true, opener = null;
    const picker = initDatePicker(date, { signal: events.signal, onOpen: () => {} });
    function card(business) {
        const photo = photoFor(business), logo = logoFor(business);
        return `<article role="listitem"><button type="button" class="merchant-card" data-company="${esc(business.id)}" aria-haspopup="dialog" aria-controls="visitor-dialog" aria-label="${esc(business.nom)}, voir le kiosque ${business.kiosque}"><span class="merchant-photo ${business.contain ? 'contains-product' : ''}">${photo ? `<img src="${esc(photo)}" alt="${esc(business.photoAlt || '')}" loading="lazy" width="600" height="400">` : categoryIcon(business.categorie)}</span><span class="merchant-caption"><span class="merchant-name">${logo ? `<img class="merchant-logo" src="${esc(logo)}" alt="" loading="lazy" width="48" height="48">` : ''}<strong>${esc(business.nom)}</strong></span><span class="merchant-category">${categoryIcon(business.categorie)}${categoryFor(business.categorie)[1]}<span>${business.kiosque}</span></span></span></button></article>`;
    }
    function renderDirectory() {
        const daily = exposantsDuJour(read(), date.value);
        businesses = [...permanent, ...daily];
        const shown = businesses.filter(item => category === 'all' || item.categorie === category);
        shownBusinesses = shown;
        const todayShown = shown.filter(item => !item.permanent);
        document.querySelector('#market-permanent-grid').innerHTML = shown.filter(item => item.permanent).map(card).join('');
        document.querySelector('#market-day-grid').innerHTML = todayShown.map(card).join('');
        document.querySelector('#market-day-section').hidden = !todayShown.length;
        document.querySelector('#market-day-title').textContent = date.value === today() ? 'Aujourd’hui' : `Le ${new Intl.DateTimeFormat('fr-CA', { day: 'numeric', month: 'long' }).format(new Date(date.value + 'T12:00:00'))}`;
        document.querySelector('#market-empty').hidden = shown.length > 0;
        document.querySelector('#directory-count').textContent = `${shown.length} entreprise${shown.length === 1 ? '' : 's'}`;
        document.querySelectorAll('.market-filters [data-category]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.category === category)));
        if (selected && !shown.some(item => item.id === selected.id)) {
            selected = null;
            if (dialog.open) dialog.close();
            renderEmptyDetail();
            if (view === '3d') scene?.setMode('all');
        } else if (selected) {
            selected = shown.find(item => item.id === selected.id);
            renderDetail(selected);
        }
        scene?.update(selected?.kiosque || null, () => false);
    }
    function renderEmptyDetail() {
        detailPane.innerHTML = '<div class="visitor-description consumer-plan-prompt"><h2 id="business-title">Explorez le marché.</h2><p>Cliquez sur le kiosque d’une entreprise pour découvrir ses produits.</p></div>';
    }
    function renderDetail(business) {
        const photo = photoFor(business), logo = logoFor(business);
        const links = [['site', 'Site officiel'], ['instagram', 'Instagram'], ['facebook', 'Facebook']].filter(([key]) => safeHttpUrl(business[key]));
        document.querySelector('#visitor-detail').innerHTML = `${photo ? `<img class="visitor-product ${business.contain ? 'contains-product' : ''}" src="${esc(photo)}" alt="${esc(business.photoAlt || '')}" width="600" height="400">` : ''}<div class="visitor-description">${logo ? `<img class="visitor-logo" src="${esc(logo)}" alt="Logo de ${esc(business.nom)}" width="100" height="64">` : ''}<p class="visitor-booth">${business.permanent ? 'Permanent' : 'Exposant du jour'} - Kiosque ${business.kiosque}</p><h2 id="business-title" tabindex="-1">${esc(business.nom)}</h2><p class="visitor-category">${categoryIcon(business.categorie)}${categoryFor(business.categorie)[1]}</p>${business.description ? `<p>${esc(business.description)}</p>` : ''}${business.produits.length ? `<ul class="visitor-products" aria-label="Produits et services">${business.produits.map(product => `<li>${esc(product)}</li>`).join('')}</ul>` : ''}${links.length ? `<div class="visitor-links">${links.map(([key, label]) => `<a href="${esc(safeHttpUrl(business[key]))}" target="_blank" rel="noopener noreferrer">${label} <span aria-hidden="true">↗</span></a>`).join('')}</div>` : ''}</div>`;
        const partner = businesses.find(item => item.kiosque === business.kiosque && item.id !== business.id);
        if (business.sharedWith && partner) detailPane.querySelector('.visitor-description').insertAdjacentHTML('beforeend', `<div class="visitor-partner"><p class="fine">Kiosque partagé avec</p><button type="button" data-company="${esc(partner.id)}">${esc(partner.nom)}</button></div>`);
    }
    function boothBusiness(list, id) {
        const exhibitors = list.filter(item => item.kiosque === id);
        return exhibitors.length ? { ...exhibitors[0], nom: exhibitors.map(item => item.nom).join(' + ') } : null;
    }
    async function ensureScene() {
        if (!scene && !sceneTask) {
            document.querySelector('#consumer-scene').innerHTML = '<p class="scene-loading" role="status">Chargement du plan…</p>';
            sceneTask = (async () => {
                try {
                    const { createScene } = await import('./scene.js');
                    if (!alive) return;
                    const host = document.querySelector('#consumer-scene'); host.replaceChildren();
                    scene = createScene(host, id => openBusiness(shownBusinesses.find(item => item.kiosque === id)), { browse: true, businessFor: id => boothBusiness(shownBusinesses, id), displayFor: id => businesses.find(item => item.kiosque === id) });
                } catch {
                    if (alive) document.querySelector('#consumer-scene').innerHTML = '<p class="visitor-map-error">Le plan 3D est indisponible sur cet appareil. Le kiosque est indiqué dans la fiche.</p>';
                }
            })();
        }
        await sceneTask;
    }
    async function setView(value) {
        view = value;
        picker.close();
        if (dialog.open) dialog.close();
        document.querySelector('#consumer-list').hidden = view !== 'list';
        plan.hidden = view !== '3d';
        document.querySelectorAll('[data-market-view]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.marketView === view)));
        const destination = view === '3d' ? plan : dialogLayout;
        destination.append(mapPane, detailPane);
        if (view !== '3d') return;
        if (selected) renderDetail(selected); else renderEmptyDetail();
        await ensureScene();
        if (!alive || view !== '3d') return;
        if (!scene) {
            document.querySelector('#consumer-view-status').textContent = 'Le plan 3D est indisponible sur cet appareil. Retrouvez les entreprises dans la liste.';
            setView('list');
            return;
        }
        scene.setMode('all'); scene.update(selected?.kiosque || null, () => false);
        if (selected) scene.focusOn(selected.kiosque);
    }
    async function openBusiness(business, fromCard = false) {
        if (!alive || !business) return;
        picker.close(); selected = business; renderDetail(business);
        if (view === 'list' && !dialog.open) dialog.showModal();
        if (fromCard) document.querySelector('#business-title').focus({ preventScroll: true });
        await ensureScene();
        if (alive && (dialog.open || view === '3d') && selected) {
            scene?.update(selected.kiosque, () => false);
            scene?.focusOn(selected.kiosque);
        }
    }
    document.querySelector('.consumer-page').addEventListener('click', event => {
        const filter = event.target.closest('.market-filters [data-category]');
        if (filter) { category = filter.dataset.category; renderDirectory(); }
        const viewButton = event.target.closest('[data-market-view]');
        if (viewButton) setView(viewButton.dataset.marketView);
        const cardButton = event.target.closest('[data-company]');
        if (cardButton) { if (cardButton.classList.contains('merchant-card')) opener = cardButton; openBusiness(businesses.find(item => item.id === cardButton.dataset.company), true); }
        const control = event.target.closest('[data-map-control]');
        if (control) { const action = control.dataset.mapControl; if (action === 'reset') scene?.setMode('all'); else scene?.zoom(action === 'in' ? 1.25 : .8); }
    }, options);
    document.querySelector('.visitor-close').addEventListener('click', () => dialog.close(), options);
    dialog.addEventListener('click', event => { if (event.target === dialog) { const bounds = dialog.getBoundingClientRect(); if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close(); } }, options);
    dialog.addEventListener('close', () => { if (view === 'list' && opener?.isConnected) opener.focus({ preventScroll: true }); }, options);
    date.addEventListener('change', () => { picker.sync(); renderDirectory(); }, options);
    window.addEventListener('storage', renderDirectory, options);
    document.querySelector('#consumer-scene').addEventListener('wheel', event => { event.preventDefault(); scene?.zoom(Math.pow(.95, event.deltaY * .01)); }, { ...options, passive: false });
    document.querySelector('.consumer-page').addEventListener('error', event => { if (event.target instanceof HTMLImageElement) event.target.hidden = true; }, { ...options, capture: true });
    renderDirectory();
    return () => { alive = false; events.abort(); cleanupProgramming(); if (dialog.open) dialog.close(); scene?.dispose(); };
}

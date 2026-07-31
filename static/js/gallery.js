document.addEventListener('DOMContentLoaded', async () => {
    const galleryGrid      = document.getElementById('gallery-grid');
    const emptyGallery     = document.getElementById('empty-gallery');
    const lightboxModal    = document.getElementById('lightbox-modal');
    const lightboxBackdrop = document.getElementById('lightbox-backdrop');
    const btnCloseLightbox = document.getElementById('btn-close-lightbox');
    const lightboxImg      = document.getElementById('lightbox-img');
    const lightboxName     = document.getElementById('lightbox-name');
    const lightboxComment  = document.getElementById('lightbox-comment');
    const lightboxTime     = document.getElementById('lightbox-time');

    // ─── Relative Time ──────────────────────────────────────────────────────
    function timeAgo(ts) {
        const s = Math.floor((Date.now() - ts) / 1000);
        if (s < 60)  return 'Just now';
        const m = Math.floor(s / 60);
        if (m < 60)  return `${m}m ago`;
        const h = Math.floor(m / 60);
        if (h < 24)  return `${h}h ago`;
        return `${Math.floor(h / 24)}d ago`;
    }

    function escapeHtml(str) {
        if (!str) return '';
        return str.replace(/[&<>"']/g, m => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
        }[m]));
    }

    function getInitial(name) {
        return (name || '?').trim().charAt(0).toUpperCase();
    }

    function getPhotoSrc(item) {
        return item.photoUrl || item.photo || item.image || '';
    }

    function buildCard(id, item) {
        const photoSrc = getPhotoSrc(item);
        const card = document.createElement('div');
        card.className = 'memory-card fade-in';
        card.dataset.id = id;
        card.innerHTML = `
            <div class="card-img-wrap">
                <img src="${photoSrc}" alt="Memory by ${escapeHtml(item.name || 'Guest')}" loading="lazy">
            </div>
            <div class="card-body">
                <div class="guest-name">
                    <span class="name-heart">♥</span> ${escapeHtml(item.name || 'Guest')}
                </div>
                <div class="guest-wish">${escapeHtml(item.comment || '')}</div>
                <div class="card-time">${timeAgo(item.timestamp)}</div>
            </div>
        `;
        card.addEventListener('click', () => openLightbox(item));
        return card;
    }

    // ─── Lightbox ───────────────────────────────────────────────────────────
    function openLightbox(item) {
        const photoSrc = getPhotoSrc(item);
        lightboxImg.src               = photoSrc;
        lightboxName.textContent      = item.name || 'Guest';
        lightboxComment.textContent   = item.comment ? `"${item.comment}"` : '';
        lightboxTime.textContent      = timeAgo(item.timestamp);
        const avatar = document.getElementById('lightbox-avatar');
        if (avatar) avatar.textContent = getInitial(item.name);
        lightboxModal.classList.remove('hidden');
    }

    function closeLightbox() {
        lightboxModal.classList.add('hidden');
        lightboxImg.src = '';
    }

    btnCloseLightbox.addEventListener('click', closeLightbox);
    lightboxBackdrop.addEventListener('click', closeLightbox);

    // ─── Firebase Realtime Database Live Listener ───────────────────────────
    try {
        const res = await fetch('/api/config');
        const cfg = await res.json();

        if (!cfg.apiKey || !cfg.databaseURL) {
            emptyGallery.querySelector('p').textContent = 'Firebase not configured on server.';
            emptyGallery.classList.remove('hidden');
            return;
        }

        firebase.initializeApp(cfg);
        const db = firebase.database();

        // Listen for ALL memories — fires immediately on load, then on any change
        db.ref('memories').on('value', (snapshot) => {
            if (!snapshot.exists()) {
                emptyGallery.classList.remove('hidden');
                galleryGrid.innerHTML = '';
                return;
            }

            emptyGallery.classList.add('hidden');

            // Collect and sort newest first
            const items = [];
            snapshot.forEach(child => {
                items.push({ id: child.key, ...child.val() });
            });
            items.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

            galleryGrid.innerHTML = '';
            items.forEach(item => galleryGrid.appendChild(buildCard(item.id, item)));
        });

    } catch (err) {
        console.error('Gallery init error:', err);
    }
});

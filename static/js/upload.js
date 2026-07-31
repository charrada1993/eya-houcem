document.addEventListener('DOMContentLoaded', async () => {
    const cameraInput      = document.getElementById('camera-input');
    const galleryInput     = document.getElementById('gallery-input');
    const btnTakePhoto     = document.getElementById('btn-take-photo');
    const btnChooseGallery = document.getElementById('btn-choose-gallery');
    const selectZone       = document.getElementById('select-zone');
    const previewWrapper   = document.getElementById('preview-wrapper');
    const imagePreview     = document.getElementById('image-preview');
    const btnRemovePhoto   = document.getElementById('btn-remove-photo');
    const memoryForm       = document.getElementById('memory-form');
    const guestNameInput   = document.getElementById('guest-name');
    const guestCommentInput = document.getElementById('guest-comment');
    const btnSubmit        = document.getElementById('btn-submit-memory');
    const uploadSpinner    = document.getElementById('upload-spinner');
    const btnText          = btnSubmit.querySelector('.btn-text');
    const successCard      = document.getElementById('success-card');
    const btnSubmitAnother = document.getElementById('btn-submit-another');
    const progressBar      = document.getElementById('upload-progress-bar');
    const progressWrap     = document.getElementById('progress-wrap');

    let base64Photo = null;
    let db = null;

    // ─── Initialize Firebase from backend config ──────────────────────────
    try {
        const res = await fetch('/api/config');
        const cfg = await res.json();

        if (cfg.apiKey && cfg.databaseURL) {
            firebase.initializeApp(cfg);
            db = firebase.database();
        } else {
            console.warn('Firebase config incomplete. Check .env variables.');
        }
    } catch (err) {
        console.error('Failed to load Firebase config:', err);
    }

    // ─── Camera / Gallery Triggers ────────────────────────────────────────
    btnTakePhoto.addEventListener('click', () => cameraInput.click());
    btnChooseGallery.addEventListener('click', () => galleryInput.click());
    cameraInput.addEventListener('change', e => handleFileSelect(e.target.files[0]));
    galleryInput.addEventListener('change', e => handleFileSelect(e.target.files[0]));
    btnRemovePhoto.addEventListener('click', resetPhotoSelection);

    // ─── Client-Side Image Compression & Convert to Base64 String ────────
    function handleFileSelect(file) {
        if (!file || !file.type.startsWith('image/')) return;

        const reader = new FileReader();
        reader.onload = e => {
            const img = new Image();
            img.onload = () => {
                // Resize to max 800px width/height to keep Base64 payload small for Realtime DB (< 200KB)
                const MAX = 800;
                let { width, height } = img;
                if (width > height && width > MAX)       { height = Math.round(height * MAX / width); width = MAX; }
                else if (height > width && height > MAX) { width = Math.round(width * MAX / height); height = MAX; }

                const canvas = document.createElement('canvas');
                canvas.width = width; canvas.height = height;
                canvas.getContext('2d').drawImage(img, 0, 0, width, height);

                // Compress image to JPEG at 0.7 quality and get Data URL (Base64)
                base64Photo = canvas.toDataURL('image/jpeg', 0.7);
                imagePreview.src = base64Photo;
                selectZone.classList.add('hidden');
                previewWrapper.classList.remove('hidden');
                validateForm();
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }

    function resetPhotoSelection() {
        base64Photo = null;
        imagePreview.src = '';
        cameraInput.value = '';
        galleryInput.value = '';
        previewWrapper.classList.add('hidden');
        selectZone.classList.remove('hidden');
        validateForm();
    }

    // ─── Validation ───────────────────────────────────────────────────────
    guestNameInput.addEventListener('input', validateForm);
    guestCommentInput.addEventListener('input', validateForm);

    function validateForm() {
        btnSubmit.disabled = !(
            base64Photo &&
            guestNameInput.value.trim().length > 0 &&
            guestCommentInput.value.trim().length > 0
        );
    }

    // ─── Save photo directly as Base64 string into Realtime Database ──────
    memoryForm.addEventListener('submit', async e => {
        e.preventDefault();
        if (!base64Photo || !db) {
            alert('Firebase Realtime Database is not ready. Check your .env configuration.');
            return;
        }

        const name    = guestNameInput.value.trim();
        const comment = guestCommentInput.value.trim();

        // Loading UI
        btnSubmit.disabled = true;
        uploadSpinner.classList.remove('hidden');
        btnText.textContent = 'Sending Memory...';
        progressWrap.classList.remove('hidden');
        if (progressBar) progressBar.style.width = '30%';

        try {
            if (progressBar) progressBar.style.width = '70%';

            // Save metadata AND the Base64 photo string directly into Firebase Realtime Database
            await db.ref('memories').push({
                name,
                comment,
                photoUrl: base64Photo,
                timestamp: firebase.database.ServerValue.TIMESTAMP
            });

            if (progressBar) progressBar.style.width = '100%';

            // Show success
            setTimeout(() => {
                memoryForm.classList.add('hidden');
                successCard.classList.remove('hidden');
                progressWrap.classList.add('hidden');
            }, 400);

        } catch (err) {
            console.error('Upload error:', err);
            alert('Failed to save memory: ' + err.message);
        } finally {
            uploadSpinner.classList.add('hidden');
            btnText.textContent = 'Send Memory 💌';
            btnSubmit.disabled = false;
        }
    });

    // ─── Submit Another ───────────────────────────────────────────────────
    btnSubmitAnother.addEventListener('click', () => {
        memoryForm.reset();
        resetPhotoSelection();
        successCard.classList.add('hidden');
        memoryForm.classList.remove('hidden');
        progressWrap.classList.add('hidden');
        if (progressBar) progressBar.style.width = '0%';
    });
});

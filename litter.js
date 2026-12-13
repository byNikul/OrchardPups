// ==========================================
// 🐶 LITTER PAGE LOADER
// ==========================================

/* global LITTERS */
document.addEventListener('DOMContentLoaded', () => {
    // Get litter ID from URL
    const params = new URLSearchParams(window.location.search);
    const litterId = params.get("id");
    const container = document.getElementById("litter-container");

    if (!litterId || typeof LITTERS === 'undefined') {
        container.innerHTML = "<div class='error-msg'>Litter not found.</div>";
        return;
    }

    const litterData = LITTERS.find(l => l.id === litterId);

    if (!litterData) {
        container.innerHTML = "<div class='error-msg'>Invalid Litter ID.</div>";
        return;
    }

    // ==========================================
    // ⚙️ DYNAMIC STATUS LOGIC
    // ==========================================
    function calculateLitterStatus(l) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const allSold = l.puppies && l.puppies.length > 0 && 
                        l.puppies.every(p => !p.status.toLowerCase().includes('available'));
        
        if (allSold) return "Found Families";
        if (!l.readyToGoDate || l.readyToGoDate === "Now") return "Ready to go Home";

        const readyDate = new Date(l.readyToGoDate);
        if (isNaN(readyDate.getTime()) || readyDate <= today) return "Ready to go Home";

        return "Available to Reserve";
    }

    function formatReadyDate(dateStr) {
        if (!dateStr || dateStr === "Now") return "Now";
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const readyDate = new Date(dateStr);
        if (isNaN(readyDate.getTime()) || readyDate <= today) return "Now";
        return dateStr;
    }

    const currentStatus = calculateLitterStatus(litterData);
    const litter = { ...litterData, status: currentStatus };
    document.title = `${litter.litterName} (${litter.breed}) — Orchard Pups`;

    const allMedia = Array.isArray(litter.media) ? litter.media : [];
    const puppiesList = Array.isArray(litter.puppies) ? litter.puppies : [];

    function getPuppyMedia(puppyName) {
        const needle = puppyName.toLowerCase();
        return allMedia.filter(item => (item.label || "").toLowerCase().includes(needle));
    }

    function getPuppyStatusClass(status) {
        const s = (status || "").toLowerCase();
        if (s.includes("available")) return "pup-status-available";
        if (s.includes("reserved")) return "pup-status-reserved";
        return "pup-status-found";
    }

    const puppyFilterButtons = puppiesList
        .map(p => ({ name: p.name, count: getPuppyMedia(p.name).length }))
        .filter(p => p.count > 0);

    // ==========================================
    // 🎨 RENDER LAYOUT
    // ==========================================
    const inquirySubject = encodeURIComponent(`Inquiry about the ${litter.litterName} Litter`);

    container.innerHTML = `
        <div class="litter-hero">
            <div class="litter-header-info">
                <span class="status-badge ${getStatusClass(litter.status)}">${litter.status}</span>
                <h1>${litter.litterName}</h1>
                <div class="header-parents-info">
                    <span><strong>Mom:</strong> ${litter.mom ? `${litter.mom.name} (${litter.mom.breed} | ${litter.mom.weight})` : 'N/A'}</span>
                    <span class="parents-separator">|</span>
                    <span><strong>Dad:</strong> ${litter.dad ? `${litter.dad.name} (${litter.dad.breed} | ${litter.dad.weight})` : 'N/A'}</span>
                </div>
                <h3 class="breed-subtitle">${litter.breed}</h3>
                
                <div class="quick-stats">
                    <div class="stat-item">
                        <i class="fa-solid fa-calendar-days"></i>
                        <label>DOB</label>
                        <span>${litter.dob}</span>
                    </div>
                    <div class="stat-item">
                        <i class="fa-solid fa-clock"></i>
                        <label>Ready Date</label>
                        <span>${formatReadyDate(litter.readyToGoDate)}</span>
                    </div>
                </div>
            </div>
        </div>

        <div class="litter-main-grid">
            <!-- Left Column: Media Panel -->
            <section class="media-column">
                <div class="media-viewport-container" id="media-panel">
                    <div class="media-header">
                        <span>LITTER GALLERY</span>
                        <div class="media-count" id="media-count">${allMedia.length > 0 ? `01 / ${String(allMedia.length).padStart(2, "0")}` : '00 / 00'}</div>
                    </div>
                    ${puppyFilterButtons.length > 0 ? `
                    <div class="media-filters" id="media-filters" role="tablist" aria-label="Filter gallery by puppy">
                        <button type="button" class="media-filter-btn active" data-filter="all">All (${allMedia.length})</button>
                        ${puppyFilterButtons.map(p => `<button type="button" class="media-filter-btn" data-filter="${p.name}">${p.name} (${p.count})</button>`).join('')}
                    </div>
                    ` : ''}
                    <div class="media-viewport-wrap">
                        <div class="media-viewport" id="media-viewport">
                            <!-- Media Injected Here -->
                        </div>
                        ${allMedia.length > 1 ? `
                        <div class="media-nav" id="media-nav">
                            <button type="button" id="prev-media" aria-label="Previous photo or video"><i class="fa-solid fa-chevron-left"></i></button>
                            <button type="button" id="next-media" aria-label="Next photo or video"><i class="fa-solid fa-chevron-right"></i></button>
                        </div>
                        ` : ''}
                    </div>
                    <div class="media-label" id="media-label"></div>
                    <div class="media-thumbs" id="media-thumbs"></div>
                </div>
            </section>

            <!-- Right Column: Litter Details & Puppies -->
            <section class="details-column">
                <div class="description-box">
                    <h2>Meet the Litter</h2>
                    <p>${litter.description}</p>
                    <p><strong>Price:</strong> ${litter.price ? litter.price : "Contact us for pricing"}</p>
                    
                    <h3>The Puppies</h3>
                    <ul class="puppies-status-list">
                        ${puppiesList.length > 0 ? puppiesList.map(p => {
                            const hasPhotos = getPuppyMedia(p.name).length > 0;
                            return `
                                <li class="puppy-row ${hasPhotos ? 'is-clickable' : ''}" ${hasPhotos ? `data-puppy="${p.name}" title="View ${p.name}'s photos"` : ''}>
                                    <div class="puppy-row-main">
                                        <span class="puppy-name">🐾 <strong>${p.name}</strong> <span class="puppy-gender">(${p.gender})</span></span>
                                        ${hasPhotos ? `<span class="puppy-view-tag" aria-label="View ${p.name}'s photos"><i class="fa-solid fa-images"></i><span class="puppy-view-label"> Photos</span></span>` : ''}
                                    </div>
                                    <span class="puppy-status-pill ${getPuppyStatusClass(p.status)}">${p.status}</span>
                                </li>
                            `;
                        }).join('') : '<li class="puppy-row">Information coming soon</li>'}
                    </ul>

                    <div class="inquiry-cta-box">
                        <div class="inquiry-cta-text">
                            <strong>Interested in the ${litter.litterName} litter?</strong>
                            <span>Reach out to schedule a visit or reserve your puppy.</span>
                        </div>
                        <div class="inquiry-cta-actions">
                            <a href="tel:+13155761245" class="inquiry-btn inquiry-btn-primary">
                                <i class="fa-solid fa-phone"></i> Call 315-576-1245
                            </a>
                            <a href="mailto:Kmortiz2001@yahoo.com?subject=${inquirySubject}" class="inquiry-btn inquiry-btn-secondary">
                                <i class="fa-solid fa-envelope"></i> Email About Litter
                            </a>
                            <button type="button" id="share-litter-btn" class="inquiry-btn inquiry-btn-ghost">
                                <i class="fa-solid fa-link"></i> <span>Copy Link</span>
                            </button>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    `;

    // ==========================================
    // 🖼 MEDIA LOGIC
    // ==========================================
    let activeMedia = [...allMedia];
    let currentMediaIndex = 0;
    const mediaViewport = document.getElementById("media-viewport");
    const mediaLabel = document.getElementById("media-label");
    const mediaCount = document.getElementById("media-count");
    const mediaThumbs = document.getElementById("media-thumbs");
    const mediaNav = document.getElementById("media-nav");

    // 🎵 Playful background music — auto-mutes original video audio and picks a random local track
    const BG_MUSIC_TRACKS = (Array.isArray(window.ORCHARD_MUSIC_TRACKS) && window.ORCHARD_MUSIC_TRACKS.length > 0)
        ? window.ORCHARD_MUSIC_TRACKS
        : ['assets/music/playful-puppies.mp3'];
    const bgMusic = new Audio();
    bgMusic.preload = 'none';
    bgMusic.loop = true;
    bgMusic.volume = 0.45;

    function pickRandomMusicTrack() {
        if (!BG_MUSIC_TRACKS.length) return '';
        if (BG_MUSIC_TRACKS.length === 1) return BG_MUSIC_TRACKS[0];
        const currentSrc = bgMusic.getAttribute('data-track') || '';
        const candidates = BG_MUSIC_TRACKS.filter(t => t !== currentSrc);
        const pool = candidates.length ? candidates : BG_MUSIC_TRACKS;
        return pool[Math.floor(Math.random() * pool.length)];
    }

    function startMusic(trackSrc) {
        const chosen = trackSrc || pickRandomMusicTrack();
        if (chosen && bgMusic.getAttribute('data-track') !== chosen) {
            bgMusic.src = chosen;
            bgMusic.setAttribute('data-track', chosen);
        }
        bgMusic.play().catch(() => console.log("Music play blocked until interaction."));
    }

    function stopMusic() {
        bgMusic.pause();
    }

    function createVideoElement(src) {
        const video = document.createElement('video');
        const assignedTrack = pickRandomMusicTrack();
        // Set muted BEFORE setting src — this is critical
        video.muted = true;
        video.defaultMuted = true;
        video.volume = 0;
        video.controls = true;
        video.className = 'fade-in';
        video.playsInline = true;

        // Prevent user from unmuting via the built-in controls
        video.addEventListener('volumechange', () => {
            if (!video.muted) {
                video.muted = true;
                video.volume = 0;
            }
        });

        // Sync background music to video play/pause
        video.addEventListener('play', () => startMusic(assignedTrack));
        video.addEventListener('pause', stopMusic);
        video.addEventListener('ended', stopMusic);

        // Set src AFTER all event listeners and muting are in place
        video.src = src;
        return video;
    }

    function preloadAdjacentImages() {
        if (activeMedia.length <= 1) return;
        const nextItem = activeMedia[(currentMediaIndex + 1) % activeMedia.length];
        if (nextItem && nextItem.type === 'image') {
            const preload = new Image();
            preload.src = nextItem.src;
        }
    }

    function renderThumbnails() {
        if (!mediaThumbs) return;
        if (activeMedia.length <= 1) {
            mediaThumbs.innerHTML = '';
            mediaThumbs.style.display = 'none';
            return;
        }

        mediaThumbs.style.display = 'flex';
        mediaThumbs.innerHTML = activeMedia.map((item, idx) => {
            if (item.type === 'video') {
                return `
                    <button type="button" class="media-thumb-btn ${idx === currentMediaIndex ? 'active' : ''}" data-index="${idx}" aria-label="View video: ${item.label || idx + 1}">
                        <img src="${litter.thumbnail}" alt="${item.label || 'Video'}" loading="lazy" decoding="async">
                        <span class="thumb-video-badge"><i class="fa-solid fa-play"></i></span>
                    </button>
                `;
            }
            return `
                <button type="button" class="media-thumb-btn ${idx === currentMediaIndex ? 'active' : ''}" data-index="${idx}" aria-label="View photo: ${item.label || idx + 1}">
                    <img src="${item.src}" alt="${item.label || 'Photo'}" loading="lazy" decoding="async">
                </button>
            `;
        }).join('');

        mediaThumbs.querySelectorAll('.media-thumb-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                currentMediaIndex = Number(btn.dataset.index);
                updateMedia();
            });
        });
    }

    function syncActiveThumbnail() {
        if (!mediaThumbs) return;
        const buttons = mediaThumbs.querySelectorAll('.media-thumb-btn');
        buttons.forEach((btn, idx) => {
            const isCurrent = idx === currentMediaIndex;
            btn.classList.toggle('active', isCurrent);
            if (isCurrent) {
                btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
            }
        });
    }

    function updateMedia() {
        if (!mediaViewport) return;

        // Stop music when navigating away from a video
        stopMusic();
        mediaViewport.innerHTML = '';

        if (activeMedia.length === 0) {
            mediaViewport.innerHTML = `<div class="media-empty-state"><i class="fa-solid fa-camera"></i><span>Photos &amp; videos coming soon!</span></div>`;
            if (mediaLabel) mediaLabel.textContent = '';
            if (mediaCount) mediaCount.textContent = '00 / 00';
            if (mediaNav) mediaNav.style.display = 'none';
            return;
        }

        if (mediaNav) {
            mediaNav.style.display = activeMedia.length > 1 ? 'flex' : 'none';
        }

        const item = activeMedia[currentMediaIndex];

        if (item.type === "image") {
            const blurBg = document.createElement('div');
            blurBg.className = 'media-bg-blur';
            blurBg.style.backgroundImage = `url('${item.src}')`;
            const img = document.createElement('img');
            img.decoding = 'async';
            img.src = item.src;
            img.alt = item.label || litter.litterName;
            img.className = 'fade-in';
            mediaViewport.appendChild(blurBg);
            mediaViewport.appendChild(img);
        } else if (item.type === "video") {
            const blurBg = document.createElement('div');
            blurBg.className = 'media-bg-blur';
            blurBg.style.backgroundImage = `url('${litter.thumbnail}')`;
            const video = createVideoElement(item.src);
            mediaViewport.appendChild(blurBg);
            mediaViewport.appendChild(video);
        }

        if (mediaLabel) mediaLabel.textContent = item.label || "";
        if (mediaCount) {
            mediaCount.textContent = `${String(currentMediaIndex + 1).padStart(2, "0")} / ${String(activeMedia.length).padStart(2, "0")}`;
        }

        syncActiveThumbnail();
        preloadAdjacentImages();
    }

    function stepMedia(direction) {
        if (activeMedia.length <= 1) return;
        currentMediaIndex = (currentMediaIndex + direction + activeMedia.length) % activeMedia.length;
        updateMedia();
    }

    function setMediaFilter(filterValue) {
        activeMedia = filterValue === 'all' ? [...allMedia] : getPuppyMedia(filterValue);
        currentMediaIndex = 0;

        document.querySelectorAll('.media-filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filterValue);
        });

        renderThumbnails();
        updateMedia();
    }

    renderThumbnails();
    updateMedia();

    const prevBtn = document.getElementById("prev-media");
    const nextBtn = document.getElementById("next-media");

    if (prevBtn) prevBtn.addEventListener('click', () => stepMedia(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => stepMedia(1));

    // Filter tabs
    document.querySelectorAll('.media-filter-btn').forEach(btn => {
        btn.addEventListener('click', () => setMediaFilter(btn.dataset.filter));
    });

    // Clickable puppy rows jump to that puppy's photos
    document.querySelectorAll('.puppy-row.is-clickable').forEach(row => {
        row.addEventListener('click', () => {
            const puppyName = row.dataset.puppy;
            if (!puppyName) return;
            setMediaFilter(puppyName);
            const mediaPanel = document.getElementById('media-panel');
            if (mediaPanel) {
                mediaPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // Keyboard Left/Right navigation
    document.addEventListener('keydown', (e) => {
        if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
        if (e.key === 'ArrowLeft') stepMedia(-1);
        if (e.key === 'ArrowRight') stepMedia(1);
    });

    // Touch swipe navigation on viewport
    if (mediaViewport) {
        let touchStartX = 0;
        mediaViewport.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].clientX;
        }, { passive: true });
        mediaViewport.addEventListener('touchend', (e) => {
            const dx = e.changedTouches[0].clientX - touchStartX;
            if (Math.abs(dx) > 50) {
                stepMedia(dx < 0 ? 1 : -1);
            }
        }, { passive: true });
    }

    // Copy share link button
    const shareBtn = document.getElementById('share-litter-btn');
    if (shareBtn) {
        shareBtn.addEventListener('click', async () => {
            const labelSpan = shareBtn.querySelector('span');
            try {
                await navigator.clipboard.writeText(window.location.href);
                if (labelSpan) labelSpan.textContent = 'Copied!';
                setTimeout(() => {
                    if (labelSpan) labelSpan.textContent = 'Copy Link';
                }, 2000);
            } catch {
                if (labelSpan) labelSpan.textContent = 'Copy from URL bar';
            }
        });
    }

    function getStatusClass(status) {
        if (status === "Available to Reserve") return "tag-available";
        if (status === "Ready to go Home") return "tag-ready";
        return "tag-found";
    }

    // ==========================================
    // REUSE CUSTOM CURSOR LOGIC
    // ==========================================
    initCursor();
});

function initCursor() {
    const cursor = document.getElementById('custom-cursor');
    const cursorText = cursor ? cursor.querySelector('.cursor-text') : null;
    let moveTimeout;

    const puppyStatuses = ["Sniffing details...", "Checking out puppies...", "So many cute faces!", "Puppy love!"];
    const hoverStatuses = ["Go back?", "Next photo!", "Meet this pup!"];

    function getRandomStatus(isHover) {
        const list = isHover ? hoverStatuses : puppyStatuses;
        return list[Math.floor(Math.random() * list.length)];
    }

    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && cursor) {
        document.addEventListener('mousemove', (e) => {
            const isHover = cursor.classList.contains('is-hover');
            const offset = isHover ? 24 : 5; 
            cursor.style.transform = `translate3d(${e.clientX - offset}px, ${e.clientY - offset}px, 0)`;
            
            if (cursorText && !cursor.classList.contains('is-moving')) {
                cursorText.textContent = getRandomStatus(isHover);
            }
            cursor.classList.add('is-moving');
            clearTimeout(moveTimeout);
            moveTimeout = setTimeout(() => {
                cursor.classList.remove('is-moving');
            }, 1500);
        });

        document.addEventListener('mouseover', (e) => {
            const target = e.target;
            if (target.tagName.toLowerCase() === 'a' || 
                target.tagName.toLowerCase() === 'button' || 
                target.closest('a') || 
                target.closest('button')) {
                cursor.classList.add('is-hover');
                if (cursorText) cursorText.textContent = getRandomStatus(true);
            } else {
                cursor.classList.remove('is-hover');
                if (cursorText) cursorText.textContent = getRandomStatus(false);
            }
        });
    }
}


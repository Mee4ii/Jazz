
/* ========================================
   Buddy's Jazz Chori
   Gallery JavaScript
======================================== */

document.addEventListener("DOMContentLoaded", () => {

    const data = window.galleryData || {};
    const categories = ["activity", "event", "group"];

    const galleryLightbox = document.getElementById("galleryLightbox");
    const lightboxImage = document.getElementById("lightboxImage");
    const lightboxCaption = document.getElementById("lightboxCaption");

    const lightboxClose = galleryLightbox?.querySelector(".lightbox-close");
    const lightboxPrev = galleryLightbox?.querySelector(".lightbox-prev");
    const lightboxNext = galleryLightbox?.querySelector(".lightbox-next");

    let currentCategory = "";
    let currentImageIndex = 0;
    let previousFocus = null;
    let resizeTimer;
    let touchStartX = 0;

    const galleryStates = {};

    /* ---------- 表示枚数 ---------- */

    function getVisibleCount() {
        if (window.matchMedia("(max-width: 600px)").matches) {
            return 1;
        }

        if (window.matchMedia("(max-width: 900px)").matches) {
            return 2;
        }

        return 3;
    }

    /* ---------- データ取得 ---------- */

    function getItems(category) {
        return Array.isArray(data[category]) ? data[category] : [];
    }

    function getTrackId(category) {
        const ids = {
            activity: "galleryActivity",
            event: "galleryEvent",
            group: "galleryGroup"
        };

        return ids[category];
    }

    /* ---------- ギャラリー生成 ---------- */

    function renderGallery(category) {

        const items = getItems(category);
        const track = document.getElementById(getTrackId(category));

        const slider = document.querySelector(
            `[data-gallery-slider="${category}"]`
        );

        const dots = document.querySelector(
            `[data-gallery-dots="${category}"]`
        );

        const categoryElement = document.querySelector(
            `[data-gallery-category="${category}"]`
        );

        if (!track || !slider || !dots) {
            console.warn("ギャラリーのHTML要素が見つかりません:", category);
            return;
        }

        if (items.length === 0) {
            if (categoryElement) {
                categoryElement.hidden = true;
            }
            return;
        }

        if (categoryElement) {
            categoryElement.hidden = false;
        }

        track.innerHTML = "";
        dots.innerHTML = "";

        items.forEach((item, index) => {

            const figure = document.createElement("figure");
            figure.className = "gallery-card";

            const image = document.createElement("img");

            image.alt = item.alt || "Buddy's Jazz Choriの写真";
            image.loading = "eager";
            image.decoding = "async";

            // 画像の表示領域を事前に確保
            image.width = 1200;
            image.height = 900;

            image.onerror = () => {
                console.error(
                    "画像の読み込みに失敗しました:",
                    image.src
                );
            };

            image.onload = () => {
                console.log(
                    "画像の読み込み成功:",
                    image.src
                );
            };

            // 画像パスを絶対URLに変換
            image.src = new URL(item.src, document.baseURI).href;

            const caption = document.createElement("figcaption");
            caption.textContent = item.caption || "";

            figure.appendChild(image);
            figure.appendChild(caption);

            image.addEventListener("click", () => {
                openLightbox(category, index);
            });

            image.addEventListener("keydown", (event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openLightbox(category, index);
                }
            });

            image.tabIndex = 0;

            track.appendChild(figure);

            // ページネーション作成
            const dot = document.createElement("button");

            dot.type = "button";
            dot.className = "gallery-dot";
            dot.setAttribute(
                "aria-label",
                `${index + 1}枚目の写真へ`
            );

            dot.addEventListener("click", () => {

                const state = galleryStates[category];

                if (!state) return;

                state.index = index;
                updateSlider(category);
            });

            dots.appendChild(dot);
        });

        galleryStates[category] = {
            index: 0,
            track,
            dots,
            items
        };

        const prev = slider.querySelector(".gallery-prev");
        const next = slider.querySelector(".gallery-next");

        prev?.addEventListener("click", () => {
            moveSlider(category, -1);
        });

        next?.addEventListener("click", () => {
            moveSlider(category, 1);
        });

        updateSlider(category);
    }

    /* ---------- スライダー最大位置 ---------- */

    function getMaxIndex(category) {

        const state = galleryStates[category];

        if (!state) return 0;

        return Math.max(
            0,
            state.items.length - getVisibleCount()
        );
    }

    /* ---------- スライダー更新 ---------- */

    function updateSlider(category) {

        const state = galleryStates[category];

        if (!state) return;

        const visibleCount = getVisibleCount();
        const maxIndex = getMaxIndex(category);

        state.index = Math.max(
            0,
            Math.min(state.index, maxIndex)
        );

        const firstCard = state.track.querySelector(".gallery-card");

        if (!firstCard) return;

        const cardWidth = firstCard.getBoundingClientRect().width;

        const gap = parseFloat(
            getComputedStyle(state.track).gap
        ) || 0;

        const offset = state.index * (cardWidth + gap);

        state.track.style.transform =
            `translate3d(-${offset}px, 0, 0)`;

        const slider = state.track.closest(".gallery-slider");

        const prev = slider?.querySelector(".gallery-prev");
        const next = slider?.querySelector(".gallery-next");

        const canMove = state.items.length > visibleCount;

        if (prev) {
            prev.disabled = state.index === 0;
            prev.hidden = !canMove;
        }

        if (next) {
            next.disabled = state.index >= maxIndex;
            next.hidden = !canMove;
        }

        Array.from(state.dots.children).forEach((dot, index) => {

            dot.classList.toggle(
                "is-active",
                index === state.index
            );

            dot.setAttribute(
                "aria-current",
                index === state.index ? "true" : "false"
            );
        });

        state.dots.hidden = !canMove;
    }

    /* ---------- スライド移動 ---------- */

    function moveSlider(category, direction) {

        const state = galleryStates[category];

        if (!state) return;

        const maxIndex = getMaxIndex(category);

        state.index = Math.max(
            0,
            Math.min(maxIndex, state.index + direction)
        );

        updateSlider(category);
    }

    /* ---------- ライトボックス表示 ---------- */

    function openLightbox(category, index) {

        const items = getItems(category);

        if (!galleryLightbox || !items[index]) return;

        previousFocus = document.activeElement;

        currentCategory = category;
        currentImageIndex = index;

        updateLightbox();

        galleryLightbox.classList.add("is-open");

        galleryLightbox.setAttribute(
            "aria-hidden",
            "false"
        );

        document.body.classList.add("gallery-lightbox-open");

        lightboxClose?.focus();
    }

    /* ---------- ライトボックス更新 ---------- */

    function updateLightbox() {

        const items = getItems(currentCategory);
        const item = items[currentImageIndex];

        if (!item || !lightboxImage) return;

        lightboxImage.alt =
            item.alt || "Buddy's Jazz Choriの写真";

        lightboxImage.src =
            new URL(item.src, document.baseURI).href;

        if (lightboxCaption) {
            lightboxCaption.textContent = item.caption || "";
        }

        const hasMultiple = items.length > 1;

        if (lightboxPrev) {
            lightboxPrev.hidden = !hasMultiple;
        }

        if (lightboxNext) {
            lightboxNext.hidden = !hasMultiple;
        }
    }

    /* ---------- ライトボックス終了 ---------- */

    function closeLightbox() {

        if (!galleryLightbox) return;

        galleryLightbox.classList.remove("is-open");

        galleryLightbox.setAttribute(
            "aria-hidden",
            "true"
        );

        document.body.classList.remove("gallery-lightbox-open");

        if (lightboxImage) {
            lightboxImage.src = "";
        }

        if (
            previousFocus &&
            typeof previousFocus.focus === "function"
        ) {
            previousFocus.focus();
        }
    }

    /* ---------- 拡大写真の移動 ---------- */

    function moveLightbox(direction) {

        const items = getItems(currentCategory);

        if (items.length <= 1) return;

        currentImageIndex =
            (currentImageIndex + direction + items.length) %
            items.length;

        updateLightbox();
    }

    /* ---------- ボタン操作 ---------- */

    lightboxClose?.addEventListener(
        "click",
        closeLightbox
    );

    lightboxPrev?.addEventListener("click", () => {
        moveLightbox(-1);
    });

    lightboxNext?.addEventListener("click", () => {
        moveLightbox(1);
    });

    galleryLightbox?.addEventListener("click", (event) => {

        if (event.target === galleryLightbox) {
            closeLightbox();
        }
    });

    /* ---------- キーボード操作 ---------- */

    document.addEventListener("keydown", (event) => {

        if (!galleryLightbox?.classList.contains("is-open")) {
            return;
        }

        if (event.key === "Escape") {
            closeLightbox();
        }

        if (event.key === "ArrowLeft") {
            moveLightbox(-1);
        }

        if (event.key === "ArrowRight") {
            moveLightbox(1);
        }
    });

    /* ---------- スマホ・タブレットのスワイプ ---------- */

    galleryLightbox?.addEventListener(
        "touchstart",
        (event) => {
            touchStartX = event.changedTouches[0].screenX;
        },
        { passive: true }
    );

    galleryLightbox?.addEventListener(
        "touchend",
        (event) => {

            const touchEndX = event.changedTouches[0].screenX;
            const difference = touchEndX - touchStartX;

            if (Math.abs(difference) < 50) return;

            moveLightbox(difference > 0 ? -1 : 1);
        },
        { passive: true }
    );

    /* ---------- 初期表示 ---------- */

    categories.forEach(renderGallery);

    /* ---------- 画面サイズ変更 ---------- */

    window.addEventListener("resize", () => {

        clearTimeout(resizeTimer);

        resizeTimer = setTimeout(() => {

            categories.forEach(updateSlider);

        }, 150);
    });

});

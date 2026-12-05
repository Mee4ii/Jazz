
/* ========================================
   Buddy's Jazz Choir
   Main JavaScript
======================================== */

document.addEventListener("DOMContentLoaded", () => {
    const body = document.body;

    /* ========================================
       募集関連の設定
       true  = ON（表示・受付する）
       false = OFF（非表示・受付しない）
    ======================================== */

    const recruitmentSettings = {
        trialOpen: true,
        memberRecruiting: true,
        guidelinesVisible: true,
        applicationFormVisible: true
    };

    /*
     * Formspreeの送信先URL
     * 受信先メールアドレスはFormspree側で設定します。
     */
    const formspreeEndpoint = "https://formspree.io/f/myejgrdv";


    /* ========================================
       Recruitment Display
    ======================================== */

    function updateRecruitmentDisplay() {
        const trialOpen = document.getElementById("trialOpen");
        const trialClosed = document.getElementById("trialClosed");
        const memberOpen = document.getElementById("memberOpen");
        const memberClosed = document.getElementById("memberClosed");

        const guidelines = document.getElementById("recruitmentGuidelines");

        const applicationArea = document.getElementById("applicationArea");
        const applicationUnavailable = document.getElementById("applicationUnavailable");

        if (trialOpen && trialClosed) {
            trialOpen.hidden = !recruitmentSettings.trialOpen;
            trialClosed.hidden = recruitmentSettings.trialOpen;
        }

        if (memberOpen && memberClosed) {
            memberOpen.hidden = !recruitmentSettings.memberRecruiting;
            memberClosed.hidden = recruitmentSettings.memberRecruiting;
        }

        if (guidelines) {
            guidelines.hidden = !recruitmentSettings.guidelinesVisible;
        }

        const isRecruiting =
            recruitmentSettings.trialOpen ||
            recruitmentSettings.memberRecruiting;

        if (applicationArea) {
            applicationArea.hidden =
                !recruitmentSettings.applicationFormVisible || !isRecruiting;
        }

        if (applicationUnavailable) {
            applicationUnavailable.hidden =
                !recruitmentSettings.applicationFormVisible || isRecruiting;
        }

        updateApplicationOptions();
    }


    /* ========================================
       Application Options
    ======================================== */

    function updateApplicationOptions() {
        const applicationType = document.getElementById("applicationType");

        if (!applicationType) return;

        const trialOption = applicationType.querySelector(
            'option[value="見学体験の申し込み"]'
        );

        const memberOption = applicationType.querySelector(
            'option[value="メンバー募集について"]'
        );

        if (trialOption) {
            trialOption.disabled = !recruitmentSettings.trialOpen;
        }

        if (memberOption) {
            memberOption.disabled = !recruitmentSettings.memberRecruiting;
        }
    }

    updateRecruitmentDisplay();


    /* ========================================
       Application Form
    ======================================== */

    const applicationForm = document.getElementById("applicationForm");
    const formStatus = document.getElementById("formStatus");

    const formSubmit = applicationForm
        ? applicationForm.querySelector('button[type="submit"]')
        : null;

    if (applicationForm) {

        applicationForm.action = formspreeEndpoint;

        applicationForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            const isRecruiting =
                recruitmentSettings.trialOpen ||
                recruitmentSettings.memberRecruiting;

            if (!recruitmentSettings.applicationFormVisible) {
                if (formStatus) {
                    formStatus.textContent =
                        "現在、応募フォームは利用できません。";
                }
                return;
            }

            if (!isRecruiting) {
                if (formStatus) {
                    formStatus.textContent =
                        "現在、応募受付を休止しています。";
                }
                return;
            }

            if (formSubmit) {
                formSubmit.disabled = true;
                formSubmit.textContent = "送信しています...";
            }

            if (formStatus) {
                formStatus.textContent = "";
            }

            try {
                const response = await fetch(formspreeEndpoint, {
                    method: "POST",
                    body: new FormData(applicationForm),
                    headers: {
                        Accept: "application/json"
                    }
                });

                if (!response.ok) {
                    throw new Error("送信に失敗しました。");
                }

                applicationForm.reset();

                if (formStatus) {
                    formStatus.textContent =
                        "お問い合わせを送信しました。ありがとうございます。";
                }

            } catch (error) {
                if (formStatus) {
                    formStatus.textContent =
                        "送信できませんでした。時間をおいて再度お試しください。";
                }

            } finally {
                if (formSubmit) {
                    formSubmit.disabled = false;
                    formSubmit.textContent = "送信内容を確認して送信";
                }
            }
        });
    }


    /* ========================================
       Gallery Slider
       PC 3枚 / Tablet 2枚 / Mobile 1枚
    ======================================== */

    const gallerySliders = document.querySelectorAll(
        "[data-gallery-slider]"
    );

    const galleryInstances = [];

    gallerySliders.forEach((slider) => {
        const viewport = slider.querySelector(".gallery-viewport");
        const track = slider.querySelector(".gallery-track");
        const slides = Array.from(
            slider.querySelectorAll(".gallery-item")
        );

        const prevButton = slider.querySelector(".gallery-prev");
        const nextButton = slider.querySelector(".gallery-next");
        const dotsContainer = slider.querySelector(".gallery-dots");

        if (!viewport || !track || slides.length === 0) return;

        let currentIndex = 0;
        let visibleCount = 3;
        let slideWidth = 0;
        let maxIndex = 0;

        const instance = {
            slider,
            slides,
            get currentIndex() {
                return currentIndex;
            },
            showSlide
        };

        galleryInstances.push(instance);

        function getVisibleCount() {
            if (window.innerWidth <= 600) {
                return 1;
            }

            if (window.innerWidth <= 900) {
                return 2;
            }

            return 3;
        }

        function createDots() {
            if (!dotsContainer) return;

            dotsContainer.innerHTML = "";

            const pageCount = maxIndex + 1;

            for (let i = 0; i < pageCount; i++) {
                const dot = document.createElement("button");

                dot.type = "button";
                dot.className = "gallery-dot";
                dot.setAttribute("aria-label", `${i + 1}ページ目を表示`);

                dot.addEventListener("click", () => {
                    showSlide(i);
                });

                dotsContainer.appendChild(dot);
            }
        }

        function updateControls() {
            if (prevButton) {
                prevButton.disabled = currentIndex <= 0;
            }

            if (nextButton) {
                nextButton.disabled = currentIndex >= maxIndex;
            }

            if (dotsContainer) {
                const dots = dotsContainer.querySelectorAll(".gallery-dot");

                dots.forEach((dot, index) => {
                    dot.classList.toggle(
                        "is-active",
                        index === currentIndex
                    );
                });
            }

            slider.classList.toggle(
                "is-static",
                slides.length <= visibleCount
            );
        }

        function showSlide(index) {
            currentIndex = Math.max(
                0,
                Math.min(index, maxIndex)
            );

            track.style.transform =
                `translate3d(-${currentIndex * slideWidth}px, 0, 0)`;

            updateControls();
        }

        function updateSlider() {
            visibleCount = getVisibleCount();

            const viewportWidth = viewport.clientWidth;

            slideWidth = viewportWidth / visibleCount;

            maxIndex = Math.max(
                0,
                slides.length - visibleCount
            );

            slides.forEach((slide) => {
                slide.style.flex = `0 0 ${slideWidth}px`;
                slide.style.width = `${slideWidth}px`;
            });

            currentIndex = Math.min(currentIndex, maxIndex);

            createDots();
            showSlide(currentIndex);
        }

        if (prevButton) {
            prevButton.addEventListener("click", () => {
                showSlide(currentIndex - 1);
            });
        }

        if (nextButton) {
            nextButton.addEventListener("click", () => {
                showSlide(currentIndex + 1);
            });
        }

        let touchStartX = 0;
        let touchStartY = 0;
        let isTouching = false;

        viewport.addEventListener("touchstart", (event) => {
            if (!event.touches || event.touches.length !== 1) return;

            touchStartX = event.touches[0].clientX;
            touchStartY = event.touches[0].clientY;
            isTouching = true;
        }, { passive: true });

        viewport.addEventListener("touchend", (event) => {
            if (!isTouching || !event.changedTouches.length) return;

            const touchEndX = event.changedTouches[0].clientX;
            const touchEndY = event.changedTouches[0].clientY;

            const diffX = touchStartX - touchEndX;
            const diffY = touchStartY - touchEndY;

            if (
                Math.abs(diffX) > 45 &&
                Math.abs(diffX) > Math.abs(diffY)
            ) {
                if (diffX > 0) {
                    showSlide(currentIndex + 1);
                } else {
                    showSlide(currentIndex - 1);
                }
            }

            isTouching = false;
        }, { passive: true });

        viewport.addEventListener("touchcancel", () => {
            isTouching = false;
        });

        updateSlider();

        let resizeTimer;

        window.addEventListener("resize", () => {
            clearTimeout(resizeTimer);

            resizeTimer = setTimeout(() => {
                updateSlider();
            }, 120);
        });
    });


    /* ========================================
       Gallery Lightbox
       写真の拡大表示
    ======================================== */

    const lightbox = document.getElementById("galleryLightbox");

    if (lightbox) {
        const lightboxImage = lightbox.querySelector(".lightbox-image");
        const lightboxCaption = lightbox.querySelector(".lightbox-caption");
        const closeButton = lightbox.querySelector(".lightbox-close");
        const prevButton = lightbox.querySelector(".lightbox-prev");
        const nextButton = lightbox.querySelector(".lightbox-next");

        let activeGallery = null;
        let activeImageIndex = 0;

        function showLightboxImage(index) {
            if (!activeGallery) return;

            const images = activeGallery.slides
                .map((slide) => slide.querySelector("img"))
                .filter(Boolean);

            if (images.length === 0) return;

            activeImageIndex = (
                index + images.length
            ) % images.length;

            const selectedImage = images[activeImageIndex];

            lightboxImage.src =
                selectedImage.currentSrc || selectedImage.src;

            lightboxImage.alt = selectedImage.alt || "";

            if (lightboxCaption) {
                lightboxCaption.textContent =
                    selectedImage.alt || "";
            }

            if (prevButton) {
                prevButton.hidden = images.length <= 1;
            }

            if (nextButton) {
                nextButton.hidden = images.length <= 1;
            }
        }

        function openLightbox(gallery, index) {
            activeGallery = gallery;

            showLightboxImage(index);

            lightbox.classList.add("is-open");
            lightbox.setAttribute("aria-hidden", "false");

            body.classList.add("lightbox-open");

            if (closeButton) {
                closeButton.focus();
            }
        }

        function closeLightbox() {
            if (!lightbox.classList.contains("is-open")) return;

            lightbox.classList.remove("is-open");
            lightbox.setAttribute("aria-hidden", "true");

            body.classList.remove("lightbox-open");

            if (lightboxImage) {
                lightboxImage.removeAttribute("src");
            }

            activeGallery = null;
        }

        galleryInstances.forEach((gallery) => {
            gallery.slides.forEach((slide, index) => {
                const image = slide.querySelector("img");

                if (!image) return;

                image.addEventListener("click", () => {
                    openLightbox(gallery, index);
                });
            });
        });

        if (prevButton) {
            prevButton.addEventListener("click", () => {
                if (!activeGallery) return;

                showLightboxImage(activeImageIndex - 1);
            });
        }

        if (nextButton) {
            nextButton.addEventListener("click", () => {
                if (!activeGallery) return;

                showLightboxImage(activeImageIndex + 1);
            });
        }

        if (closeButton) {
            closeButton.addEventListener("click", closeLightbox);
        }

        lightbox.addEventListener("click", (event) => {
            if (event.target === lightbox) {
                closeLightbox();
            }
        });

        document.addEventListener("keydown", (event) => {
            if (!lightbox.classList.contains("is-open")) return;

            if (event.key === "Escape") {
                closeLightbox();
            }

            if (event.key === "ArrowLeft") {
                if (activeGallery) {
                    showLightboxImage(activeImageIndex - 1);
                }
            }

            if (event.key === "ArrowRight") {
                if (activeGallery) {
                    showLightboxImage(activeImageIndex + 1);
                }
            }
        });
    }


    /* ========================================
       Mobile Navigation
    ======================================== */

    const menuToggle = document.getElementById("menuToggle");
    const nav = document.getElementById("nav");

    function openMenu() {
        if (!menuToggle || !nav) return;

        nav.classList.add("active");
        menuToggle.classList.add("active");
        menuToggle.setAttribute("aria-expanded", "true");
        menuToggle.setAttribute("aria-label", "メニューを閉じる");
        body.classList.add("menu-open");
    }

    function closeMenu() {
        if (!menuToggle || !nav) return;

        nav.classList.remove("active");
        menuToggle.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "メニューを開く");
        body.classList.remove("menu-open");
    }

    if (menuToggle && nav) {
        menuToggle.addEventListener("click", () => {
            const isOpen =
                menuToggle.getAttribute("aria-expanded") === "true";

            if (isOpen) {
                closeMenu();
            } else {
                openMenu();
            }
        });

        nav.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", closeMenu);
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                closeMenu();
            }
        });

        document.addEventListener("click", (event) => {
            const clickedInsideMenu = nav.contains(event.target);
            const clickedToggle = menuToggle.contains(event.target);

            if (!clickedInsideMenu && !clickedToggle) {
                closeMenu();
            }
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > 780) {
                closeMenu();
            }
        });
    }


    /* ========================================
       Smooth Scroll
    ======================================== */

    const anchorLinks = document.querySelectorAll('a[href^="#"]');

    anchorLinks.forEach((link) => {
        link.addEventListener("click", (event) => {
            const href = link.getAttribute("href");

            if (!href || href === "#") return;

            const target = document.getElementById(href.slice(1));

            if (!target) return;

            event.preventDefault();

            const prefersReducedMotion = window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches;

            target.scrollIntoView({
                behavior: prefersReducedMotion ? "auto" : "smooth",
                block: "start"
            });

            closeMenu();
        });
    });


    /* ========================================
       Header Scroll Effect
    ======================================== */

    const header = document.querySelector(".header");

    function updateHeader() {
        if (!header) return;

        if (window.scrollY > 50) {
            header.classList.add("is-scrolled");
        } else {
            header.classList.remove("is-scrolled");
        }
    }

    updateHeader();

    window.addEventListener("scroll", updateHeader, {
        passive: true
    });


    /* ========================================
       Back To Top
    ======================================== */

    const backToTop = document.getElementById("backToTop");

    function updateBackToTop() {
        if (!backToTop) return;

        if (window.scrollY > 400) {
            backToTop.classList.add("show");
        } else {
            backToTop.classList.remove("show");
        }
    }

    if (backToTop) {
        updateBackToTop();

        window.addEventListener("scroll", updateBackToTop, {
            passive: true
        });

        backToTop.addEventListener("click", () => {
            const prefersReducedMotion = window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches;

            window.scrollTo({
                top: 0,
                behavior: prefersReducedMotion ? "auto" : "smooth"
            });
        });
    }


    /* ========================================
       Current Year
    ======================================== */

    const currentYear = document.getElementById("currentYear");

    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

});

/* ========================================
   Buddy's Jazz Choir
   Main JavaScript
======================================== */

document.addEventListener("DOMContentLoaded", () => {
    const body = document.body;

    /* ========================================
       募集関連の設定
       true  = ON（表示・受付する）
       false = OFF（非表示・受付しない）
    ======================================== */

    const recruitmentSettings = {
        trialOpen: true,
        memberRecruiting: true,
        guidelinesVisible: true,
        applicationFormVisible: true
    };

    /*
     * Formspreeの送信先URL
     * 受信先メールアドレスはFormspree側で設定します。
     */
    const formspreeEndpoint = "https://formspree.io/f/myejgrdv";


    /* ========================================
       Recruitment Display
    ======================================== */

    function updateRecruitmentDisplay() {
        const trialOpen = document.getElementById("trialOpen");
        const trialClosed = document.getElementById("trialClosed");
        const memberOpen = document.getElementById("memberOpen");
        const memberClosed = document.getElementById("memberClosed");

        const guidelines = document.getElementById("recruitmentGuidelines");

        const applicationArea = document.getElementById("applicationArea");
        const applicationUnavailable = document.getElementById("applicationUnavailable");

        if (trialOpen && trialClosed) {
            trialOpen.hidden = !recruitmentSettings.trialOpen;
            trialClosed.hidden = recruitmentSettings.trialOpen;
        }

        if (memberOpen && memberClosed) {
            memberOpen.hidden = !recruitmentSettings.memberRecruiting;
            memberClosed.hidden = recruitmentSettings.memberRecruiting;
        }

        if (guidelines) {
            guidelines.hidden = !recruitmentSettings.guidelinesVisible;
        }

        const isRecruiting =
            recruitmentSettings.trialOpen ||
            recruitmentSettings.memberRecruiting;

        if (applicationArea) {
            applicationArea.hidden =
                !recruitmentSettings.applicationFormVisible || !isRecruiting;
        }

        if (applicationUnavailable) {
            applicationUnavailable.hidden =
                !recruitmentSettings.applicationFormVisible || isRecruiting;
        }

        updateApplicationOptions();
    }


    /* ========================================
       Application Options
    ======================================== */

    function updateApplicationOptions() {
        const applicationType = document.getElementById("applicationType");

        if (!applicationType) return;

        const trialOption = applicationType.querySelector(
            'option[value="見学体験の申し込み"]'
        );

        const memberOption = applicationType.querySelector(
            'option[value="メンバー募集について"]'
        );

        if (trialOption) {
            trialOption.disabled = !recruitmentSettings.trialOpen;
        }

        if (memberOption) {
            memberOption.disabled = !recruitmentSettings.memberRecruiting;
        }
    }

    updateRecruitmentDisplay();


    /* ========================================
       Application Form
    ======================================== */

    const applicationForm = document.getElementById("applicationForm");
    const formStatus = document.getElementById("formStatus");

    const formSubmit = applicationForm
        ? applicationForm.querySelector('button[type="submit"]')
        : null;

    if (applicationForm) {

        applicationForm.action = formspreeEndpoint;

        applicationForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            const isRecruiting =
                recruitmentSettings.trialOpen ||
                recruitmentSettings.memberRecruiting;

            if (!recruitmentSettings.applicationFormVisible) {
                if (formStatus) {
                    formStatus.textContent =
                        "現在、応募フォームは利用できません。";
                }
                return;
            }

            if (!isRecruiting) {
                if (formStatus) {
                    formStatus.textContent =
                        "現在、応募受付を休止しています。";
                }
                return;
            }

            if (formSubmit) {
                formSubmit.disabled = true;
                formSubmit.textContent = "送信しています...";
            }

            if (formStatus) {
                formStatus.textContent = "";
            }

            try {
                const response = await fetch(formspreeEndpoint, {
                    method: "POST",
                    body: new FormData(applicationForm),
                    headers: {
                        Accept: "application/json"
                    }
                });

                if (!response.ok) {
                    throw new Error("送信に失敗しました。");
                }

                applicationForm.reset();

                if (formStatus) {
                    formStatus.textContent =
                        "お問い合わせを送信しました。ありがとうございます。";
                }

            } catch (error) {
                if (formStatus) {
                    formStatus.textContent =
                        "送信できませんでした。時間をおいて再度お試しください。";
                }

            } finally {
                if (formSubmit) {
                    formSubmit.disabled = false;
                    formSubmit.textContent = "送信内容を確認して送信";
                }
            }
        });
    }


    /* ========================================
       Gallery Slider
       PC 3枚 / Tablet 2枚 / Mobile 1枚
    ======================================== */

    const gallerySliders = document.querySelectorAll(
        "[data-gallery-slider]"
    );

    const galleryInstances = [];

    gallerySliders.forEach((slider) => {
        const viewport = slider.querySelector(".gallery-viewport");
        const track = slider.querySelector(".gallery-track");
        const slides = Array.from(
            slider.querySelectorAll(".gallery-item")
        );

        const prevButton = slider.querySelector(".gallery-prev");
        const nextButton = slider.querySelector(".gallery-next");
        const dotsContainer = slider.querySelector(".gallery-dots");

        if (!viewport || !track || slides.length === 0) return;

        let currentIndex = 0;
        let visibleCount = 3;
        let slideWidth = 0;
        let maxIndex = 0;

        const instance = {
            slider,
            slides,
            get currentIndex() {
                return currentIndex;
            },
            showSlide
        };

        galleryInstances.push(instance);

        function getVisibleCount() {
            if (window.innerWidth <= 600) {
                return 1;
            }

            if (window.innerWidth <= 900) {
                return 2;
            }

            return 3;
        }

        function createDots() {
            if (!dotsContainer) return;

            dotsContainer.innerHTML = "";

            const pageCount = maxIndex + 1;

            for (let i = 0; i < pageCount; i++) {
                const dot = document.createElement("button");

                dot.type = "button";
                dot.className = "gallery-dot";
                dot.setAttribute("aria-label", `${i + 1}ページ目を表示`);

                dot.addEventListener("click", () => {
                    showSlide(i);
                });

                dotsContainer.appendChild(dot);
            }
        }

        function updateControls() {
            if (prevButton) {
                prevButton.disabled = currentIndex <= 0;
            }

            if (nextButton) {
                nextButton.disabled = currentIndex >= maxIndex;
            }

            if (dotsContainer) {
                const dots = dotsContainer.querySelectorAll(".gallery-dot");

                dots.forEach((dot, index) => {
                    dot.classList.toggle(
                        "is-active",
                        index === currentIndex
                    );
                });
            }

            slider.classList.toggle(
                "is-static",
                slides.length <= visibleCount
            );
        }

        function showSlide(index) {
            currentIndex = Math.max(
                0,
                Math.min(index, maxIndex)
            );

            track.style.transform =
                `translate3d(-${currentIndex * slideWidth}px, 0, 0)`;

            updateControls();
        }

        function updateSlider() {
            visibleCount = getVisibleCount();

            const viewportWidth = viewport.clientWidth;

            slideWidth = viewportWidth / visibleCount;

            maxIndex = Math.max(
                0,
                slides.length - visibleCount
            );

            slides.forEach((slide) => {
                slide.style.flex = `0 0 ${slideWidth}px`;
                slide.style.width = `${slideWidth}px`;
            });

            currentIndex = Math.min(currentIndex, maxIndex);

            createDots();
            showSlide(currentIndex);
        }

        if (prevButton) {
            prevButton.addEventListener("click", () => {
                showSlide(currentIndex - 1);
            });
        }

        if (nextButton) {
            nextButton.addEventListener("click", () => {
                showSlide(currentIndex + 1);
            });
        }

        let touchStartX = 0;
        let touchStartY = 0;
        let isTouching = false;

        viewport.addEventListener("touchstart", (event) => {
            if (!event.touches || event.touches.length !== 1) return;

            touchStartX = event.touches[0].clientX;
            touchStartY = event.touches[0].clientY;
            isTouching = true;
        }, { passive: true });

        viewport.addEventListener("touchend", (event) => {
            if (!isTouching || !event.changedTouches.length) return;

            const touchEndX = event.changedTouches[0].clientX;
            const touchEndY = event.changedTouches[0].clientY;

            const diffX = touchStartX - touchEndX;
            const diffY = touchStartY - touchEndY;

            if (
                Math.abs(diffX) > 45 &&
                Math.abs(diffX) > Math.abs(diffY)
            ) {
                if (diffX > 0) {
                    showSlide(currentIndex + 1);
                } else {
                    showSlide(currentIndex - 1);
                }
            }

            isTouching = false;
        }, { passive: true });

        viewport.addEventListener("touchcancel", () => {
            isTouching = false;
        });

        updateSlider();

        let resizeTimer;

        window.addEventListener("resize", () => {
            clearTimeout(resizeTimer);

            resizeTimer = setTimeout(() => {
                updateSlider();
            }, 120);
        });
    });


    /* ========================================
       Gallery Lightbox
       写真の拡大表示
    ======================================== */

    const lightbox = document.getElementById("galleryLightbox");

    if (lightbox) {
        const lightboxImage = lightbox.querySelector(".lightbox-image");
        const lightboxCaption = lightbox.querySelector(".lightbox-caption");
        const closeButton = lightbox.querySelector(".lightbox-close");
        const prevButton = lightbox.querySelector(".lightbox-prev");
        const nextButton = lightbox.querySelector(".lightbox-next");

        let activeGallery = null;
        let activeImageIndex = 0;

        function showLightboxImage(index) {
            if (!activeGallery) return;

            const images = activeGallery.slides
                .map((slide) => slide.querySelector("img"))
                .filter(Boolean);

            if (images.length === 0) return;

            activeImageIndex = (
                index + images.length
            ) % images.length;

            const selectedImage = images[activeImageIndex];

            lightboxImage.src =
                selectedImage.currentSrc || selectedImage.src;

            lightboxImage.alt = selectedImage.alt || "";

            if (lightboxCaption) {
                lightboxCaption.textContent =
                    selectedImage.alt || "";
            }

            if (prevButton) {
                prevButton.hidden = images.length <= 1;
            }

            if (nextButton) {
                nextButton.hidden = images.length <= 1;
            }
        }

        function openLightbox(gallery, index) {
            activeGallery = gallery;

            showLightboxImage(index);

            lightbox.classList.add("is-open");
            lightbox.setAttribute("aria-hidden", "false");

            body.classList.add("lightbox-open");

            if (closeButton) {
                closeButton.focus();
            }
        }

        function closeLightbox() {
            if (!lightbox.classList.contains("is-open")) return;

            lightbox.classList.remove("is-open");
            lightbox.setAttribute("aria-hidden", "true");

            body.classList.remove("lightbox-open");

            if (lightboxImage) {
                lightboxImage.removeAttribute("src");
            }

            activeGallery = null;
        }

        galleryInstances.forEach((gallery) => {
            gallery.slides.forEach((slide, index) => {
                const image = slide.querySelector("img");

                if (!image) return;

                image.addEventListener("click", () => {
                    openLightbox(gallery, index);
                });
            });
        });

        if (prevButton) {
            prevButton.addEventListener("click", () => {
                if (!activeGallery) return;

                showLightboxImage(activeImageIndex - 1);
            });
        }

        if (nextButton) {
            nextButton.addEventListener("click", () => {
                if (!activeGallery) return;

                showLightboxImage(activeImageIndex + 1);
            });
        }

        if (closeButton) {
            closeButton.addEventListener("click", closeLightbox);
        }

        lightbox.addEventListener("click", (event) => {
            if (event.target === lightbox) {
                closeLightbox();
            }
        });

        document.addEventListener("keydown", (event) => {
            if (!lightbox.classList.contains("is-open")) return;

            if (event.key === "Escape") {
                closeLightbox();
            }

            if (event.key === "ArrowLeft") {
                if (activeGallery) {
                    showLightboxImage(activeImageIndex - 1);
                }
            }

            if (event.key === "ArrowRight") {
                if (activeGallery) {
                    showLightboxImage(activeImageIndex + 1);
                }
            }
        });
    }


    /* ========================================
       Mobile Navigation
    ======================================== */

    const menuToggle = document.getElementById("menuToggle");
    const nav = document.getElementById("nav");

    function openMenu() {
        if (!menuToggle || !nav) return;

        nav.classList.add("active");
        menuToggle.classList.add("active");
        menuToggle.setAttribute("aria-expanded", "true");
        menuToggle.setAttribute("aria-label", "メニューを閉じる");
        body.classList.add("menu-open");
    }

    function closeMenu() {
        if (!menuToggle || !nav) return;

        nav.classList.remove("active");
        menuToggle.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "メニューを開く");
        body.classList.remove("menu-open");
    }

    if (menuToggle && nav) {
        menuToggle.addEventListener("click", () => {
            const isOpen =
                menuToggle.getAttribute("aria-expanded") === "true";

            if (isOpen) {
                closeMenu();
            } else {
                openMenu();
            }
        });

        nav.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", closeMenu);
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                closeMenu();
            }
        });

        document.addEventListener("click", (event) => {
            const clickedInsideMenu = nav.contains(event.target);
            const clickedToggle = menuToggle.contains(event.target);

            if (!clickedInsideMenu && !clickedToggle) {
                closeMenu();
            }
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > 780) {
                closeMenu();
            }
        });
    }


    /* ========================================
       Smooth Scroll
    ======================================== */

    const anchorLinks = document.querySelectorAll('a[href^="#"]');

    anchorLinks.forEach((link) => {
        link.addEventListener("click", (event) => {
            const href = link.getAttribute("href");

            if (!href || href === "#") return;

            const target = document.getElementById(href.slice(1));

            if (!target) return;

            event.preventDefault();

            const prefersReducedMotion = window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches;

            target.scrollIntoView({
                behavior: prefersReducedMotion ? "auto" : "smooth",
                block: "start"
            });

            closeMenu();
        });
    });


    /* ========================================
       Header Scroll Effect
    ======================================== */

    const header = document.querySelector(".header");

    function updateHeader() {
        if (!header) return;

        if (window.scrollY > 50) {
            header.classList.add("is-scrolled");
        } else {
            header.classList.remove("is-scrolled");
        }
    }

    updateHeader();

    window.addEventListener("scroll", updateHeader, {
        passive: true
    });


    /* ========================================
       Back To Top
    ======================================== */

    const backToTop = document.getElementById("backToTop");

    function updateBackToTop() {
        if (!backToTop) return;

        if (window.scrollY > 400) {
            backToTop.classList.add("show");
        } else {
            backToTop.classList.remove("show");
        }
    }

    if (backToTop) {
        updateBackToTop();

        window.addEventListener("scroll", updateBackToTop, {
            passive: true
        });

        backToTop.addEventListener("click", () => {
            const prefersReducedMotion = window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches;

            window.scrollTo({
                top: 0,
                behavior: prefersReducedMotion ? "auto" : "smooth"
            });
        });
    }


    /* ========================================
       Current Year
    ======================================== */

    const currentYear = document.getElementById("currentYear");

    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

});

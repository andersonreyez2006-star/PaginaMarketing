const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector("#site-nav");
const editToggle = document.querySelector(".edit-toggle");
const editStatus = document.querySelector(".edit-status");
const editableElements = document.querySelectorAll("[data-editable]");
const storagePrefix = "ryr-site-content:";
let editMode = false;
let statusTimer;

function showStatus(message) {
    editStatus.textContent = message;
    editStatus.classList.add("is-visible");
    window.clearTimeout(statusTimer);
    statusTimer = window.setTimeout(() => {
        editStatus.classList.remove("is-visible");
    }, 3200);
}

function loadSavedContent() {
    try {
        editableElements.forEach((element) => {
            const savedText = window.localStorage.getItem(`${storagePrefix}${element.dataset.editable}`);
            if (savedText !== null) {
                element.textContent = savedText;
            }
        });
    } catch (error) {
        showStatus("No se pudo leer el contenido guardado en este navegador.");
    }
}

function setEditMode(enabled) {
    editMode = enabled;
    editableElements.forEach((element) => {
        element.contentEditable = String(enabled);
        element.spellcheck = enabled;
    });
    editToggle.setAttribute("aria-pressed", String(enabled));
    editToggle.textContent = enabled ? "Terminar edición" : "Editar contenido";
    showStatus(enabled
        ? "Modo de edición activado. Haz clic en cualquier texto marcado para cambiarlo."
        : "Edición finalizada. Tus cambios quedan guardados en este navegador.");
}

if (menuToggle && siteNav) {
    menuToggle.addEventListener("click", () => {
        const isOpen = siteNav.classList.toggle("is-open");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    siteNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            siteNav.classList.remove("is-open");
            menuToggle.setAttribute("aria-expanded", "false");
        });
    });
}

if (editToggle) {
    editToggle.addEventListener("click", () => setEditMode(!editMode));
}

editableElements.forEach((element) => {
    element.addEventListener("input", () => {
        if (!editMode) {
            return;
        }

        try {
            window.localStorage.setItem(
                `${storagePrefix}${element.dataset.editable}`,
                element.innerText
            );
        } catch (error) {
            showStatus("No se pudieron guardar los cambios en este navegador.");
        }
    });
});

loadSavedContent();

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!prefersReducedMotion) {
    const revealTargets = document.querySelectorAll(
        ".section-heading, .intro-copy, .experience, .purpose-card, .section-title, " +
        ".service-card, .requirements-intro, .accordion, .extra-copy, .add-info-card, " +
        ".closing h2, .closing .button"
    );

    revealTargets.forEach((element, index) => {
        element.classList.add("reveal");
        element.style.setProperty("--reveal-delay", `${(index % 3) * 90}ms`);
    });

    if ("IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.12,
            rootMargin: "0px 0px -40px"
        });

        revealTargets.forEach((element) => revealObserver.observe(element));
    } else {
        revealTargets.forEach((element) => element.classList.add("is-visible"));
    }
}

const campaignCarousel = document.querySelector(".campaign-carousel");

if (campaignCarousel) {
    const campaignTrack = campaignCarousel.querySelector(".campaign-track");
    const campaignSet = campaignCarousel.querySelector(".campaign-set");
    const playButton = campaignCarousel.querySelector(".campaign-play");
    const duplicateSet = campaignSet.cloneNode(true);
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let userPaused = reducedMotionQuery.matches;

    duplicateSet.setAttribute("aria-hidden", "true");
    duplicateSet.querySelectorAll("img").forEach((image) => {
        image.alt = "";
    });
    campaignTrack.append(duplicateSet);

    function updateMarqueeSpeed() {
        const setWidth = campaignSet.getBoundingClientRect().width;
        if (setWidth > 0) {
            campaignTrack.style.setProperty("--campaign-duration", `${setWidth / 24}s`);
        }
    }

    function updatePauseState() {
        campaignCarousel.classList.toggle("is-user-paused", userPaused);
        playButton.setAttribute("aria-pressed", String(userPaused));
        playButton.setAttribute("aria-label", userPaused ? "Reanudar carrusel" : "Pausar carrusel");
        playButton.textContent = userPaused ? "▶" : "Ⅱ";
    }

    playButton.disabled = prefersReducedMotion;
    playButton.addEventListener("click", () => {
        userPaused = !userPaused;
        campaignCarousel.classList.remove("is-focus-paused");
        updatePauseState();
    });
    campaignCarousel.addEventListener("focusin", () => {
        campaignCarousel.classList.add("is-focus-paused");
    });
    campaignCarousel.addEventListener("focusout", (event) => {
        if (!campaignCarousel.contains(event.relatedTarget)) {
            campaignCarousel.classList.remove("is-focus-paused");
        }
    });
    playButton.disabled = reducedMotionQuery.matches;
    updatePauseState();
    updateMarqueeSpeed();
    window.addEventListener("resize", updateMarqueeSpeed);
}

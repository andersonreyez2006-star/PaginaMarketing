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

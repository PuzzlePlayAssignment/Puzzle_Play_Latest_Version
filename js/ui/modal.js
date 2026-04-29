/* =========================================
   MODAL.JS
   Reusable modal helper functions
========================================= */

export function openModal(modalId) {
    const modal = getModal(modalId);

    if (!modal) return;

    modal.classList.add("active");
}

export function closeModal(modalId) {
    const modal = getModal(modalId);

    if (!modal) return;

    modal.classList.remove("active");
}

export function toggleModal(modalId) {
    const modal = getModal(modalId);

    if (!modal) return;

    modal.classList.toggle("active");
}

export function closeAllModals() {
    document.querySelectorAll(".modal.active").forEach(modal => {
        modal.classList.remove("active");
    });
}

export function initModalSystem() {
    document.querySelectorAll(".modal").forEach(modal => {
        modal.addEventListener("click", event => {
            if (event.target === modal) {
                modal.classList.remove("active");
            }
        });
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeAllModals();
        }
    });
}

function getModal(modalId) {
    if (!modalId) return null;

    return document.getElementById(modalId);
}
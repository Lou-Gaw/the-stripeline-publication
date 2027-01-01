/**
 * THE STRIPELINE — ADMIN PANEL JAVASCRIPT
 * Handles sidebar interactions, delete confirmations, image previews, 
 * alert dismissal, and helper utilities.
 */

document.addEventListener('DOMContentLoaded', function () {
    // =========================================================================
    // 1. MOBILE SIDEBAR TOGGLE
    // =========================================================================
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebarBackdrop = document.getElementById('sidebarBackdrop');

    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', function (e) {
            e.stopPropagation();
            document.body.classList.toggle('sidebar-open');
        });
    }

    if (sidebarBackdrop) {
        sidebarBackdrop.addEventListener('click', function () {
            document.body.classList.remove('sidebar-open');
        });
    }

    // Close sidebar on escape key
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && document.body.classList.contains('sidebar-open')) {
            document.body.classList.remove('sidebar-open');
        }
    });

    // =========================================================================
    // 2. DELETE CONFIRMATION DIALOGS
    // =========================================================================
    const deleteForms = document.querySelectorAll('.delete-form, form[action*="/delete"]');
    deleteForms.forEach(function (form) {
        form.addEventListener('submit', function (e) {
            const confirmMsg = form.getAttribute('data-confirm') || 
                'Are you sure you want to delete this item? This action cannot be undone.';
            
            if (!window.confirm(confirmMsg)) {
                e.preventDefault();
                return false;
            }
        });
    });

    // =========================================================================
    // 3. IMAGE PREVIEW (EDIT / CREATE ARTICLE)
    // =========================================================================
    const articleImageInput = document.getElementById('articleImage');
    const imagePreview = document.getElementById('imagePreview');
    const noPreviewText = document.getElementById('noPreviewText');

    function updateImagePreview() {
        if (!articleImageInput || !imagePreview) return;

        const url = articleImageInput.value.trim();
        if (url) {
            imagePreview.src = url;
            imagePreview.style.display = 'block';
            if (noPreviewText) noPreviewText.style.display = 'none';

            imagePreview.onerror = function () {
                imagePreview.style.display = 'none';
                if (noPreviewText) {
                    noPreviewText.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Unable to load image from URL';
                    noPreviewText.style.display = 'flex';
                }
            };

            imagePreview.onload = function () {
                imagePreview.style.display = 'block';
                if (noPreviewText) noPreviewText.style.display = 'none';
            };
        } else {
            imagePreview.src = '';
            imagePreview.style.display = 'none';
            if (noPreviewText) {
                noPreviewText.innerHTML = '<i class="fas fa-image"></i> Enter an image URL above to preview';
                noPreviewText.style.display = 'flex';
            }
        }
    }

    if (articleImageInput && imagePreview) {
        articleImageInput.addEventListener('input', updateImagePreview);
        articleImageInput.addEventListener('change', updateImagePreview);
        // Run initial check if field is prefilled
        if (articleImageInput.value.trim()) {
            updateImagePreview();
        }
    }

    // =========================================================================
    // 4. AUTO-DISMISS ALERTS AFTER 3 SECONDS
    // =========================================================================
    const alerts = document.querySelectorAll('.alert');
    alerts.forEach(function (alert) {
        setTimeout(function () {
            alert.classList.add('fade-out');
            setTimeout(function () {
                if (alert.parentNode) {
                    alert.parentNode.removeChild(alert);
                }
            }, 500);
        }, 3000);
    });

    // =========================================================================
    // 5. BASIC FORM VALIDATION
    // =========================================================================
    const forms = document.querySelectorAll('.admin-form');
    forms.forEach(function (form) {
        form.addEventListener('submit', function (e) {
            const requiredInputs = form.querySelectorAll('[required]');
            let isValid = true;
            let firstInvalid = null;

            requiredInputs.forEach(function (input) {
                if (!input.value.trim()) {
                    isValid = false;
                    input.style.borderColor = 'var(--danger-color)';
                    if (!firstInvalid) firstInvalid = input;
                } else {
                    input.style.borderColor = '';
                }
            });

            if (!isValid) {
                e.preventDefault();
                if (firstInvalid) {
                    firstInvalid.focus();
                }
            }
        });
    });

    // Reset input border color on input
    document.querySelectorAll('.form-control').forEach(function (input) {
        input.addEventListener('input', function () {
            this.style.borderColor = '';
        });
    });

    // =========================================================================
    // 6. CATEGORY COLOR PICKER LIVE HEX DISPLAY
    // =========================================================================
    const categoryColorInput = document.getElementById('categoryColor');
    const colorHexDisplay = document.getElementById('colorHexDisplay');

    if (categoryColorInput && colorHexDisplay) {
        categoryColorInput.addEventListener('input', function () {
            colorHexDisplay.textContent = this.value.toUpperCase();
        });
    }

    // =========================================================================
    // 7. ARTICLES TABLE CATEGORY FILTER
    // =========================================================================
    const categoryFilter = document.getElementById('categoryFilter');
    const articlesTable = document.getElementById('articlesTable');

    if (categoryFilter && articlesTable) {
        categoryFilter.addEventListener('change', function () {
            const selected = this.value;
            const rows = articlesTable.querySelectorAll('tbody tr');

            rows.forEach(function (row) {
                const rowCat = row.getAttribute('data-category');
                if (selected === 'all' || rowCat === selected) {
                    row.style.display = '';
                } else {
                    row.style.display = 'none';
                }
            });
        });
    }

    // =========================================================================
    // 8. MEDIA COPY URL BUTTONS
    // =========================================================================
    const copyButtons = document.querySelectorAll('.copy-url-btn');
    copyButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
            const url = this.getAttribute('data-url');
            if (!url) return;

            const fullUrl = window.location.origin + url;
            navigator.clipboard.writeText(fullUrl).then(function () {
                const originalHtml = btn.innerHTML;
                btn.innerHTML = '<i class="fas fa-check"></i> Copied!';
                btn.classList.add('btn-primary');
                btn.classList.remove('btn-outline');

                setTimeout(function () {
                    btn.innerHTML = originalHtml;
                    btn.classList.remove('btn-primary');
                    btn.classList.add('btn-outline');
                }, 2000);
            }).catch(function () {
                // Fallback for older browsers
                const tempInput = document.createElement('input');
                tempInput.value = fullUrl;
                document.body.appendChild(tempInput);
                tempInput.select();
                document.execCommand('copy');
                document.body.removeChild(tempInput);

                const originalHtml = btn.innerHTML;
                btn.innerHTML = '<i class="fas fa-check"></i> Copied!';
                setTimeout(function () {
                    btn.innerHTML = originalHtml;
                }, 2000);
            });
        });
    });
});

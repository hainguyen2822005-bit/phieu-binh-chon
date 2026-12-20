// Shared UI Layout (Navbar, Footer, Toast, Helpers) for PROJECT AWARDS
window.PAUI = (function () {
    function escapeHtml(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function showToast(message, isSuccess = true) {
        let container = document.getElementById('globalToastContainer');
        if (!container) {
            container = document.createElement('div');
            container.id = 'globalToastContainer';
            container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
            container.style.zIndex = '1080';
            document.body.appendChild(container);
        }

        const id = 'toast-' + Date.now();
        const bgClass = isSuccess ? 'text-bg-success' : 'text-bg-danger';
        const html = `
            <div id="${id}" class="toast align-items-center ${bgClass} border-0 shadow" role="alert" aria-live="assertive" aria-atomic="true">
                <div class="d-flex">
                    <div class="toast-body fw-semibold">${escapeHtml(message)}</div>
                    <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
                </div>
            </div>`;
        container.insertAdjacentHTML('beforeend', html);
        const el = document.getElementById(id);
        const toast = new bootstrap.Toast(el, { delay: 4000 });
        el.addEventListener('hidden.bs.toast', () => el.remove());
        toast.show();
    }

    function formatDateTime(iso) {
        if (!iso) return '--';
        const d = new Date(iso);
        if (isNaN(d.getTime())) return '--';
        return d.toLocaleString('vi-VN', {
            year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit'
        });
    }

    function renderChrome(activePage) {
        const user = PAStore.getCurrentUser();
        const isAuth = !!user;
        const isAdmin = user && user.role === 'Admin';

        const headerEl = document.getElementById('appHeader');
        if (headerEl) {
            headerEl.innerHTML = `
            <nav class="navbar navbar-expand-lg navbar-dark navbar-awards py-2">
                <div class="container">
                    <a class="navbar-brand d-flex align-items-center gap-2 fw-bold" href="index.html">
                        <span class="brand-mark">PA</span>
                        <span>
                            PROJECT AWARDS
                            <small class="d-block fw-normal text-info" style="font-size:0.7rem; letter-spacing:0.06em;">STUDENT INNOVATION 2026</small>
                        </span>
                    </a>
                    <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNavbar" aria-controls="mainNavbar" aria-expanded="false" aria-label="Toggle navigation">
                        <span class="navbar-toggler-icon"></span>
                    </button>
                    <div class="collapse navbar-collapse" id="mainNavbar">
                        <ul class="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-3 gap-lg-1">
                            <li class="nav-item">
                                <a class="nav-link px-3 ${activePage === 'home' ? 'active fw-semibold' : ''}" href="index.html">Trang chủ (2 Sheets)</a>
                            </li>
                            <li class="nav-item">
                                <a class="nav-link px-3 ${activePage === 'rankings' ? 'active fw-semibold' : ''}" href="rankings.html">Bảng xếp hạng &amp; Top 3</a>
                            </li>
                            ${isAdmin ? `
                            <li class="nav-item">
                                <a class="nav-link px-3 text-warning fw-semibold ${activePage === 'admin' ? 'active' : ''}" href="admin.html">Admin Dashboard</a>
                            </li>` : ''}
                        </ul>

                        <div class="d-flex align-items-center gap-2">
                            ${isAuth ? `
                                <div class="d-flex align-items-center gap-2 bg-white bg-opacity-10 rounded-pill px-3 py-1 text-white">
                                    <span class="badge ${isAdmin ? 'bg-warning text-dark' : 'bg-info text-dark'}">${isAdmin ? 'Admin' : 'Member'}</span>
                                    <span class="small fw-semibold">${escapeHtml(user.fullName)}</span>
                                </div>
                                <button type="button" id="btnLogoutGlobal" class="btn btn-outline-light btn-sm rounded-pill px-3">Đăng xuất</button>
                            ` : `
                                <a class="btn btn-outline-light btn-sm rounded-pill px-3" href="login.html">Đăng nhập</a>
                                <a class="btn btn-primary btn-sm rounded-pill px-3" href="register.html">Đăng ký</a>
                            `}
                        </div>
                    </div>
                </div>
            </nav>`;

            const logoutBtn = document.getElementById('btnLogoutGlobal');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', () => {
                    PAStore.logout();
                    window.location.href = 'index.html';
                });
            }
        }

        const footerEl = document.getElementById('appFooter');
        if (footerEl) {
            footerEl.innerHTML = `
            <div class="container d-flex flex-column flex-md-row justify-content-between align-items-center gap-2 small">
                <div>
                    <strong class="text-white">PROJECT AWARDS</strong> — Hệ thống Triển lãm, Bình chọn &amp; Đánh giá Dự án Sinh viên
                </div>
                <div>
                    16 Dự án • Bình chọn minh bạch • Đánh giá đa chiều • HTML/CSS/JS
                </div>
            </div>`;
        }
    }

    function getQueryParam(name) {
        const params = new URLSearchParams(window.location.search);
        return params.get(name);
    }

    return {
        escapeHtml,
        showToast,
        formatDateTime,
        renderChrome,
        getQueryParam
    };
})();

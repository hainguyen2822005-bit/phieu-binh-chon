(function () {
    function isSafeHttpUrl(url) {
        try {
            const u = new URL(url);
            return u.protocol === 'http:' || u.protocol === 'https:';
        } catch {
            return false;
        }
    }

    function render() {
        PAUI.renderChrome('home');
        const db = PAStore.getDb();
        const user = PAStore.getCurrentUser();
        const id = parseInt(PAUI.getQueryParam('id') || '1', 10);
        const p = db.projects.find(x => x.id === id && x.isActive) || db.projects[0];
        const main = document.getElementById('detailsMain');

        if (!p) {
            main.innerHTML = `<div class="surface-card p-5 text-center"><h2>Không tìm thấy dự án</h2><a href="index.html" class="btn btn-navy mt-3">Quay lại Trang chủ</a></div>`;
            return;
        }

        document.title = `${p.projectCode} - ${p.title} - PROJECT AWARDS`;
        const grp = db.groups.find(g => g.id === p.groupId);
        const members = db.users.filter(u => u.groupId === p.groupId && u.isActive);
        const validVotes = db.votes.filter(v => v.projectId === p.id && v.isValid).length;
        const evals = db.projectEvaluations.filter(e => e.targetProjectId === p.id && e.status === 'Submitted');
        const avgScore = evals.length > 0 ? (evals.reduce((s, e) => s + e.totalScore, 0) / evals.length).toFixed(1) : '--';

        const votingOpen = PAStore.isVotingOpen(db.settings);
        const currentVote = user ? db.votes.find(v => v.userId === user.id && v.isValid) : null;
        const isVoted = currentVote && currentVote.projectId === p.id;
        const isOwnGroup = user && user.groupId === p.groupId;

        let canVote = false;
        let disabledReason = '';
        if (isVoted) {
            disabledReason = 'Bạn đã bình chọn dự án này';
        } else if (!votingOpen) {
            disabledReason = 'Cổng bình chọn đã khóa';
        } else if (isOwnGroup && !db.settings.allowSelfGroupVote) {
            disabledReason = 'Không thể bình chọn dự án nhóm mình';
        } else if (currentVote && !db.settings.allowVoteChange) {
            disabledReason = 'Bạn đã sử dụng lượt bình chọn';
        } else {
            canVote = true;
        }

        const techTags = (p.technologies || '').split(',').map(t => t.trim()).filter(Boolean);
        const gallery = Array.isArray(p.galleryImages) && p.galleryImages.length ? p.galleryImages : [p.thumbnailUrl];

        main.innerHTML = `
        <nav aria-label="breadcrumb" class="mb-3">
            <ol class="breadcrumb small">
                <li class="breadcrumb-item"><a href="index.html">Triển lãm Dự án (Sheet 01)</a></li>
                <li class="breadcrumb-item active" aria-current="page">${PAUI.escapeHtml(p.projectCode)}</li>
            </ol>
        </nav>

        <div class="hero-banner mb-4">
            <div class="row align-items-center g-4 position-relative" style="z-index:1;">
                <div class="col-lg-8">
                    <div class="d-flex flex-wrap gap-2 mb-2">
                        <span class="badge bg-info text-dark fw-bold px-3 py-2 rounded-pill">${PAUI.escapeHtml(p.projectCode)}</span>
                        <span class="badge bg-white bg-opacity-25 px-3 py-2 rounded-pill">${PAUI.escapeHtml(p.category)}</span>
                        <span class="badge bg-primary px-3 py-2 rounded-pill">${PAUI.escapeHtml(grp?.groupName || '')}</span>
                    </div>
                    <h1 class="fw-bold mb-2">${PAUI.escapeHtml(p.title)}</h1>
                    <p class="text-white-50 mb-3">${PAUI.escapeHtml(p.shortDescription)}</p>

                    <div class="d-flex flex-wrap gap-2 align-items-center">
                        ${!user ? `
                            <a href="login.html?returnUrl=${encodeURIComponent('project-details.html?id=' + p.id)}" class="btn btn-light btn-lg fw-bold text-primary px-4">
                                Đăng nhập để Bình chọn
                            </a>
                        ` : canVote ? `
                            <button type="button" id="detailVoteBtn" class="btn btn-light btn-lg fw-bold text-primary px-4">
                                Bình chọn cho dự án này
                            </button>
                        ` : `
                            <button type="button" id="detailVoteBtn" class="btn ${isVoted ? 'btn-success' : 'btn-secondary'} btn-lg fw-bold px-4" disabled>
                                ${PAUI.escapeHtml(disabledReason)}
                            </button>
                        `}

                        ${isSafeHttpUrl(p.demoWebsiteUrl) ? `<a href="${PAUI.escapeHtml(p.demoWebsiteUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline-light btn-lg px-3">Website Demo ↗</a>` : ''}
                        ${isSafeHttpUrl(p.sourceCodeUrl) ? `<a href="${PAUI.escapeHtml(p.sourceCodeUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline-info btn-lg px-3">Mã nguồn ↗</a>` : ''}
                    </div>
                </div>
                <div class="col-lg-4">
                    <div class="bg-white bg-opacity-10 border border-white border-opacity-25 rounded-4 p-3">
                        <div class="row text-center g-2">
                            <div class="col-6 border-end border-white border-opacity-25">
                                <div class="fs-2 fw-bold" id="detailVoteCount">${validVotes}</div>
                                <div class="small text-white-50">Phiếu bình chọn</div>
                            </div>
                            <div class="col-6">
                                <div class="fs-2 fw-bold">${avgScore}</div>
                                <div class="small text-white-50">Điểm TB (${evals.length} phiếu)</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div class="row g-4">
            <div class="col-lg-8">
                <div class="surface-card p-4 mb-4">
                    <h2 class="h5 fw-bold mb-3" style="color:var(--navy-900);">1. Giới thiệu dự án</h2>
                    <p class="mb-4" style="white-space: pre-line;">${PAUI.escapeHtml(p.fullIntroduction)}</p>

                    <h2 class="h5 fw-bold mb-3" style="color:var(--navy-900);">2. Mục tiêu đề tài</h2>
                    <p class="mb-4" style="white-space: pre-line;">${PAUI.escapeHtml(p.objectives)}</p>

                    <h2 class="h5 fw-bold mb-3" style="color:var(--navy-900);">3. Chức năng chính</h2>
                    <p class="mb-0" style="white-space: pre-line;">${PAUI.escapeHtml(p.keyFeatures)}</p>
                </div>

                <div class="surface-card p-4 mb-4">
                    <h2 class="h5 fw-bold mb-3" style="color:var(--navy-900);">4. Hình ảnh sản phẩm</h2>
                    <div class="row g-3">
                        ${gallery.map(imgUrl => `
                        <div class="col-md-4">
                            <a href="${PAUI.escapeHtml(imgUrl)}" target="_blank" rel="noopener noreferrer" class="d-block border rounded-3 overflow-hidden shadow-sm">
                                <img src="${PAUI.escapeHtml(imgUrl)}" alt="Hình ảnh ${PAUI.escapeHtml(p.projectCode)}" class="img-fluid w-100" style="aspect-ratio:16/9; object-fit:cover;" />
                            </a>
                        </div>`).join('')}
                    </div>
                </div>

                <div class="surface-card p-4">
                    <h2 class="h5 fw-bold mb-3" style="color:var(--navy-900);">5. Video Demo sản phẩm</h2>
                    ${isSafeHttpUrl(p.demoVideoUrl) ? `
                        <div class="ratio ratio-16x9 rounded-3 overflow-hidden border bg-dark">
                            <iframe src="${PAUI.escapeHtml(p.demoVideoUrl)}" title="Video Demo ${PAUI.escapeHtml(p.title)}" allowfullscreen loading="lazy"></iframe>
                        </div>
                        <div class="mt-2 small text-muted">
                            Link video trực tiếp: <a href="${PAUI.escapeHtml(p.demoVideoUrl)}" target="_blank" rel="noopener noreferrer">${PAUI.escapeHtml(p.demoVideoUrl)}</a>
                        </div>
                    ` : '<div class="alert alert-light border mb-0">Chưa có video demo đính kèm cho dự án này.</div>'}
                </div>
            </div>

            <div class="col-lg-4">
                <div class="surface-card p-4 mb-4">
                    <h2 class="h5 fw-bold mb-3" style="color:var(--navy-900);">Công nghệ sử dụng</h2>
                    <div class="d-flex flex-wrap gap-2">
                        ${techTags.map(tag => `<span class="tech-pill">${PAUI.escapeHtml(tag)}</span>`).join('')}
                    </div>
                </div>

                <div class="surface-card p-4 mb-4">
                    <h2 class="h5 fw-bold mb-3" style="color:var(--navy-900);">Thành viên nhóm (${PAUI.escapeHtml(grp?.groupName || '')})</h2>
                    <div class="d-flex flex-column gap-3">
                        ${members.map(m => `
                        <div class="d-flex align-items-center gap-3 p-2 rounded-3 bg-light border">
                            <img src="${PAUI.escapeHtml(m.avatarUrl)}" alt="${PAUI.escapeHtml(m.fullName)}" class="avatar-sm border" />
                            <div class="flex-grow-1">
                                <div class="fw-bold small">${PAUI.escapeHtml(m.fullName)}</div>
                                <div class="text-muted" style="font-size:0.78rem;">${PAUI.escapeHtml(m.studentCode)} • ${PAUI.escapeHtml(m.memberRole || 'Member')}</div>
                            </div>
                        </div>`).join('')}
                    </div>
                </div>

                <div class="d-grid gap-2">
                    <a href="index.html#sheet-01" class="btn btn-outline-primary rounded-pill">← Quay lại Triển lãm 16 Dự án</a>
                    <a href="rankings.html" class="btn btn-navy rounded-pill">Xem Bảng xếp hạng</a>
                </div>
            </div>
        </div>`;

        const voteBtn = document.getElementById('detailVoteBtn');
        if (voteBtn && canVote) {
            voteBtn.addEventListener('click', () => {
                const res = PAStore.castVote(p.id);
                PAUI.showToast(res.message, res.success);
                if (res.success) render();
            });
        }
    }

    document.addEventListener('DOMContentLoaded', render);
})();

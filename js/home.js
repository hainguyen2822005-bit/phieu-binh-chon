(function () {
    let voteChartInstance = null;

    function switchSheet(sheetId) {
        const buttons = document.querySelectorAll('.sheet-tab-btn');
        const panels = document.querySelectorAll('.sheet-panel');
        buttons.forEach(btn => btn.classList.toggle('active', btn.dataset.sheetTarget === sheetId));
        panels.forEach(panel => panel.classList.toggle('active', panel.id === sheetId));
        if (history.replaceState) {
            history.replaceState(null, '', '#' + sheetId);
        }
    }

    function initSheets() {
        document.querySelectorAll('.sheet-tab-btn').forEach(btn => {
            btn.addEventListener('click', () => switchSheet(btn.dataset.sheetTarget));
        });
        const hash = window.location.hash.replace('#', '');
        if (hash === 'sheet-01' || hash === 'sheet-02') {
            switchSheet(hash);
        }
    }

    function renderHero(db, user, rankingsData, topIndividuals) {
        const votingOpen = PAStore.isVotingOpen(db.settings);
        const evalOpen = PAStore.isEvaluationOpen(db.settings);
        const activeProjects = db.projects.filter(p => p.isActive);
        const userGroup = user && user.groupId ? db.groups.find(g => g.id === user.groupId) : null;

        const isAdmin = user && user.role === 'Admin';
        document.getElementById('sheet01CountBadge').textContent = `${activeProjects.length} Dự án`;

        document.getElementById('heroContainer').innerHTML = `
        <div class="hero-banner mb-4">
            <div class="row align-items-center g-3 position-relative" style="z-index: 1;">
                <div class="col-lg-8">
                    <span class="badge bg-info text-dark fw-bold mb-2 px-3 py-2 rounded-pill">CUỘC THI DỰ ÁN SINH VIÊN • ${activeProjects.length} ĐỘI THI</span>
                    <h1 class="fw-bold mb-2" style="font-size: 1.95rem;">${PAUI.escapeHtml(db.settings.competitionName)}</h1>
                    <p class="mb-3 text-white-50">${PAUI.escapeHtml(db.settings.description)}</p>
                    <div class="d-flex flex-wrap gap-2">
                        <span class="badge rounded-pill px-3 py-2 ${votingOpen ? 'bg-success' : 'bg-danger'}">
                            Bình chọn: ${votingOpen ? 'Đang mở' : 'Đã khóa'}
                        </span>
                        <span class="badge rounded-pill px-3 py-2 ${evalOpen ? 'bg-primary' : 'bg-secondary'}">
                            Đánh giá &amp; Chấm điểm: ${evalOpen ? 'Đang mở' : 'Đã khóa'}
                        </span>
                        ${userGroup ? `<span class="badge rounded-pill px-3 py-2 bg-light text-dark">Nhóm của bạn: ${PAUI.escapeHtml(userGroup.groupName)}</span>` : ''}
                        ${isAdmin ? `<span class="badge rounded-pill px-3 py-2 bg-warning text-dark fw-bold">Chế độ Quản trị viên (Admin)</span>` : ''}
                    </div>
                </div>
                <div class="col-lg-4">
                    <div class="bg-white bg-opacity-10 border border-white border-opacity-25 rounded-4 p-3">
                        <div class="row text-center g-2">
                            <div class="col-4">
                                <div class="fs-3 fw-bold">${activeProjects.length}</div>
                                <div class="small text-white-50">Dự án</div>
                            </div>
                            <div class="col-4">
                                <div class="fs-3 fw-bold" id="heroTotalVotes">${rankingsData.totalValidVotes}</div>
                                <div class="small text-white-50">Phiếu hợp lệ</div>
                            </div>
                            <div class="col-4">
                                <div class="fs-3 fw-bold">${topIndividuals.length}</div>
                                <div class="small text-white-50">Top Cá nhân</div>
                            </div>
                        </div>
                        <div class="mt-3 d-grid gap-2">
                            <a href="rankings.html" class="btn btn-light btn-sm fw-bold text-primary rounded-pill">
                                Xem 3 Kết quả &amp; Top 3 Xuất sắc
                            </a>
                            ${isAdmin ? `<a href="admin.html" class="btn btn-warning btn-sm fw-bold text-dark rounded-pill">Mở Admin Dashboard (Quản lý toàn bộ)</a>` : ''}
                        </div>
                    </div>
                </div>
            </div>
        </div>
        ${isAdmin ? `
        <div class="surface-card p-3 mb-4 border-warning" style="border-width:2px;">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div class="d-flex align-items-center gap-2">
                    <span class="badge bg-warning text-dark">ADMIN QUICK BAR</span>
                    <span class="small fw-semibold">Điều khiển nhanh trạng thái cuộc thi:</span>
                </div>
                <div class="d-flex flex-wrap gap-2">
                    <button type="button" id="quickToggleVote" class="btn btn-sm ${db.settings.isVotingEnabled ? 'btn-outline-danger' : 'btn-success'}">
                        ${db.settings.isVotingEnabled ? 'Khóa cổng Bình chọn' : 'Mở cổng Bình chọn'}
                    </button>
                    <button type="button" id="quickToggleEval" class="btn btn-sm ${db.settings.isEvaluationEnabled ? 'btn-outline-danger' : 'btn-success'}">
                        ${db.settings.isEvaluationEnabled ? 'Khóa cổng Đánh giá' : 'Mở cổng Đánh giá'}
                    </button>
                    <button type="button" id="quickTogglePublish" class="btn btn-sm ${db.settings.resultsPublished ? 'btn-outline-secondary' : 'btn-primary'}">
                        ${db.settings.resultsPublished ? 'Ẩn Kết quả công khai' : 'Công bố Kết quả'}
                    </button>
                    <a href="admin.html" class="btn btn-sm btn-navy">Quản lý Dự án / Tài khoản / Phiếu →</a>
                </div>
            </div>
        </div>` : ''}`;

        if (isAdmin) {
            document.getElementById('quickToggleVote')?.addEventListener('click', () => {
                const fresh = PAStore.getDb();
                fresh.settings.isVotingEnabled = !fresh.settings.isVotingEnabled;
                PAStore.addAudit(fresh, user.fullName, 'ToggleVoting', 'Settings', '1', `${fresh.settings.isVotingEnabled ? 'Mở' : 'Khóa'} cổng bình chọn.`);
                PAStore.saveDb(fresh);
                PAUI.showToast(`Đã ${fresh.settings.isVotingEnabled ? 'mở' : 'khóa'} cổng bình chọn!`);
                const r = PAStore.getVoteRankings(fresh);
                renderHero(fresh, user, r, PAStore.getTopIndividuals(fresh, 3));
                renderSheet01(fresh, user, r);
            });
            document.getElementById('quickToggleEval')?.addEventListener('click', () => {
                const fresh = PAStore.getDb();
                fresh.settings.isEvaluationEnabled = !fresh.settings.isEvaluationEnabled;
                PAStore.addAudit(fresh, user.fullName, 'ToggleEvaluation', 'Settings', '1', `${fresh.settings.isEvaluationEnabled ? 'Mở' : 'Khóa'} cổng đánh giá.`);
                PAStore.saveDb(fresh);
                PAUI.showToast(`Đã ${fresh.settings.isEvaluationEnabled ? 'mở' : 'khóa'} cổng đánh giá!`);
                const r = PAStore.getVoteRankings(fresh);
                renderHero(fresh, user, r, PAStore.getTopIndividuals(fresh, 3));
                renderSheet02(fresh, user);
            });
            document.getElementById('quickTogglePublish')?.addEventListener('click', () => {
                const fresh = PAStore.getDb();
                fresh.settings.resultsPublished = !fresh.settings.resultsPublished;
                PAStore.addAudit(fresh, user.fullName, 'TogglePublish', 'Settings', '1', `${fresh.settings.resultsPublished ? 'Công bố' : 'Ẩn'} kết quả.`);
                PAStore.saveDb(fresh);
                PAUI.showToast(`Đã ${fresh.settings.resultsPublished ? 'công bố' : 'ẩn'} bảng xếp hạng công khai!`);
                renderHero(fresh, user, PAStore.getVoteRankings(fresh), PAStore.getTopIndividuals(fresh, 3));
            });
        }
    }

    function renderSheet01(db, user, rankingsData) {
        const activeProjects = db.projects.filter(p => p.isActive).sort((a, b) => a.displayOrder - b.displayOrder);
        const votingOpen = PAStore.isVotingOpen(db.settings);
        const currentVote = user ? db.votes.find(v => v.userId === user.id && v.isValid) : null;
        const votedProjectId = currentVote ? currentVote.projectId : null;

        // Categories dropdown
        const catSelect = document.getElementById('projectCategoryFilter');
        const categories = [...new Set(activeProjects.map(p => p.category))].sort();
        catSelect.innerHTML = `<option value="">Tất cả lĩnh vực (${activeProjects.length})</option>` +
            categories.map(c => `<option value="${PAUI.escapeHtml(c)}">${PAUI.escapeHtml(c)}</option>`).join('');

        // Notice
        const noticeEl = document.getElementById('votingNoticeContainer');
        if (!user) {
            noticeEl.innerHTML = `
                <div class="alert alert-info py-2 px-3 mt-3 mb-0 small d-flex justify-content-between align-items-center flex-wrap gap-2">
                    <span><strong>Lưu ý quy tắc bình chọn:</strong> Bạn cần đăng nhập để gửi phiếu bình chọn (mỗi tài khoản 1 phiếu duy nhất).</span>
                    <a href="login.html" class="btn btn-primary btn-sm rounded-pill px-3">Đăng nhập ngay</a>
                </div>`;
        } else if (votedProjectId && !db.settings.allowVoteChange) {
            const vp = activeProjects.find(p => p.id === votedProjectId);
            noticeEl.innerHTML = `
                <div class="alert alert-success py-2 px-3 mt-3 mb-0 small">
                    Bạn đã hoàn thành bình chọn cho dự án <strong>${PAUI.escapeHtml(vp?.projectCode)} — ${PAUI.escapeHtml(vp?.title)}</strong>. (Mỗi tài khoản chỉ được bình chọn 1 lần).
                </div>`;
        } else {
            noticeEl.innerHTML = '';
        }

        const rankMap = new Map(rankingsData.rankings.map(r => [r.projectId, r]));
        const grid = document.getElementById('projectsGrid');
        grid.innerHTML = activeProjects.map((p, idx) => {
            const grp = db.groups.find(g => g.id === p.groupId);
            const r = rankMap.get(p.id);
            const voteCount = r ? r.validVotes : 0;
            const isOwnGroup = !!(user && user.groupId && user.groupId === p.groupId);
            const isVoted = votedProjectId === p.id;
            const searchBlob = `${p.projectCode} ${p.title} ${grp?.groupName || ''} ${p.category} ${p.technologies}`;

            let voteBtnDisabled = false;
            let voteBtnText = 'Bình chọn';
            let voteBtnClass = 'btn-primary';

            if (isVoted) {
                voteBtnDisabled = true;
                voteBtnText = 'Đã bình chọn';
                voteBtnClass = 'btn-success fw-semibold';
            } else if (!votingOpen) {
                voteBtnDisabled = true;
                voteBtnText = 'Đã khóa vote';
                voteBtnClass = 'btn-secondary';
            } else if (user && isOwnGroup && !db.settings.allowSelfGroupVote) {
                voteBtnDisabled = true;
                voteBtnText = 'Dự án nhóm mình';
                voteBtnClass = 'btn-outline-secondary';
            } else if (user && votedProjectId && !db.settings.allowVoteChange) {
                voteBtnDisabled = true;
                voteBtnText = 'Đã dùng lượt vote';
                voteBtnClass = 'btn-outline-secondary';
            }

            return `
            <div class="col-12 col-md-6 col-lg-4 col-xl-3 project-col"
                 data-project-id="${p.id}"
                 data-order="${idx + 1}"
                 data-votes="${voteCount}"
                 data-category="${PAUI.escapeHtml(p.category)}"
                 data-is-own-group="${isOwnGroup ? 'true' : 'false'}"
                 data-search="${PAUI.escapeHtml(searchBlob)}">
                <article class="project-card ${isVoted ? 'is-voted' : ''}">
                    <div class="project-thumb-wrap">
                        <img src="${PAUI.escapeHtml(p.thumbnailUrl)}" alt="${PAUI.escapeHtml(p.title)}" loading="lazy" />
                        <span class="project-code-badge">${PAUI.escapeHtml(p.projectCode)}</span>
                        <span class="project-vote-badge">
                            <span class="vote-count-value">${voteCount}</span> phiếu
                        </span>
                    </div>
                    <div class="p-3 d-flex flex-column flex-grow-1">
                        <div class="d-flex justify-content-between align-items-center mb-1 gap-1">
                            <span class="small fw-semibold text-primary text-truncate">${PAUI.escapeHtml(grp?.groupName || '')}</span>
                            <span class="badge bg-light text-dark border small">${PAUI.escapeHtml(p.category)}</span>
                        </div>
                        <h3 class="h6 fw-bold mb-2" style="color:var(--navy-900); line-height:1.35;">${PAUI.escapeHtml(p.title)}</h3>
                        <p class="small text-muted mb-3 flex-grow-1">${PAUI.escapeHtml(p.shortDescription)}</p>

                        <div class="d-flex gap-2 mt-auto pt-2 border-top">
                            <a href="project-details.html?id=${p.id}" class="btn btn-outline-primary btn-sm flex-grow-1 fw-semibold">
                                Xem chi tiết
                            </a>
                            ${!user ? `
                                <a href="login.html?returnUrl=index.html" class="btn btn-primary btn-sm flex-grow-1 fw-semibold">Bình chọn</a>
                            ` : `
                                <button type="button"
                                        class="btn ${voteBtnClass} btn-sm flex-grow-1 btn-vote-action"
                                        data-project-id="${p.id}"
                                        ${voteBtnDisabled ? 'disabled' : ''}>
                                    ${voteBtnText}
                                </button>
                            `}
                        </div>
                    </div>
                </article>
            </div>`;
        }).join('');

        grid.querySelectorAll('.btn-vote-action').forEach(btn => {
            btn.addEventListener('click', () => {
                const pid = parseInt(btn.dataset.projectId, 10);
                const res = PAStore.castVote(pid);
                if (res.requiresLogin) {
                    window.location.href = 'login.html?returnUrl=index.html';
                    return;
                }
                PAUI.showToast(res.message, res.success);
                if (res.success) {
                    const freshDb = PAStore.getDb();
                    const freshUser = PAStore.getCurrentUser();
                    const freshRankings = PAStore.getVoteRankings(freshDb);
                    renderHero(freshDb, freshUser, freshRankings, PAStore.getTopIndividuals(freshDb, 3));
                    renderSheet01(freshDb, freshUser, freshRankings);
                }
            });
        });

        renderVoteStats(rankingsData);
        applyFilterAndSort();
    }

    function renderVoteStats(rankingsData) {
        document.getElementById('statTotalVotes').textContent = rankingsData.totalValidVotes;
        const top = rankingsData.rankings[0];
        const bannerWrap = document.getElementById('voteWinnerBannerWrap');
        if (top) {
            bannerWrap.innerHTML = `
            <div class="alert alert-warning border-warning d-flex align-items-center justify-content-between flex-wrap gap-2 mb-4">
                <div>
                    <span class="badge bg-dark text-warning me-2">GIẢI NHẤT BÌNH CHỌN (TẠM TÍNH)</span>
                    <strong>${PAUI.escapeHtml(top.projectCode)} — ${PAUI.escapeHtml(top.title)}</strong> (${PAUI.escapeHtml(top.groupName)}) •
                    <span class="badge bg-warning text-dark">${top.validVotes} phiếu hợp lệ</span>
                </div>
            </div>`;
        }

        const tbody = document.getElementById('voteRankingTableBody');
        tbody.innerHTML = rankingsData.rankings.map(item => `
            <tr>
                <td>${item.rank === 1 ? '<span class="badge bg-warning text-dark">Giải Nhất #1</span>' : `<span class="badge bg-light text-dark border">#${item.rank}</span>`}</td>
                <td><span class="fw-bold text-primary">${PAUI.escapeHtml(item.projectCode)}</span></td>
                <td>
                    <div class="fw-semibold">${PAUI.escapeHtml(item.title)}</div>
                    <small class="text-muted">${PAUI.escapeHtml(item.groupName)}</small>
                </td>
                <td class="text-end fw-bold">${item.validVotes}</td>
                <td class="text-end text-muted">${item.percentage}%</td>
            </tr>
        `).join('');

        const canvas = document.getElementById('voteStatsChart');
        if (canvas && typeof Chart !== 'undefined') {
            if (voteChartInstance) voteChartInstance.destroy();
            voteChartInstance = new Chart(canvas, {
                type: 'bar',
                data: {
                    labels: rankingsData.rankings.map(r => r.projectCode),
                    datasets: [{
                        label: 'Phiếu hợp lệ',
                        data: rankingsData.rankings.map(r => r.validVotes),
                        backgroundColor: rankingsData.rankings.map((_, idx) => idx === 0 ? '#F59E0B' : '#2563EB'),
                        borderRadius: 6
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        y: { beginAtZero: true, ticks: { precision: 0 } },
                        x: { grid: { display: false } }
                    }
                }
            });
        }
    }

    function applyFilterAndSort() {
        const q = (document.getElementById('projectSearchInput')?.value || '').trim().toLowerCase();
        const cat = (document.getElementById('projectCategoryFilter')?.value || '').trim().toLowerCase();
        const sortBy = document.getElementById('projectSortSelect')?.value || 'order';
        const grid = document.getElementById('projectsGrid');
        if (!grid) return;

        const cols = Array.from(grid.querySelectorAll('.project-col'));
        cols.forEach(col => {
            const hay = (col.dataset.search || '').toLowerCase();
            const itemCat = (col.dataset.category || '').toLowerCase();
            col.style.display = ((!q || hay.includes(q)) && (!cat || itemCat === cat)) ? '' : 'none';
        });

        cols.sort((a, b) => {
            if (sortBy === 'votes') {
                return parseInt(b.dataset.votes || '0', 10) - parseInt(a.dataset.votes || '0', 10);
            }
            return parseInt(a.dataset.order || '0', 10) - parseInt(b.dataset.order || '0', 10);
        });
        cols.forEach(col => grid.appendChild(col));
    }

    function statusBadge(status, isProject) {
        if (status === 'Submitted') return ['bg-success', 'Đã gửi'];
        if (status === 'Draft') return ['bg-warning text-dark', 'Bản nháp'];
        if (status === 'Reopened') return ['bg-info text-dark', 'Được mở lại'];
        return ['bg-secondary', isProject ? 'Chưa chấm' : 'Chưa đánh giá'];
    }

    function renderSheet02(db, user) {
        const panel = document.getElementById('sheet-02');
        if (!user) {
            panel.innerHTML = `
                <div class="surface-card p-5 text-center">
                    <h2 class="h4 fw-bold mb-2" style="color:var(--navy-900);">Đăng nhập để thực hiện Đánh giá &amp; Chấm điểm</h2>
                    <p class="text-muted mb-4">Khu vực A (đánh giá thành viên cùng nhóm) và Khu vực B (chấm điểm dự án nhóm khác) yêu cầu xác thực tài khoản sinh viên thuộc nhóm dự thi.</p>
                    <a href="login.html?returnUrl=index.html%23sheet-02" class="btn btn-navy btn-lg px-4 rounded-pill">Đăng nhập ngay</a>
                </div>`;
            return;
        }

        if (!user.groupId) {
            if (user.role === 'Admin') {
                const submittedProj = db.projectEvaluations.filter(e => e.status === 'Submitted').length;
                const submittedPeer = db.peerEvaluations.filter(e => e.status === 'Submitted').length;
                panel.innerHTML = `
                <div class="surface-card p-4 mb-4 border-warning" style="border-width:2px;">
                    <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-3 pb-3 border-bottom">
                        <div>
                            <span class="badge bg-warning text-dark mb-1">QUYỀN QUẢN TRỊ VIÊN (SHEET 02)</span>
                            <h2 class="h4 fw-bold mb-1" style="color:var(--navy-900);">Giám sát &amp; Quản lý Toàn bộ Phiếu Đánh giá</h2>
                            <p class="text-muted small mb-0">Admin có thể xem tiến độ, mở lại phiếu đã gửi hoặc xóa phiếu của tất cả 16 nhóm.</p>
                        </div>
                        <div class="d-flex gap-2">
                            <span class="badge bg-primary px-3 py-2">Khu vực A: ${submittedPeer} phiếu đã gửi</span>
                            <span class="badge bg-info text-dark px-3 py-2">Khu vực B: ${submittedProj} phiếu đã gửi</span>
                        </div>
                    </div>

                    <h3 class="h6 fw-bold mb-2">Phiếu chấm điểm Dự án liên nhóm (Khu vực B)</h3>
                    <div class="table-responsive mb-4" style="max-height: 320px; overflow-y: auto;">
                        <table class="table table-sm table-hover align-middle">
                            <thead class="table-light">
                                <tr><th>Nhóm chấm</th><th>Dự án được chấm</th><th>Người cập nhật</th><th>Điểm</th><th>Trạng thái</th><th class="text-end">Thao tác Admin</th></tr>
                            </thead>
                            <tbody>
                                ${db.projectEvaluations.map(ev => {
                                    const g = db.groups.find(x => x.id === ev.evaluatorGroupId);
                                    const p = db.projects.find(x => x.id === ev.targetProjectId);
                                    return `
                                    <tr>
                                        <td class="fw-semibold">${PAUI.escapeHtml(g?.groupName || '')}</td>
                                        <td><span class="text-primary fw-bold">${PAUI.escapeHtml(p?.projectCode || '')}</span></td>
                                        <td class="small text-muted">${PAUI.escapeHtml(ev.evaluatorUserName || '')}</td>
                                        <td class="fw-bold">${ev.totalScore} / 50</td>
                                        <td><span class="badge ${ev.status === 'Submitted' ? 'bg-success' : (ev.status === 'Reopened' ? 'bg-info text-dark' : 'bg-warning text-dark')}">${ev.status}</span></td>
                                        <td class="text-end">
                                            ${ev.status === 'Submitted' ? `<button type="button" class="btn btn-outline-primary btn-sm btn-admin-reopen-proj" data-id="${ev.id}">Mở lại</button>` : ''}
                                            <button type="button" class="btn btn-outline-danger btn-sm btn-admin-del-proj" data-id="${ev.id}">Xóa</button>
                                        </td>
                                    </tr>`;
                                }).join('')}
                            </tbody>
                        </table>
                    </div>

                    <h3 class="h6 fw-bold mb-2">Phiếu đánh giá Thành viên nội bộ (Khu vực A — 50 phiếu gần nhất)</h3>
                    <div class="table-responsive" style="max-height: 320px; overflow-y: auto;">
                        <table class="table table-sm table-hover align-middle">
                            <thead class="table-light">
                                <tr><th>Nhóm</th><th>Người đánh giá</th><th>Thành viên được đánh giá</th><th>Điểm</th><th>Trạng thái</th><th class="text-end">Thao tác Admin</th></tr>
                            </thead>
                            <tbody>
                                ${db.peerEvaluations.slice(0, 50).map(ev => {
                                    const g = db.groups.find(x => x.id === ev.groupId);
                                    const uFrom = db.users.find(x => x.id === ev.evaluatorUserId);
                                    const uTo = db.users.find(x => x.id === ev.targetUserId);
                                    return `
                                    <tr>
                                        <td class="small text-muted">${PAUI.escapeHtml(g?.groupName || '')}</td>
                                        <td>${PAUI.escapeHtml(uFrom?.fullName || '')}</td>
                                        <td class="fw-semibold">${PAUI.escapeHtml(uTo?.fullName || '')}</td>
                                        <td class="fw-bold">${ev.totalScore} / 50</td>
                                        <td><span class="badge ${ev.status === 'Submitted' ? 'bg-success' : (ev.status === 'Reopened' ? 'bg-info text-dark' : 'bg-warning text-dark')}">${ev.status}</span></td>
                                        <td class="text-end">
                                            ${ev.status === 'Submitted' ? `<button type="button" class="btn btn-outline-primary btn-sm btn-admin-reopen-peer" data-id="${ev.id}">Mở lại</button>` : ''}
                                            <button type="button" class="btn btn-outline-danger btn-sm btn-admin-del-peer" data-id="${ev.id}">Xóa</button>
                                        </td>
                                    </tr>`;
                                }).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>`;

                panel.querySelectorAll('.btn-admin-reopen-proj').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const fresh = PAStore.getDb();
                        const ev = fresh.projectEvaluations.find(x => x.id === parseInt(btn.dataset.id, 10));
                        if (ev) { ev.status = 'Reopened'; PAStore.addAudit(fresh, user.fullName, 'ReopenProjectEval', 'ProjectEvaluation', ev.id, 'Mở lại phiếu chấm dự án.'); PAStore.saveDb(fresh); PAUI.showToast('Đã mở lại phiếu chấm dự án!'); renderSheet02(fresh, user); }
                    });
                });
                panel.querySelectorAll('.btn-admin-del-proj').forEach(btn => {
                    btn.addEventListener('click', () => {
                        if (!confirm('Xóa phiếu chấm điểm này?')) return;
                        const fresh = PAStore.getDb();
                        const id = parseInt(btn.dataset.id, 10);
                        fresh.projectEvaluations = fresh.projectEvaluations.filter(x => x.id !== id);
                        PAStore.addAudit(fresh, user.fullName, 'DeleteProjectEval', 'ProjectEvaluation', id, 'Xóa phiếu chấm dự án.');
                        PAStore.saveDb(fresh); PAUI.showToast('Đã xóa phiếu chấm dự án!'); renderSheet02(fresh, user);
                    });
                });
                panel.querySelectorAll('.btn-admin-reopen-peer').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const fresh = PAStore.getDb();
                        const ev = fresh.peerEvaluations.find(x => x.id === parseInt(btn.dataset.id, 10));
                        if (ev) { ev.status = 'Reopened'; PAStore.addAudit(fresh, user.fullName, 'ReopenPeerEval', 'PeerEvaluation', ev.id, 'Mở lại phiếu đánh giá thành viên.'); PAStore.saveDb(fresh); PAUI.showToast('Đã mở lại phiếu đánh giá thành viên!'); renderSheet02(fresh, user); }
                    });
                });
                panel.querySelectorAll('.btn-admin-del-peer').forEach(btn => {
                    btn.addEventListener('click', () => {
                        if (!confirm('Xóa phiếu đánh giá thành viên này?')) return;
                        const fresh = PAStore.getDb();
                        const id = parseInt(btn.dataset.id, 10);
                        fresh.peerEvaluations = fresh.peerEvaluations.filter(x => x.id !== id);
                        PAStore.addAudit(fresh, user.fullName, 'DeletePeerEval', 'PeerEvaluation', id, 'Xóa phiếu đánh giá thành viên.');
                        PAStore.saveDb(fresh); PAUI.showToast('Đã xóa phiếu đánh giá!'); renderSheet02(fresh, user);
                    });
                });
                return;
            }

            panel.innerHTML = `
                <div class="surface-card p-5 text-center">
                    <h2 class="h4 fw-bold mb-2" style="color:var(--navy-900);">Tài khoản chưa được phân vào Nhóm dự thi</h2>
                    <p class="text-muted mb-0">Tài khoản <strong>${PAUI.escapeHtml(user.fullName)}</strong> hiện không thuộc nhóm nào. Chỉ thành viên thuộc nhóm mới tham gia chấm điểm nội bộ &amp; liên nhóm.</p>
                </div>`;
            return;
        }

        const evalOpen = PAStore.isEvaluationOpen(db.settings);
        const userGroup = db.groups.find(g => g.id === user.groupId);
        const peerCriteria = db.criteria.filter(c => c.scope === 'Peer' && c.isActive).sort((a, b) => a.displayOrder - b.displayOrder);
        const projectCriteria = db.criteria.filter(c => c.scope === 'Project' && c.isActive).sort((a, b) => a.displayOrder - b.displayOrder);
        const maxPeer = peerCriteria.reduce((s, c) => s + c.maxScore, 0);
        const maxProj = projectCriteria.reduce((s, c) => s + c.maxScore, 0);

        const teammates = db.users.filter(u => u.groupId === user.groupId && u.id !== user.id && u.isActive);
        const otherProjects = db.projects.filter(p => p.isActive && p.groupId !== user.groupId).sort((a, b) => a.displayOrder - b.displayOrder);

        const peerTasks = teammates.map(tm => {
            const ev = db.peerEvaluations.find(e => e.evaluatorUserId === user.id && e.targetUserId === tm.id);
            return {
                target: tm,
                status: ev ? ev.status : 'NotStarted',
                scores: ev ? ev.scores : {},
                totalScore: ev ? ev.totalScore : 0,
                comment: ev ? ev.comment : ''
            };
        });

        const projectTasks = otherProjects.map(p => {
            const grp = db.groups.find(g => g.id === p.groupId);
            const ev = db.projectEvaluations.find(e => e.evaluatorGroupId === user.groupId && e.targetProjectId === p.id);
            return {
                project: p,
                groupName: grp?.groupName || '',
                status: ev ? ev.status : 'NotStarted',
                scores: ev ? ev.scores : {},
                totalScore: ev ? ev.totalScore : 0,
                comment: ev ? ev.comment : '',
                updatedBy: ev ? ev.evaluatorUserName : ''
            };
        });

        const peerDone = peerTasks.filter(t => t.status === 'Submitted').length;
        const projDone = projectTasks.filter(t => t.status === 'Submitted').length;

        panel.innerHTML = `
            <div class="row g-3 mb-4">
                <div class="col-md-4">
                    <div class="surface-card p-3 h-100">
                        <div class="small text-muted fw-semibold text-uppercase">Tiến độ Khu vực A (Nội bộ nhóm)</div>
                        <div class="fs-3 fw-bold text-primary mt-1">${peerDone} / ${peerTasks.length}</div>
                        <div class="small text-muted">Thành viên cùng nhóm đã gửi chính thức</div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="surface-card p-3 h-100">
                        <div class="small text-muted fw-semibold text-uppercase">Tiến độ Khu vực B (Chấm dự án khác)</div>
                        <div class="fs-3 fw-bold text-primary mt-1">${projDone} / ${projectTasks.length}</div>
                        <div class="small text-muted">Dự án nhóm bạn đã gửi phiếu chính thức</div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="surface-card p-3 h-100 d-flex flex-column justify-content-between">
                        <div>
                            <div class="small text-muted fw-semibold text-uppercase">Trạng thái cổng chấm điểm</div>
                            <div class="mt-1">
                                <span class="badge ${evalOpen ? 'bg-success' : 'bg-danger'} px-3 py-2">
                                    ${evalOpen ? 'Đang mở nhận phiếu' : 'Cổng đánh giá đang khóa'}
                                </span>
                            </div>
                        </div>
                        <div class="small text-muted mt-2">Chế độ: Chấm tất cả dự án của các nhóm khác</div>
                    </div>
                </div>
            </div>

            <div class="surface-card p-4 mb-4">
                <div class="mb-3 pb-3 border-bottom">
                    <span class="badge bg-primary mb-1">KHU VỰC A</span>
                    <h2 class="h4 fw-bold mb-1" style="color:var(--navy-900);">Đánh giá Thành viên trong cùng nhóm (${PAUI.escapeHtml(userGroup?.groupName || '')})</h2>
                    <p class="text-muted small mb-0">${peerCriteria.length} tiêu chí × 10 điểm = Tối đa <strong>${maxPeer} điểm</strong>. Không cho phép tự đánh giá bản thân.</p>
                </div>
                <div class="row g-4">
                    ${peerTasks.map(task => {
                        const locked = task.status === 'Submitted' || !evalOpen;
                        const [bCls, bTxt] = statusBadge(task.status, false);
                        return `
                        <div class="col-lg-6">
                            <div class="eval-task-card status-${task.status} h-100" data-eval-type="peer" data-target-id="${task.target.id}">
                                <div class="d-flex justify-content-between align-items-start gap-2 mb-3">
                                    <div class="d-flex align-items-center gap-3">
                                        <img src="${PAUI.escapeHtml(task.target.avatarUrl)}" alt="${PAUI.escapeHtml(task.target.fullName)}" class="avatar-sm border" />
                                        <div>
                                            <div class="fw-bold">${PAUI.escapeHtml(task.target.fullName)}</div>
                                            <div class="small text-muted">${PAUI.escapeHtml(task.target.studentCode)} • ${PAUI.escapeHtml(task.target.memberRole || 'Member')}</div>
                                        </div>
                                    </div>
                                    <div class="text-end">
                                        <span class="badge ${bCls} eval-status-badge">${bTxt}</span>
                                        <div class="mt-1 small fw-bold text-primary">Tổng: <span class="eval-total-score">${task.totalScore}</span> / ${maxPeer}</div>
                                    </div>
                                </div>
                                <div class="table-responsive">
                                    <table class="table table-sm align-middle mb-2">
                                        <tbody>
                                            ${peerCriteria.map(c => `
                                            <tr>
                                                <td>
                                                    <div class="fw-semibold small">${c.displayOrder}. ${PAUI.escapeHtml(c.name)}</div>
                                                    <div class="text-muted" style="font-size:0.75rem;">${PAUI.escapeHtml(c.description)}</div>
                                                </td>
                                                <td class="text-end" style="width:110px;">
                                                    <div class="input-group input-group-sm">
                                                        <input type="number" class="form-control score-input eval-score-input" data-criterion-id="${c.id}" min="0" max="${c.maxScore}" step="0.5" value="${task.scores[c.id] ?? ''}" ${locked ? 'disabled' : ''} />
                                                        <span class="input-group-text">/${c.maxScore}</span>
                                                    </div>
                                                </td>
                                            </tr>`).join('')}
                                        </tbody>
                                    </table>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label small fw-semibold mb-1">Nhận xét đóng góp</label>
                                    <textarea class="form-control form-control-sm eval-comment-input" rows="2" placeholder="Nhận xét về tinh thần trách nhiệm, phối hợp..." ${locked ? 'disabled' : ''}>${PAUI.escapeHtml(task.comment)}</textarea>
                                </div>
                                <div class="d-flex gap-2 justify-content-end">
                                    <button type="button" class="btn btn-outline-warning btn-sm fw-semibold btn-eval-draft" ${locked ? 'disabled' : ''}>Lưu nháp</button>
                                    <button type="button" class="btn btn-navy btn-sm fw-semibold btn-eval-submit" ${locked ? 'disabled' : ''}>Gửi đánh giá</button>
                                </div>
                            </div>
                        </div>`;
                    }).join('')}
                </div>
            </div>

            <div class="surface-card p-4">
                <div class="mb-3 pb-3 border-bottom">
                    <span class="badge bg-info text-dark mb-1">KHU VỰC B</span>
                    <h2 class="h4 fw-bold mb-1" style="color:var(--navy-900);">Nhóm đánh giá Dự án của các Nhóm khác</h2>
                    <p class="text-muted small mb-0">${projectCriteria.length} tiêu chí × 10 điểm = Tối đa <strong>${maxProj} điểm</strong>. Không được tự đánh giá dự án của nhóm mình.</p>
                </div>
                <div class="row g-4">
                    ${projectTasks.map(task => {
                        const locked = task.status === 'Submitted' || !evalOpen;
                        const [bCls, bTxt] = statusBadge(task.status, true);
                        return `
                        <div class="col-lg-6">
                            <div class="eval-task-card status-${task.status} h-100" data-eval-type="project" data-target-id="${task.project.id}">
                                <div class="d-flex justify-content-between align-items-start gap-2 mb-3">
                                    <div class="d-flex align-items-center gap-3">
                                        <img src="${PAUI.escapeHtml(task.project.thumbnailUrl)}" alt="${PAUI.escapeHtml(task.project.title)}" class="rounded-3 border" style="width:64px;height:44px;object-fit:cover;" />
                                        <div>
                                            <div class="fw-bold"><span class="text-primary">${PAUI.escapeHtml(task.project.projectCode)}</span> — ${PAUI.escapeHtml(task.project.title)}</div>
                                            <div class="small text-muted">${PAUI.escapeHtml(task.groupName)}${task.updatedBy ? ` • Cập nhật bởi: ${PAUI.escapeHtml(task.updatedBy)}` : ''}</div>
                                        </div>
                                    </div>
                                    <div class="text-end flex-shrink-0">
                                        <span class="badge ${bCls} eval-status-badge">${bTxt}</span>
                                        <div class="mt-1 small fw-bold text-primary">Tổng: <span class="eval-total-score">${task.totalScore}</span> / ${maxProj}</div>
                                    </div>
                                </div>
                                <div class="table-responsive">
                                    <table class="table table-sm align-middle mb-2">
                                        <tbody>
                                            ${projectCriteria.map(c => `
                                            <tr>
                                                <td>
                                                    <div class="fw-semibold small">${c.displayOrder}. ${PAUI.escapeHtml(c.name)}</div>
                                                    <div class="text-muted" style="font-size:0.75rem;">${PAUI.escapeHtml(c.description)}</div>
                                                </td>
                                                <td class="text-end" style="width:110px;">
                                                    <div class="input-group input-group-sm">
                                                        <input type="number" class="form-control score-input eval-score-input" data-criterion-id="${c.id}" min="0" max="${c.maxScore}" step="0.5" value="${task.scores[c.id] ?? ''}" ${locked ? 'disabled' : ''} />
                                                        <span class="input-group-text">/${c.maxScore}</span>
                                                    </div>
                                                </td>
                                            </tr>`).join('')}
                                        </tbody>
                                    </table>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label small fw-semibold mb-1">Nhận xét chuyên môn cho dự án</label>
                                    <textarea class="form-control form-control-sm eval-comment-input" rows="2" placeholder="Góp ý về ý tưởng, UI/UX, tính ứng dụng, demo..." ${locked ? 'disabled' : ''}>${PAUI.escapeHtml(task.comment)}</textarea>
                                </div>
                                <div class="d-flex justify-content-between align-items-center gap-2">
                                    <a href="project-details.html?id=${task.project.id}" class="btn btn-link btn-sm p-0 text-decoration-none">Xem hồ sơ dự án →</a>
                                    <div class="d-flex gap-2">
                                        <button type="button" class="btn btn-outline-warning btn-sm fw-semibold btn-eval-draft" ${locked ? 'disabled' : ''}>Lưu nháp</button>
                                        <button type="button" class="btn btn-navy btn-sm fw-semibold btn-eval-submit" ${locked ? 'disabled' : ''}>Gửi phiếu</button>
                                    </div>
                                </div>
                            </div>
                        </div>`;
                    }).join('')}
                </div>
            </div>`;

        panel.querySelectorAll('.eval-task-card').forEach(card => {
            const recalc = () => {
                let sum = 0;
                card.querySelectorAll('.eval-score-input').forEach(inp => {
                    const v = parseFloat(inp.value);
                    if (!isNaN(v)) sum += v;
                });
                card.querySelector('.eval-total-score').textContent = Math.round(sum * 100) / 100;
            };
            card.querySelectorAll('.eval-score-input').forEach(inp => inp.addEventListener('input', recalc));

            const handleSave = (submit) => {
                if (submit && !confirm('Sau khi gửi chính thức, bạn sẽ không thể chỉnh sửa phiếu này nữa (trừ khi Admin mở lại). Bạn chắc chắn muốn gửi?')) {
                    return;
                }
                const type = card.dataset.evalType;
                const targetId = parseInt(card.dataset.targetId, 10);
                const scores = {};
                card.querySelectorAll('.eval-score-input').forEach(inp => {
                    if (inp.value !== '') scores[inp.dataset.criterionId] = parseFloat(inp.value);
                });
                const comment = card.querySelector('.eval-comment-input').value;
                const res = type === 'peer'
                    ? PAStore.savePeerEvaluation(targetId, scores, comment, submit)
                    : PAStore.saveProjectEvaluation(targetId, scores, comment, submit);

                PAUI.showToast(res.message, res.success);
                if (res.success) {
                    const freshDb = PAStore.getDb();
                    const freshUser = PAStore.getCurrentUser();
                    renderHero(freshDb, freshUser, PAStore.getVoteRankings(freshDb), PAStore.getTopIndividuals(freshDb, 3));
                    renderSheet02(freshDb, freshUser);
                }
            };

            card.querySelector('.btn-eval-draft')?.addEventListener('click', () => handleSave(false));
            card.querySelector('.btn-eval-submit')?.addEventListener('click', () => handleSave(true));
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        PAUI.renderChrome('home');
        initSheets();

        const db = PAStore.getDb();
        const user = PAStore.getCurrentUser();
        const rankingsData = PAStore.getVoteRankings(db);
        const topIndividuals = PAStore.getTopIndividuals(db, 3);

        renderHero(db, user, rankingsData, topIndividuals);
        renderSheet01(db, user, rankingsData);
        renderSheet02(db, user);

        document.getElementById('projectSearchInput')?.addEventListener('input', applyFilterAndSort);
        document.getElementById('projectCategoryFilter')?.addEventListener('change', applyFilterAndSort);
        document.getElementById('projectSortSelect')?.addEventListener('change', applyFilterAndSort);
    });
})();

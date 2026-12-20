(function () {
    document.addEventListener('DOMContentLoaded', () => {
        PAUI.renderChrome('rankings');
        const db = PAStore.getDb();
        const user = PAStore.getCurrentUser();
        const isAdmin = user && user.role === 'Admin';
        const showResults = db.settings.resultsPublished || isAdmin;

        const { rankings: voteRankings, totalValidVotes } = PAStore.getVoteRankings(db);
        const scoreRankings = PAStore.getProjectScoreRankings(db);
        const topIndividuals = PAStore.getTopIndividuals(db, 3);
        const voteWinner = voteRankings[0];
        const scoreWinner = scoreRankings[0];

        const main = document.getElementById('rankingsMain');
        const heroHtml = `
        <div class="hero-banner mb-4">
            <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 position-relative" style="z-index:1;">
                <div>
                    <span class="badge bg-warning text-dark fw-bold mb-2 px-3 py-2 rounded-pill">TỔNG HỢP 3 KẾT QUẢ ĐỘC LẬP</span>
                    <h1 class="fw-bold mb-1">Bảng xếp hạng &amp; Vinh danh PROJECT AWARDS</h1>
                    <p class="text-white-50 mb-0">Chỉ tính phiếu hợp lệ đã gửi chính thức — không tính phiếu nháp, phiếu trùng hoặc phiếu bị vô hiệu hóa.</p>
                </div>
                <div>
                    ${db.settings.resultsPublished
                        ? '<span class="badge bg-success fs-6 px-3 py-2 rounded-pill">Đã công bố chính thức</span>'
                        : '<span class="badge bg-warning text-dark fs-6 px-3 py-2 rounded-pill">Chờ Admin công bố chính thức</span>'}
                </div>
            </div>
        </div>`;

        if (!showResults) {
            main.innerHTML = heroHtml + `
            <div class="surface-card p-5 text-center">
                <h2 class="h4 fw-bold mb-2">Kết quả cuộc thi chưa được công bố</h2>
                <p class="text-muted mb-4">Ban tổ chức sẽ công bố kết quả chính thức sau khi kết thúc thời gian bình chọn và chấm điểm.</p>
                <a href="index.html" class="btn btn-navy px-4 rounded-pill">Quay lại Trang chủ</a>
            </div>`;
            return;
        }

        const podiumHtml = topIndividuals.length === 0
            ? '<div class="alert alert-light border mb-0">Chưa có phiếu đánh giá cá nhân chính thức nào.</div>'
            : `<div class="row g-4">${topIndividuals.map(p => {
                const medal = p.rank === 1 ? 'HẠNG 1 • XUẤT SẮC NHẤT' : (p.rank === 2 ? 'HẠNG 2 • Á QUÂN' : 'HẠNG 3 • VINH DANH');
                const badgeColor = p.rank === 1 ? 'bg-warning text-dark' : (p.rank === 2 ? 'bg-secondary' : 'bg-primary');
                return `
                <div class="col-md-4">
                    <div class="podium-card rank-${p.rank} h-100">
                        <span class="badge ${badgeColor} px-3 py-2 rounded-pill mb-3">${medal}</span>
                        <div class="mb-3">
                            <img src="${PAUI.escapeHtml(p.avatarUrl)}" alt="${PAUI.escapeHtml(p.fullName)}" class="avatar-ring" />
                        </div>
                        <h3 class="h5 fw-bold mb-1" style="color:var(--navy-900);">${PAUI.escapeHtml(p.fullName)}</h3>
                        <div class="small text-muted mb-2">${PAUI.escapeHtml(p.studentCode)} • ${PAUI.escapeHtml(p.groupName)}</div>
                        <div class="display-6 fw-bold text-primary mb-1">${p.averageScore.toFixed(2)} <span class="fs-6 text-muted fw-normal">/ 50</span></div>
                        <div class="small text-muted">Từ <strong>${p.validEvaluationCount}</strong> phiếu đánh giá hợp lệ (Tổng ${p.totalScoreReceived} điểm)</div>
                    </div>
                </div>`;
            }).join('')}</div>`;

        main.innerHTML = heroHtml + `
        <div class="surface-card p-4 mb-4">
            <div class="mb-3">
                <span class="badge bg-warning text-dark mb-1">KẾT QUẢ 3</span>
                <h2 class="h4 fw-bold mb-0" style="color:var(--navy-900);">TOP 3 CÁ NHÂN XUẤT SẮC NHẤT</h2>
                <small class="text-muted">Công thức độc lập: Điểm cá nhân = Tổng điểm nhận được từ thành viên cùng nhóm / Số phiếu hợp lệ (không gộp điểm vote dự án).</small>
            </div>
            ${podiumHtml}
        </div>

        <div class="row g-4">
            <div class="col-lg-6">
                <div class="surface-card p-4 h-100">
                    <span class="badge bg-primary mb-1">KẾT QUẢ 1</span>
                    <h2 class="h4 fw-bold mb-1" style="color:var(--navy-900);">Giải nhất Dự án (Bình chọn)</h2>
                    <p class="small text-muted mb-3">Dựa trên tổng số lượt bình chọn hợp lệ (Tổng cộng: <strong>${totalValidVotes}</strong> phiếu).</p>
                    ${voteWinner ? `
                    <div class="alert alert-warning border-warning mb-3">
                        <div class="small fw-bold text-uppercase">Dẫn đầu bình chọn (#1)</div>
                        <div class="fw-bold fs-6">${PAUI.escapeHtml(voteWinner.projectCode)} — ${PAUI.escapeHtml(voteWinner.title)}</div>
                        <div class="small">${PAUI.escapeHtml(voteWinner.groupName)} • <strong>${voteWinner.validVotes} phiếu</strong> (${voteWinner.percentage}%)</div>
                    </div>` : ''}
                    <div style="height: 240px;" class="mb-3"><canvas id="rankVoteChart"></canvas></div>
                    <div class="table-responsive" style="max-height: 360px; overflow-y: auto;">
                        <table class="table table-sm table-hover align-middle mb-0">
                            <thead class="table-light">
                                <tr><th>Hạng</th><th>Dự án</th><th class="text-end">Phiếu</th><th class="text-end">%</th></tr>
                            </thead>
                            <tbody>
                                ${voteRankings.map(item => `
                                <tr>
                                    <td><span class="badge ${item.rank === 1 ? 'bg-warning text-dark' : 'bg-light text-dark border'}">#${item.rank}</span></td>
                                    <td>
                                        <a href="project-details.html?id=${item.projectId}" class="fw-semibold text-decoration-none">${PAUI.escapeHtml(item.projectCode)} — ${PAUI.escapeHtml(item.title)}</a>
                                        <div class="small text-muted">${PAUI.escapeHtml(item.groupName)}</div>
                                    </td>
                                    <td class="text-end fw-bold">${item.validVotes}</td>
                                    <td class="text-end text-muted">${item.percentage}%</td>
                                </tr>`).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <div class="col-lg-6">
                <div class="surface-card p-4 h-100">
                    <span class="badge bg-info text-dark mb-1">KẾT QUẢ 2</span>
                    <h2 class="h4 fw-bold mb-1" style="color:var(--navy-900);">Bảng xếp hạng Dự án (Chấm điểm liên nhóm)</h2>
                    <p class="small text-muted mb-3">Dựa trên điểm trung bình (thang 50) từ phiếu chính thức của các nhóm khác.</p>
                    ${scoreWinner && scoreWinner.evaluationCount > 0 ? `
                    <div class="alert alert-primary border-primary mb-3">
                        <div class="small fw-bold text-uppercase">Điểm chuyên môn cao nhất (#1)</div>
                        <div class="fw-bold fs-6">${PAUI.escapeHtml(scoreWinner.projectCode)} — ${PAUI.escapeHtml(scoreWinner.title)}</div>
                        <div class="small">${PAUI.escapeHtml(scoreWinner.groupName)} • <strong>${scoreWinner.averageScore.toFixed(2)} / 50 điểm</strong> (${scoreWinner.evaluationCount} phiếu)</div>
                    </div>` : ''}
                    <div style="height: 240px;" class="mb-3"><canvas id="rankScoreChart"></canvas></div>
                    <div class="table-responsive" style="max-height: 360px; overflow-y: auto;">
                        <table class="table table-sm table-hover align-middle mb-0">
                            <thead class="table-light">
                                <tr><th>Hạng</th><th>Dự án</th><th class="text-end">Điểm TB</th><th class="text-end">Số phiếu</th></tr>
                            </thead>
                            <tbody>
                                ${scoreRankings.map(item => `
                                <tr>
                                    <td><span class="badge ${item.rank === 1 ? 'bg-primary' : 'bg-light text-dark border'}">#${item.rank}</span></td>
                                    <td>
                                        <a href="project-details.html?id=${item.projectId}" class="fw-semibold text-decoration-none">${PAUI.escapeHtml(item.projectCode)} — ${PAUI.escapeHtml(item.title)}</a>
                                        <div class="small text-muted">${PAUI.escapeHtml(item.groupName)}</div>
                                    </td>
                                    <td class="text-end fw-bold text-primary">${item.evaluationCount > 0 ? item.averageScore.toFixed(2) : '--'}</td>
                                    <td class="text-end text-muted">${item.evaluationCount}</td>
                                </tr>`).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>`;

        if (typeof Chart !== 'undefined') {
            new Chart(document.getElementById('rankVoteChart'), {
                type: 'bar',
                data: {
                    labels: voteRankings.map(x => x.projectCode),
                    datasets: [{ label: 'Phiếu bình chọn', data: voteRankings.map(x => x.validVotes), backgroundColor: '#2563EB', borderRadius: 5 }]
                },
                options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } }
            });
            new Chart(document.getElementById('rankScoreChart'), {
                type: 'bar',
                data: {
                    labels: scoreRankings.map(x => x.projectCode),
                    datasets: [{ label: 'Điểm TB (/50)', data: scoreRankings.map(x => x.averageScore), backgroundColor: '#0B1F3A', borderRadius: 5 }]
                },
                options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, max: 50 } } }
            });
        }
    });
})();

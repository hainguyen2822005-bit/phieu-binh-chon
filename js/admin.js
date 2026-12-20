(function () {
    let activeTab = 'overview';
    let voteChart = null;
    let scoreChart = null;

    function renderAdmin() {
        PAUI.renderChrome('admin');
        const user = PAStore.getCurrentUser();
        const main = document.getElementById('adminMain');

        if (!user || user.role !== 'Admin') {
            main.innerHTML = `
            <div class="surface-card p-5 text-center">
                <h2 class="h4 fw-bold mb-2 text-danger">Không có quyền truy cập</h2>
                <p class="text-muted mb-4">Trang này chỉ dành cho Quản trị viên (Admin). Vui lòng đăng nhập bằng tài khoản Admin.</p>
                <a href="login.html?returnUrl=admin.html" class="btn btn-navy px-4 rounded-pill">Đăng nhập Admin</a>
            </div>`;
            return;
        }

        const db = PAStore.getDb();
        const votingOpen = PAStore.isVotingOpen(db.settings);
        const evalOpen = PAStore.isEvaluationOpen(db.settings);
        const { rankings: voteRankings, totalValidVotes } = PAStore.getVoteRankings(db);
        const scoreRankings = PAStore.getProjectScoreRankings(db);
        const topIndividuals = PAStore.getTopIndividuals(db, 3);

        const submittedPeer = db.peerEvaluations.filter(e => e.status === 'Submitted').length;
        const expectedPeer = db.groups.reduce((sum, g) => {
            const cnt = db.users.filter(u => u.groupId === g.id && u.isActive).length;
            return sum + (cnt > 1 ? cnt * (cnt - 1) : 0);
        }, 0);
        const peerPct = expectedPeer > 0 ? Math.round((submittedPeer * 1000) / expectedPeer) / 10 : 0;

        const submittedProj = db.projectEvaluations.filter(e => e.status === 'Submitted').length;
        const expectedProj = db.groups.length * Math.max(0, db.projects.filter(p => p.isActive).length - 1);
        const projPct = expectedProj > 0 ? Math.round((submittedProj * 1000) / expectedProj) / 10 : 0;

        const tabCls = (t) => activeTab === t ? 'active' : '';
        const paneCls = (t) => activeTab === t ? 'show active' : '';

        main.innerHTML = `
        <div class="hero-banner mb-4">
            <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 position-relative" style="z-index:1;">
                <div>
                    <span class="badge bg-warning text-dark fw-bold mb-2 px-3 py-2 rounded-pill">BẢNG ĐIỀU KHIỂN QUẢN TRỊ VIÊN</span>
                    <h1 class="fw-bold mb-1">Admin Dashboard — PROJECT AWARDS</h1>
                    <p class="text-white-50 mb-0">Quản lý toàn bộ tài khoản, nhóm, 16 dự án, thời gian, tiêu chí, tiến độ và lịch sử thao tác.</p>
                </div>
                <div class="d-flex flex-wrap gap-2 align-items-center">
                    <span class="badge ${votingOpen ? 'bg-success' : 'bg-danger'} px-3 py-2">Vote: ${votingOpen ? 'Mở' : 'Đóng'}</span>
                    <span class="badge ${evalOpen ? 'bg-info text-dark' : 'bg-secondary'} px-3 py-2">Đánh giá: ${evalOpen ? 'Mở' : 'Đóng'}</span>
                    <span class="badge ${db.settings.resultsPublished ? 'bg-primary' : 'bg-warning text-dark'} px-3 py-2">
                        Kết quả: ${db.settings.resultsPublished ? 'Đã công bố' : 'Chưa công bố'}
                    </span>
                </div>
            </div>
        </div>

        <div class="surface-card p-3 mb-4">
            <ul class="nav nav-pills flex-wrap gap-1" id="adminTabs" role="tablist">
                <li class="nav-item"><button class="nav-link ${tabCls('overview')}" data-tab="overview" data-bs-toggle="pill" data-bs-target="#tab-overview" type="button">Tổng quan &amp; Biểu đồ</button></li>
                <li class="nav-item"><button class="nav-link ${tabCls('settings')}" data-tab="settings" data-bs-toggle="pill" data-bs-target="#tab-settings" type="button">Thời gian &amp; Cấu hình</button></li>
                <li class="nav-item"><button class="nav-link ${tabCls('projects')}" data-tab="projects" data-bs-toggle="pill" data-bs-target="#tab-projects" type="button">16 Dự án</button></li>
                <li class="nav-item"><button class="nav-link ${tabCls('users')}" data-tab="users" data-bs-toggle="pill" data-bs-target="#tab-users" type="button">Tài khoản (${db.users.length})</button></li>
                <li class="nav-item"><button class="nav-link ${tabCls('groups')}" data-tab="groups" data-bs-toggle="pill" data-bs-target="#tab-groups" type="button">Nhóm &amp; Thành viên</button></li>
                <li class="nav-item"><button class="nav-link ${tabCls('criteria')}" data-tab="criteria" data-bs-toggle="pill" data-bs-target="#tab-criteria" type="button">Tiêu chí chấm điểm</button></li>
                <li class="nav-item"><button class="nav-link ${tabCls('monitoring')}" data-tab="monitoring" data-bs-toggle="pill" data-bs-target="#tab-monitoring" type="button">Tiến độ &amp; Mở lại phiếu</button></li>
                <li class="nav-item"><button class="nav-link ${tabCls('audit')}" data-tab="audit" data-bs-toggle="pill" data-bs-target="#tab-audit" type="button">Lịch sử thao tác (${db.auditLogs.length})</button></li>
            </ul>
        </div>

        <div class="tab-content">
            <!-- OVERVIEW -->
            <div class="tab-pane fade ${paneCls('overview')}" id="tab-overview">
                <div class="row g-3 mb-4">
                    <div class="col-md-3">
                        <div class="surface-card p-3">
                            <div class="small text-muted">Tổng tài khoản / Dự án</div>
                            <div class="fs-3 fw-bold text-primary">${db.users.length} <span class="fs-6 text-muted fw-normal">/ ${db.projects.length} dự án</span></div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="surface-card p-3">
                            <div class="small text-muted">Phiếu bình chọn hợp lệ</div>
                            <div class="fs-3 fw-bold text-success">${totalValidVotes} <span class="fs-6 text-muted fw-normal">/ ${db.votes.length} tổng</span></div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="surface-card p-3">
                            <div class="small text-muted">Tiến độ đánh giá thành viên</div>
                            <div class="fs-4 fw-bold text-primary">${submittedPeer} / ${expectedPeer} (${peerPct}%)</div>
                            <div class="progress mt-2" style="height:6px;"><div class="progress-bar bg-primary" style="width:${peerPct}%"></div></div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="surface-card p-3">
                            <div class="small text-muted">Tiến độ chấm dự án liên nhóm</div>
                            <div class="fs-4 fw-bold text-info">${submittedProj} / ${expectedProj} (${projPct}%)</div>
                            <div class="progress mt-2" style="height:6px;"><div class="progress-bar bg-info" style="width:${projPct}%"></div></div>
                        </div>
                    </div>
                </div>

                <div class="row g-4">
                    <div class="col-lg-6">
                        <div class="surface-card p-4 h-100">
                            <h3 class="h6 fw-bold mb-3">Biểu đồ Phiếu bình chọn (16 dự án)</h3>
                            <div style="height:260px;"><canvas id="adminVoteChart"></canvas></div>
                        </div>
                    </div>
                    <div class="col-lg-6">
                        <div class="surface-card p-4 h-100">
                            <h3 class="h6 fw-bold mb-3">Biểu đồ Điểm trung bình Dự án (/50)</h3>
                            <div style="height:260px;"><canvas id="adminScoreChart"></canvas></div>
                        </div>
                    </div>
                </div>

                <div class="surface-card p-4 mt-4">
                    <h3 class="h5 fw-bold mb-3">Top 3 Cá nhân Xuất sắc hiện tại</h3>
                    <div class="row g-3">
                        ${topIndividuals.map(p => `
                        <div class="col-md-4">
                            <div class="border rounded-3 p-3 d-flex align-items-center gap-3">
                                <span class="badge bg-warning text-dark fs-6">#${p.rank}</span>
                                <img src="${PAUI.escapeHtml(p.avatarUrl)}" alt="${PAUI.escapeHtml(p.fullName)}" class="avatar-sm border" />
                                <div>
                                    <div class="fw-bold">${PAUI.escapeHtml(p.fullName)}</div>
                                    <div class="small text-muted">${PAUI.escapeHtml(p.groupName)} • <strong>${p.averageScore.toFixed(2)}</strong> đ (${p.validEvaluationCount} phiếu)</div>
                                </div>
                            </div>
                        </div>`).join('')}
                    </div>
                </div>
            </div>

            <!-- SETTINGS -->
            <div class="tab-pane fade ${paneCls('settings')}" id="tab-settings">
                <div class="surface-card p-4">
                    <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <h2 class="h5 fw-bold mb-0">Cấu hình Cuộc thi, Quy tắc &amp; Công bố Kết quả</h2>
                        <button type="button" id="btnResetDemo" class="btn btn-outline-danger btn-sm">Khôi phục dữ liệu mẫu mặc định</button>
                    </div>
                    <form id="settingsForm">
                        <div class="row g-3">
                            <div class="col-12">
                                <label class="form-label fw-semibold">Tên cuộc thi</label>
                                <input type="text" id="cfgName" class="form-control" value="${PAUI.escapeHtml(db.settings.competitionName)}" required />
                            </div>
                            <div class="col-md-6">
                                <div class="border rounded-3 p-3 h-100">
                                    <h3 class="h6 fw-bold text-primary mb-3">1. Quy tắc Bình chọn (Sheet 01)</h3>
                                    <div class="form-check form-switch mb-2">
                                        <input class="form-check-input" type="checkbox" id="cfgVotingEnabled" ${db.settings.isVotingEnabled ? 'checked' : ''} />
                                        <label class="form-check-label fw-semibold" for="cfgVotingEnabled">Mở cổng bình chọn</label>
                                    </div>
                                    <div class="form-check mb-2">
                                        <input class="form-check-input" type="checkbox" id="cfgAllowSelf" ${db.settings.allowSelfGroupVote ? 'checked' : ''} />
                                        <label class="form-check-label small" for="cfgAllowSelf">Cho phép bình chọn dự án của chính nhóm mình</label>
                                    </div>
                                    <div class="form-check">
                                        <input class="form-check-input" type="checkbox" id="cfgAllowChange" ${db.settings.allowVoteChange ? 'checked' : ''} />
                                        <label class="form-check-label small" for="cfgAllowChange">Cho phép thay đổi phiếu sau khi bình chọn</label>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="border rounded-3 p-3 h-100">
                                    <h3 class="h6 fw-bold text-primary mb-3">2. Đánh giá (Sheet 02) &amp; Công bố</h3>
                                    <div class="form-check form-switch mb-2">
                                        <input class="form-check-input" type="checkbox" id="cfgEvalEnabled" ${db.settings.isEvaluationEnabled ? 'checked' : ''} />
                                        <label class="form-check-label fw-semibold" for="cfgEvalEnabled">Mở cổng đánh giá &amp; chấm điểm</label>
                                    </div>
                                    <div class="form-check form-switch">
                                        <input class="form-check-input" type="checkbox" id="cfgPublished" ${db.settings.resultsPublished ? 'checked' : ''} />
                                        <label class="form-check-label fw-semibold" for="cfgPublished">Công bố Bảng xếp hạng &amp; Top 3 công khai</label>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <button type="submit" class="btn btn-navy mt-3 px-4">Lưu cấu hình</button>
                    </form>
                </div>
            </div>

            <!-- PROJECTS -->
            <div class="tab-pane fade ${paneCls('projects')}" id="tab-projects">
                <div class="surface-card p-4">
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <h2 class="h5 fw-bold mb-0">Danh sách Dự án dự thi (${db.projects.length})</h2>
                        <button type="button" id="btnAddProject" class="btn btn-navy btn-sm">+ Thêm dự án mới</button>
                    </div>
                    <div class="table-responsive">
                        <table class="table table-sm table-hover align-middle">
                            <thead class="table-light">
                                <tr><th>Mã</th><th>Tên dự án</th><th>Nhóm</th><th>Lĩnh vực</th><th>Trạng thái</th><th class="text-end">Thao tác</th></tr>
                            </thead>
                            <tbody>
                                ${db.projects.map(p => {
                                    const g = db.groups.find(x => x.id === p.groupId);
                                    return `
                                    <tr>
                                        <td><span class="fw-bold text-primary">${PAUI.escapeHtml(p.projectCode)}</span></td>
                                        <td>${PAUI.escapeHtml(p.title)}</td>
                                        <td class="small text-muted">${PAUI.escapeHtml(g?.groupName || '')}</td>
                                        <td><span class="badge bg-light text-dark border">${PAUI.escapeHtml(p.category)}</span></td>
                                        <td><span class="badge ${p.isActive ? 'bg-success' : 'bg-secondary'}">${p.isActive ? 'Hiển thị' : 'Đang ẩn'}</span></td>
                                        <td class="text-end text-nowrap">
                                            <a href="project-details.html?id=${p.id}" class="btn btn-outline-primary btn-sm">Xem</a>
                                            <button type="button" class="btn btn-outline-secondary btn-sm btn-edit-proj" data-id="${p.id}">Sửa</button>
                                            <button type="button" class="btn btn-outline-warning btn-sm btn-toggle-proj" data-id="${p.id}">${p.isActive ? 'Ẩn' : 'Hiện'}</button>
                                            <button type="button" class="btn btn-outline-danger btn-sm btn-del-proj" data-id="${p.id}">Xóa</button>
                                        </td>
                                    </tr>`;
                                }).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <!-- USERS -->
            <div class="tab-pane fade ${paneCls('users')}" id="tab-users">
                <div class="surface-card p-4">
                    <h2 class="h5 fw-bold mb-3">Quản lý Tài khoản (${db.users.length})</h2>
                    <form id="addUserForm" class="row g-2 align-items-end bg-light border rounded-3 p-3 mb-3">
                        <div class="col-md-2">
                            <label class="form-label small fw-semibold mb-1">Username</label>
                            <input type="text" id="newUsername" class="form-control form-control-sm" placeholder="vd: gv_02" required />
                        </div>
                        <div class="col-md-3">
                            <label class="form-label small fw-semibold mb-1">Họ và tên</label>
                            <input type="text" id="newFullName" class="form-control form-control-sm" placeholder="Nguyễn Văn A" required />
                        </div>
                        <div class="col-md-2">
                            <label class="form-label small fw-semibold mb-1">Mật khẩu</label>
                            <input type="text" id="newPassword" class="form-control form-control-sm" value="123456" required />
                        </div>
                        <div class="col-md-2">
                            <label class="form-label small fw-semibold mb-1">Vai trò</label>
                            <select id="newRole" class="form-select form-select-sm">
                                <option value="Member">Member</option>
                                <option value="Admin">Admin</option>
                            </select>
                        </div>
                        <div class="col-md-2">
                            <label class="form-label small fw-semibold mb-1">Nhóm</label>
                            <select id="newGroupId" class="form-select form-select-sm">
                                <option value="">Không thuộc nhóm</option>
                                ${db.groups.map(g => `<option value="${g.id}">${PAUI.escapeHtml(g.groupName)}</option>`).join('')}
                            </select>
                        </div>
                        <div class="col-md-1 d-grid">
                            <button type="submit" class="btn btn-navy btn-sm">Thêm</button>
                        </div>
                    </form>
                    <div class="table-responsive" style="max-height: 500px; overflow-y: auto;">
                        <table class="table table-sm table-hover align-middle">
                            <thead class="table-light">
                                <tr><th>Username</th><th>Họ tên</th><th>Nhóm</th><th>Vai trò</th><th>Trạng thái</th><th class="text-end">Thao tác Admin</th></tr>
                            </thead>
                            <tbody>
                                ${db.users.map(u => `
                                    <tr>
                                        <td class="fw-semibold">${PAUI.escapeHtml(u.username)}</td>
                                        <td>${PAUI.escapeHtml(u.fullName)}<div class="small text-muted">${PAUI.escapeHtml(u.studentCode)}</div></td>
                                        <td>
                                            <select class="form-select form-select-sm sel-user-group" data-id="${u.id}" ${u.id === user.id ? 'disabled' : ''}>
                                                <option value="">-- Không nhóm --</option>
                                                ${db.groups.map(g => `<option value="${g.id}" ${u.groupId === g.id ? 'selected' : ''}>${PAUI.escapeHtml(g.groupName)}</option>`).join('')}
                                            </select>
                                        </td>
                                        <td>
                                            <select class="form-select form-select-sm sel-user-role" data-id="${u.id}" ${u.id === user.id ? 'disabled' : ''}>
                                                <option value="Member" ${u.role === 'Member' ? 'selected' : ''}>Member</option>
                                                <option value="Admin" ${u.role === 'Admin' ? 'selected' : ''}>Admin</option>
                                            </select>
                                        </td>
                                        <td><span class="badge ${u.isActive ? 'bg-success' : 'bg-secondary'}">${u.isActive ? 'Hoạt động' : 'Đã khóa'}</span></td>
                                        <td class="text-end text-nowrap">
                                            ${u.id !== user.id ? `
                                                <button type="button" class="btn btn-outline-secondary btn-sm btn-toggle-user" data-id="${u.id}">${u.isActive ? 'Khóa' : 'Mở'}</button>
                                                <button type="button" class="btn btn-outline-danger btn-sm btn-del-user" data-id="${u.id}">Xóa</button>
                                            ` : '<span class="small text-muted">Đang đăng nhập</span>'}
                                        </td>
                                    </tr>`).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <!-- GROUPS -->
            <div class="tab-pane fade ${paneCls('groups')}" id="tab-groups">
                <div class="surface-card p-4">
                    <h2 class="h5 fw-bold mb-3">16 Nhóm &amp; Thành viên</h2>
                    <div class="row g-3">
                        ${db.groups.map(g => {
                            const mems = db.users.filter(u => u.groupId === g.id);
                            return `
                            <div class="col-md-6 col-lg-4">
                                <div class="border rounded-3 p-3 h-100">
                                    <div class="fw-bold text-primary">${PAUI.escapeHtml(g.groupCode)} — ${PAUI.escapeHtml(g.groupName)}</div>
                                    <ul class="list-unstyled small mt-2 mb-0">
                                        ${mems.map(m => `<li>• <strong>${PAUI.escapeHtml(m.fullName)}</strong> (${PAUI.escapeHtml(m.username)} - ${PAUI.escapeHtml(m.memberRole || 'Member')})</li>`).join('')}
                                    </ul>
                                </div>
                            </div>`;
                        }).join('')}
                    </div>
                </div>
            </div>

            <!-- CRITERIA -->
            <div class="tab-pane fade ${paneCls('criteria')}" id="tab-criteria">
                <div class="surface-card p-4">
                    <h2 class="h5 fw-bold mb-3">Tiêu chí chấm điểm</h2>
                    <div class="table-responsive">
                        <table class="table table-sm align-middle">
                            <thead class="table-light">
                                <tr><th>Phạm vi</th><th>Mã</th><th>Tên tiêu chí</th><th>Mô tả</th><th class="text-end">Điểm tối đa</th></tr>
                            </thead>
                            <tbody>
                                ${db.criteria.map(c => `
                                <tr>
                                    <td><span class="badge ${c.scope === 'Peer' ? 'bg-primary' : 'bg-info text-dark'}">${c.scope}</span></td>
                                    <td class="fw-semibold">${PAUI.escapeHtml(c.code)}</td>
                                    <td class="fw-semibold">${PAUI.escapeHtml(c.name)}</td>
                                    <td class="small text-muted">${PAUI.escapeHtml(c.description)}</td>
                                    <td class="text-end fw-bold">${c.maxScore}</td>
                                </tr>`).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <!-- MONITORING -->
            <div class="tab-pane fade ${paneCls('monitoring')}" id="tab-monitoring">
                <div class="surface-card p-4 mb-4">
                    <h2 class="h5 fw-bold mb-2">Quản lý Phiếu Bình chọn (${db.votes.length} phiếu)</h2>
                    <p class="small text-muted">Admin có thể vô hiệu hóa phiếu bất thường hoặc khôi phục lại phiếu hợp lệ.</p>
                    <div class="table-responsive" style="max-height: 300px; overflow-y: auto;">
                        <table class="table table-sm table-hover align-middle">
                            <thead class="table-light">
                                <tr><th>Người bình chọn</th><th>Dự án</th><th>Thời gian</th><th>Trạng thái</th><th class="text-end">Thao tác</th></tr>
                            </thead>
                            <tbody>
                                ${db.votes.map(v => {
                                    const u = db.users.find(x => x.id === v.userId);
                                    const p = db.projects.find(x => x.id === v.projectId);
                                    return `
                                    <tr>
                                        <td class="fw-semibold">${PAUI.escapeHtml(u?.fullName || '')} <span class="small text-muted">(${PAUI.escapeHtml(u?.username || '')})</span></td>
                                        <td><span class="text-primary fw-bold">${PAUI.escapeHtml(p?.projectCode || '')}</span></td>
                                        <td class="small text-muted">${PAUI.formatDateTime(v.updatedAt)}</td>
                                        <td><span class="badge ${v.isValid ? 'bg-success' : 'bg-danger'}">${v.isValid ? 'Hợp lệ' : 'Vô hiệu'}</span></td>
                                        <td class="text-end">
                                            <button type="button" class="btn btn-outline-warning btn-sm btn-toggle-vote" data-id="${v.id}">${v.isValid ? 'Hủy hiệu lực' : 'Khôi phục'}</button>
                                            <button type="button" class="btn btn-outline-danger btn-sm btn-del-vote" data-id="${v.id}">Xóa</button>
                                        </td>
                                    </tr>`;
                                }).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div class="surface-card p-4">
                    <h2 class="h5 fw-bold mb-2">Phiếu Chấm điểm Dự án đã gửi &amp; Mở lại phiếu</h2>
                    <p class="small text-muted">Admin có thể mở lại phiếu chấm điểm dự án hoặc xóa phiếu để nhóm chấm lại.</p>
                    <div class="table-responsive" style="max-height: 360px; overflow-y: auto;">
                        <table class="table table-sm table-hover align-middle">
                            <thead class="table-light">
                                <tr><th>Loại</th><th>Nhóm chấm</th><th>Đối tượng</th><th>Điểm</th><th>Trạng thái</th><th class="text-end">Thao tác</th></tr>
                            </thead>
                            <tbody>
                                ${db.projectEvaluations.map(ev => {
                                    const g = db.groups.find(x => x.id === ev.evaluatorGroupId);
                                    const p = db.projects.find(x => x.id === ev.targetProjectId);
                                    return `
                                    <tr>
                                        <td><span class="badge bg-info text-dark">Dự án</span></td>
                                        <td>${PAUI.escapeHtml(g?.groupName || '')}</td>
                                        <td>${PAUI.escapeHtml(p?.projectCode || '')}</td>
                                        <td class="fw-bold">${ev.totalScore}</td>
                                        <td><span class="badge ${ev.status === 'Submitted' ? 'bg-success' : 'bg-warning text-dark'}">${ev.status}</span></td>
                                        <td class="text-end">
                                            ${ev.status === 'Submitted' ? `<button type="button" class="btn btn-outline-primary btn-sm btn-reopen-proj" data-id="${ev.id}">Mở lại</button>` : '<span class="small text-muted">--</span>'}
                                        </td>
                                    </tr>`;
                                }).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <!-- AUDIT -->
            <div class="tab-pane fade ${paneCls('audit')}" id="tab-audit">
                <div class="surface-card p-4">
                    <h2 class="h5 fw-bold mb-3">Lịch sử thao tác (${db.auditLogs.length})</h2>
                    <div class="table-responsive" style="max-height: 460px; overflow-y: auto;">
                        <table class="table table-sm align-middle">
                            <thead class="table-light">
                                <tr><th>Thời gian</th><th>Người thực hiện</th><th>Hành động</th><th>Chi tiết</th></tr>
                            </thead>
                            <tbody>
                                ${db.auditLogs.slice(0, 100).map(l => `
                                <tr>
                                    <td class="small text-muted">${PAUI.formatDateTime(l.createdAt)}</td>
                                    <td class="fw-semibold">${PAUI.escapeHtml(l.actorName)}</td>
                                    <td><span class="badge bg-light text-dark border">${PAUI.escapeHtml(l.action)}</span></td>
                                    <td class="small">${PAUI.escapeHtml(l.details)}</td>
                                </tr>`).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>`;

        // Tab tracking
        main.querySelectorAll('#adminTabs button[data-tab]').forEach(btn => {
            btn.addEventListener('shown.bs.tab', () => { activeTab = btn.dataset.tab; });
        });

        // Charts
        if (typeof Chart !== 'undefined') {
            if (voteChart) voteChart.destroy();
            if (scoreChart) scoreChart.destroy();

            voteChart = new Chart(document.getElementById('adminVoteChart'), {
                type: 'bar',
                data: {
                    labels: voteRankings.map(x => x.projectCode),
                    datasets: [{ label: 'Phiếu', data: voteRankings.map(x => x.validVotes), backgroundColor: '#2563EB', borderRadius: 4 }]
                },
                options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } }
            });

            scoreChart = new Chart(document.getElementById('adminScoreChart'), {
                type: 'bar',
                data: {
                    labels: scoreRankings.map(x => x.projectCode),
                    datasets: [{ label: 'Điểm TB', data: scoreRankings.map(x => x.averageScore), backgroundColor: '#0B1F3A', borderRadius: 4 }]
                },
                options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, max: 50 } } }
            });
        }

        // Settings form
        document.getElementById('settingsForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const fresh = PAStore.getDb();
            fresh.settings.competitionName = document.getElementById('cfgName').value.trim();
            fresh.settings.isVotingEnabled = document.getElementById('cfgVotingEnabled').checked;
            fresh.settings.allowSelfGroupVote = document.getElementById('cfgAllowSelf').checked;
            fresh.settings.allowVoteChange = document.getElementById('cfgAllowChange').checked;
            fresh.settings.isEvaluationEnabled = document.getElementById('cfgEvalEnabled').checked;
            fresh.settings.resultsPublished = document.getElementById('cfgPublished').checked;
            PAStore.addAudit(fresh, user.fullName, 'UpdateSettings', 'Settings', '1', 'Cập nhật cấu hình cuộc thi.');
            PAStore.saveDb(fresh);
            PAUI.showToast('Đã lưu cấu hình cuộc thi!');
            renderAdmin();
        });

        document.getElementById('btnResetDemo').addEventListener('click', () => {
            if (!confirm('Khôi phục toàn bộ dữ liệu về mặc định ban đầu?')) return;
            PAStore.resetDb();
            PAUI.showToast('Đã khôi phục dữ liệu mẫu mặc định!');
            renderAdmin();
        });

        // Add / Edit / Toggle / Delete project buttons
        document.getElementById('btnAddProject')?.addEventListener('click', () => {
            document.getElementById('editProjId').value = '';
            document.getElementById('editProjCode').value = `PRJ-${String(PAStore.getDb().projects.length + 1).padStart(2, '0')}`;
            document.getElementById('editProjCat').value = '';
            document.getElementById('editProjTitle').value = '';
            document.getElementById('editProjShort').value = '';
            document.getElementById('editProjTech').value = '';
            document.getElementById('editProjDemo').value = '';
            document.getElementById('editProjRepo').value = '';
            new bootstrap.Modal(document.getElementById('editProjectModal')).show();
        });

        main.querySelectorAll('.btn-edit-proj').forEach(btn => {
            btn.addEventListener('click', () => {
                const pid = parseInt(btn.dataset.id, 10);
                const p = PAStore.getDb().projects.find(x => x.id === pid);
                if (!p) return;
                document.getElementById('editProjId').value = p.id;
                document.getElementById('editProjCode').value = p.projectCode;
                document.getElementById('editProjCat').value = p.category;
                document.getElementById('editProjTitle').value = p.title;
                document.getElementById('editProjShort').value = p.shortDescription;
                document.getElementById('editProjTech').value = p.technologies;
                document.getElementById('editProjDemo').value = p.demoWebsiteUrl || '';
                document.getElementById('editProjRepo').value = p.sourceCodeUrl || '';
                new bootstrap.Modal(document.getElementById('editProjectModal')).show();
            });
        });

        main.querySelectorAll('.btn-toggle-proj').forEach(btn => {
            btn.addEventListener('click', () => {
                const fresh = PAStore.getDb();
                const p = fresh.projects.find(x => x.id === parseInt(btn.dataset.id, 10));
                if (!p) return;
                p.isActive = !p.isActive;
                PAStore.addAudit(fresh, user.fullName, 'ToggleProject', 'Project', p.id, `${p.isActive ? 'Hiện' : 'Ẩn'} dự án ${p.projectCode}.`);
                PAStore.saveDb(fresh);
                PAUI.showToast(`Đã ${p.isActive ? 'hiển thị' : 'ẩn'} dự án ${p.projectCode}.`);
                renderAdmin();
            });
        });

        main.querySelectorAll('.btn-del-proj').forEach(btn => {
            btn.addEventListener('click', () => {
                if (!confirm('Bạn chắc chắn muốn xóa dự án này?')) return;
                const fresh = PAStore.getDb();
                const pid = parseInt(btn.dataset.id, 10);
                const p = fresh.projects.find(x => x.id === pid);
                fresh.projects = fresh.projects.filter(x => x.id !== pid);
                PAStore.addAudit(fresh, user.fullName, 'DeleteProject', 'Project', pid, `Xóa dự án ${p?.projectCode || pid}.`);
                PAStore.saveDb(fresh);
                PAUI.showToast('Đã xóa dự án!');
                renderAdmin();
            });
        });

        // Add User
        document.getElementById('addUserForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const fresh = PAStore.getDb();
            const uName = document.getElementById('newUsername').value.trim();
            if (fresh.users.some(x => x.username.toLowerCase() === uName.toLowerCase())) {
                PAUI.showToast('Username đã tồn tại!', false);
                return;
            }
            const maxId = fresh.users.reduce((m, x) => Math.max(m, x.id), 0);
            const gVal = document.getElementById('newGroupId').value;
            fresh.users.push({
                id: maxId + 1,
                username: uName,
                password: document.getElementById('newPassword').value,
                email: `${uName}@student.edu.vn`,
                fullName: document.getElementById('newFullName').value.trim(),
                studentCode: `SV2026${maxId + 1}`,
                avatarUrl: 'images/avatars/default.svg',
                role: document.getElementById('newRole').value,
                isActive: true,
                groupId: gVal ? parseInt(gVal, 10) : null,
                memberRole: gVal ? 'Member' : null
            });
            PAStore.addAudit(fresh, user.fullName, 'CreateUser', 'User', maxId + 1, `Tạo tài khoản mới ${uName}.`);
            PAStore.saveDb(fresh);
            PAUI.showToast(`Đã tạo tài khoản ${uName}!`);
            renderAdmin();
        });

        // Change user group / role / active / delete
        main.querySelectorAll('.sel-user-group').forEach(sel => {
            sel.addEventListener('change', () => {
                const fresh = PAStore.getDb();
                const u = fresh.users.find(x => x.id === parseInt(sel.dataset.id, 10));
                if (!u) return;
                u.groupId = sel.value ? parseInt(sel.value, 10) : null;
                u.memberRole = u.groupId ? (u.memberRole || 'Member') : null;
                PAStore.addAudit(fresh, user.fullName, 'AssignGroup', 'User', u.id, `Cập nhật nhóm cho ${u.username}.`);
                PAStore.saveDb(fresh);
                PAUI.showToast(`Đã cập nhật nhóm cho ${u.username}!`);
            });
        });

        main.querySelectorAll('.sel-user-role').forEach(sel => {
            sel.addEventListener('change', () => {
                const fresh = PAStore.getDb();
                const u = fresh.users.find(x => x.id === parseInt(sel.dataset.id, 10));
                if (!u) return;
                u.role = sel.value;
                PAStore.addAudit(fresh, user.fullName, 'ChangeRole', 'User', u.id, `Đổi vai trò ${u.username} thành ${u.role}.`);
                PAStore.saveDb(fresh);
                PAUI.showToast(`Đã đổi vai trò ${u.username} thành ${u.role}!`);
            });
        });

        // Toggle user active
        main.querySelectorAll('.btn-toggle-user').forEach(btn => {
            btn.addEventListener('click', () => {
                const uid = parseInt(btn.dataset.id, 10);
                const fresh = PAStore.getDb();
                const u = fresh.users.find(x => x.id === uid);
                if (!u) return;
                u.isActive = !u.isActive;
                PAStore.addAudit(fresh, user.fullName, 'ToggleUser', 'User', u.id, `${u.isActive ? 'Mở khóa' : 'Khóa'} tài khoản ${u.username}.`);
                PAStore.saveDb(fresh);
                PAUI.showToast(`Đã ${u.isActive ? 'mở khóa' : 'khóa'} tài khoản ${u.username}.`);
                renderAdmin();
            });
        });

        main.querySelectorAll('.btn-del-user').forEach(btn => {
            btn.addEventListener('click', () => {
                if (!confirm('Xóa tài khoản này?')) return;
                const uid = parseInt(btn.dataset.id, 10);
                const fresh = PAStore.getDb();
                const u = fresh.users.find(x => x.id === uid);
                fresh.users = fresh.users.filter(x => x.id !== uid);
                PAStore.addAudit(fresh, user.fullName, 'DeleteUser', 'User', uid, `Xóa tài khoản ${u?.username || uid}.`);
                PAStore.saveDb(fresh);
                PAUI.showToast('Đã xóa tài khoản!');
                renderAdmin();
            });
        });

        // Vote monitoring
        main.querySelectorAll('.btn-toggle-vote').forEach(btn => {
            btn.addEventListener('click', () => {
                const fresh = PAStore.getDb();
                const v = fresh.votes.find(x => x.id === parseInt(btn.dataset.id, 10));
                if (!v) return;
                v.isValid = !v.isValid;
                PAStore.addAudit(fresh, user.fullName, 'ToggleVote', 'Vote', v.id, `${v.isValid ? 'Khôi phục' : 'Vô hiệu hóa'} phiếu vote #${v.id}.`);
                PAStore.saveDb(fresh);
                PAUI.showToast(`Đã ${v.isValid ? 'khôi phục' : 'vô hiệu hóa'} phiếu bình chọn!`);
                renderAdmin();
            });
        });

        main.querySelectorAll('.btn-del-vote').forEach(btn => {
            btn.addEventListener('click', () => {
                if (!confirm('Xóa phiếu bình chọn này?')) return;
                const fresh = PAStore.getDb();
                const vid = parseInt(btn.dataset.id, 10);
                fresh.votes = fresh.votes.filter(x => x.id !== vid);
                PAStore.addAudit(fresh, user.fullName, 'DeleteVote', 'Vote', vid, `Xóa phiếu vote #${vid}.`);
                PAStore.saveDb(fresh);
                PAUI.showToast('Đã xóa phiếu bình chọn!');
                renderAdmin();
            });
        });

        // Reopen project evaluation
        main.querySelectorAll('.btn-reopen-proj').forEach(btn => {
            btn.addEventListener('click', () => {
                const eid = parseInt(btn.dataset.id, 10);
                const fresh = PAStore.getDb();
                const ev = fresh.projectEvaluations.find(x => x.id === eid);
                if (!ev) return;
                ev.status = 'Reopened';
                PAStore.addAudit(fresh, user.fullName, 'ReopenEvaluation', 'ProjectEvaluation', ev.id, 'Mở lại phiếu chấm điểm dự án.');
                PAStore.saveDb(fresh);
                PAUI.showToast('Đã mở lại phiếu chấm điểm!');
                renderAdmin();
            });
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        renderAdmin();
        document.getElementById('editProjectForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const rawId = document.getElementById('editProjId').value;
            const fresh = PAStore.getDb();
            const user = PAStore.getCurrentUser();

            if (!rawId) {
                const maxId = fresh.projects.reduce((m, x) => Math.max(m, x.id), 0);
                const newProj = {
                    id: maxId + 1,
                    projectCode: document.getElementById('editProjCode').value.trim(),
                    category: document.getElementById('editProjCat').value.trim(),
                    title: document.getElementById('editProjTitle').value.trim(),
                    groupId: fresh.groups[0]?.id || 1,
                    shortDescription: document.getElementById('editProjShort').value.trim(),
                    fullIntroduction: document.getElementById('editProjShort').value.trim(),
                    objectives: 'Giải quyết bài toán thực tiễn của dự án.',
                    keyFeatures: '• Các chức năng cốt lõi của hệ thống.',
                    technologies: document.getElementById('editProjTech').value.trim(),
                    thumbnailUrl: 'images/projects/prj-01.svg',
                    galleryImages: ['images/projects/prj-01.svg'],
                    demoVideoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
                    demoWebsiteUrl: document.getElementById('editProjDemo').value.trim(),
                    sourceCodeUrl: document.getElementById('editProjRepo').value.trim(),
                    displayOrder: maxId + 1,
                    isActive: true
                };
                fresh.projects.push(newProj);
                PAStore.addAudit(fresh, user?.fullName || 'Admin', 'CreateProject', 'Project', newProj.id, `Thêm dự án mới ${newProj.projectCode}.`);
                PAStore.saveDb(fresh);
                bootstrap.Modal.getInstance(document.getElementById('editProjectModal')).hide();
                PAUI.showToast(`Đã thêm dự án ${newProj.projectCode}!`);
                renderAdmin();
                return;
            }

            const pid = parseInt(rawId, 10);
            const p = fresh.projects.find(x => x.id === pid);
            if (!p) return;
            p.projectCode = document.getElementById('editProjCode').value.trim();
            p.category = document.getElementById('editProjCat').value.trim();
            p.title = document.getElementById('editProjTitle').value.trim();
            p.shortDescription = document.getElementById('editProjShort').value.trim();
            p.technologies = document.getElementById('editProjTech').value.trim();
            p.demoWebsiteUrl = document.getElementById('editProjDemo').value.trim();
            p.sourceCodeUrl = document.getElementById('editProjRepo').value.trim();

            PAStore.addAudit(fresh, user?.fullName || 'Admin', 'UpdateProject', 'Project', p.id, `Cập nhật dự án ${p.projectCode}.`);
            PAStore.saveDb(fresh);
            bootstrap.Modal.getInstance(document.getElementById('editProjectModal')).hide();
            PAUI.showToast(`Đã cập nhật dự án ${p.projectCode}!`);
            renderAdmin();
        });
    });
})();

// Client-side Data Store & Business Logic for PROJECT AWARDS (Static HTML Edition)
window.PAStore = (function () {
    const STORAGE_KEY = 'project_awards_db_v1';
    const SESSION_KEY = 'project_awards_session_v1';

    function createInitialDatabase() {
        const now = new Date();
        const addHours = (h) => new Date(now.getTime() + h * 3600 * 1000).toISOString();
        const addDays = (d) => new Date(now.getTime() + d * 86400 * 1000).toISOString();

        const settings = {
            competitionName: 'PROJECT AWARDS 2026 — Cuộc thi Dự án Sinh viên Sáng tạo',
            description: 'Hệ thống triển lãm, bình chọn và đánh giá 16 dự án công nghệ xuất sắc nhất của sinh viên.',
            isVotingEnabled: true,
            votingStartIso: addDays(-1),
            votingEndIso: addDays(14),
            allowSelfGroupVote: false,
            allowVoteChange: false,
            isEvaluationEnabled: true,
            evaluationStartIso: addDays(-1),
            evaluationEndIso: addDays(14),
            useExplicitProjectAssignments: false,
            resultsPublished: true
        };

        const peerCriteria = [
            { id: 1, scope: 'Peer', code: 'PEER_01', name: 'Tinh thần trách nhiệm', description: 'Ý thức giữ cam kết, đúng hạn và sẵn sàng nhận nhiệm vụ chung.', maxScore: 10, displayOrder: 1, isActive: true },
            { id: 2, scope: 'Peer', code: 'PEER_02', name: 'Mức độ hoàn thành công việc', description: 'Chất lượng sản phẩm đầu ra và tiến độ hoàn thành phần việc được giao.', maxScore: 10, displayOrder: 2, isActive: true },
            { id: 3, scope: 'Peer', code: 'PEER_03', name: 'Khả năng phối hợp', description: 'Giao tiếp cởi mở, lắng nghe và hỗ trợ các thành viên khác trong nhóm.', maxScore: 10, displayOrder: 3, isActive: true },
            { id: 4, scope: 'Peer', code: 'PEER_04', name: 'Tính chủ động', description: 'Chủ động đề xuất giải pháp, tự nghiên cứu và giải quyết vấn đề phát sinh.', maxScore: 10, displayOrder: 4, isActive: true },
            { id: 5, scope: 'Peer', code: 'PEER_05', name: 'Đóng góp cho nhóm', description: 'Tác động tích cực đến chất lượng tổng thể và sự thành công của dự án.', maxScore: 10, displayOrder: 5, isActive: true }
        ];

        const projectCriteria = [
            { id: 6, scope: 'Project', code: 'PRJ_01', name: 'Ý tưởng và tính sáng tạo', description: 'Tính mới mẻ, độc đáo của bài toán và cách tiếp cận giải pháp.', maxScore: 10, displayOrder: 1, isActive: true },
            { id: 7, scope: 'Project', code: 'PRJ_02', name: 'Chức năng và nghiệp vụ', description: 'Độ hoàn thiện, tính đúng đắn và chiều sâu của các luồng nghiệp vụ.', maxScore: 10, displayOrder: 2, isActive: true },
            { id: 8, scope: 'Project', code: 'PRJ_03', name: 'Giao diện người dùng', description: 'Tính thẩm mỹ, trực quan, bố cục mạch lạc và trải nghiệm UX trên mọi thiết bị.', maxScore: 10, displayOrder: 3, isActive: true },
            { id: 9, scope: 'Project', code: 'PRJ_04', name: 'Khả năng ứng dụng', description: 'Tính thực tiễn, khả năng triển khai thực tế và mở rộng trong tương lai.', maxScore: 10, displayOrder: 4, isActive: true },
            { id: 10, scope: 'Project', code: 'PRJ_05', name: 'Thuyết trình và demo', description: 'Cách trình bày mạch lạc, tự tin và bản demo sản phẩm chạy ổn định.', maxScore: 10, displayOrder: 5, isActive: true }
        ];

        const users = [
            {
                id: 1,
                username: 'admin',
                password: 'Admin@123',
                email: 'admin@projectawards.edu.vn',
                fullName: 'TS. Nguyễn Quản Trị',
                studentCode: 'GV-001',
                avatarUrl: 'images/avatars/admin.svg',
                role: 'Admin',
                isActive: true,
                groupId: null,
                memberRole: null
            }
        ];

        const seeds = [
            ['PRJ-01', 'Nhóm Alpha Tech', 'TourManageX — Quản lý Du lịch Thông minh', 'Du lịch & Thương mại', 'Nền tảng điều hành tour trọn gói, đặt chỗ thời gian thực và tối ưu lịch trình bằng AI.', 'ASP.NET Core, EF Core, SQLite, Bootstrap 5, Chart.js', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'https://tourmanagex.demo.edu.vn', 'https://github.com/student-awards/tourmanagex'],
            ['PRJ-02', 'Nhóm BlueWave AI', 'StudyPulse — Trợ lý Học tập Cá nhân hóa', 'EdTech & AI', 'Hệ thống gợi ý lộ trình ôn thi thích ứng dựa trên phân tích năng lực từng sinh viên.', 'Python, FastAPI, React, PostgreSQL, OpenAI API', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'https://studypulse.demo.edu.vn', 'https://github.com/student-awards/studypulse'],
            ['PRJ-03', 'Nhóm MediCare+', 'MediTrack — Hồ sơ Y tế Điện tử Gia đình', 'HealthTech', 'Ứng dụng theo dõi đơn thuốc, lịch tái khám và cảnh báo tương tác thuốc thông minh.', 'Flutter, ASP.NET Core Web API, SQL Server, Firebase', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'https://meditrack.demo.edu.vn', 'https://github.com/student-awards/meditrack'],
            ['PRJ-04', 'Nhóm GreenSprout', 'AgriSense — Giám sát Nhà kính IoT', 'AgriTech & IoT', 'Mạng cảm biến độ ẩm, ánh sáng kết hợp tưới tiêu tự động tiết kiệm 35% lượng nước.', 'ESP32, MQTT, Node.js, TimescaleDB, Vue.js', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'https://agrisense.demo.edu.vn', 'https://github.com/student-awards/agrisense'],
            ['PRJ-05', 'Nhóm FinSpark', 'UniBudget — Quản lý Tài chính Sinh viên', 'FinTech', 'Theo dõi chi tiêu thông minh, chia hóa đơn phòng trọ và cảnh báo vượt ngân sách tháng.', 'Next.js, TypeScript, Prisma, TailwindCSS, SQLite', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'https://unibudget.demo.edu.vn', 'https://github.com/student-awards/unibudget'],
            ['PRJ-06', 'Nhóm Campus360', 'SmartParking — Tìm & Đặt chỗ Đỗ xe Khuôn viên', 'Smart Campus', 'Nhận diện biển số tự động bằng Computer Vision và bản đồ chỗ trống thời gian thực.', 'YOLOv8, OpenCV, C#, ASP.NET Core, SignalR', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'https://smartparking.demo.edu.vn', 'https://github.com/student-awards/smartparking'],
            ['PRJ-07', 'Nhóm EcoLoop', 'GreenSwap — Chợ Đồ cũ & Tái chế Sinh viên', 'Sustainability', 'Nền tảng trao đổi giáo trình, đồ dùng ký túc xá và tích điểm đổi quà xanh.', 'Angular, NestJS, MongoDB, Docker, Redis', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'https://greenswap.demo.edu.vn', 'https://github.com/student-awards/greenswap'],
            ['PRJ-08', 'Nhóm CyberShield', 'PhishGuard — Phát hiện Liên kết Lừa đảo', 'An toàn thông tin', 'Extension trình duyệt phân tích URL và nội dung email lừa đảo theo thời gian thực.', 'Chrome Extension, Scikit-learn, Python, Go, SQLite', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'https://phishguard.demo.edu.vn', 'https://github.com/student-awards/phishguard'],
            ['PRJ-09', 'Nhóm SignBridge', 'SignVoice — Dịch Ngôn ngữ Ký hiệu sang Giọng nói', 'Accessibility AI', 'Nhận dạng cử chỉ tay qua webcam và chuyển đổi thành văn bản, âm thanh tiếng Việt.', 'MediaPipe, PyTorch, React, WebRTC, FastAPI', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'https://signvoice.demo.edu.vn', 'https://github.com/student-awards/signvoice'],
            ['PRJ-10', 'Nhóm LogiFlow', 'FleetOpt — Tối ưu Tuyến Giao hàng Nội đô', 'Logistics', 'Thuật toán tối ưu đa điểm giao hàng giúp giảm 22% quãng đường di chuyển cho shipper.', 'C#, Blazor, OR-Tools, PostgreSQL, Leaflet', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'https://fleetopt.demo.edu.vn', 'https://github.com/student-awards/fleetopt'],
            ['PRJ-11', 'Nhóm CodeMentor', 'AlgoArena — Luyện Thuật toán Tương tác', 'EdTech', 'Trình chấm bài tự động đa ngôn ngữ, trực quan hóa cấu trúc dữ liệu từng bước.', 'React, Monaco Editor, Go, Docker Sandbox, PostgreSQL', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'https://algoarena.demo.edu.vn', 'https://github.com/student-awards/algoarena'],
            ['PRJ-12', 'Nhóm AquaWatch', 'RiverGuard — Cảnh báo Chất lượng Nguồn nước', 'Environment', 'Trạm phao đo pH, độ đục và oxy hòa tan truyền dữ liệu LoRaWAN về trung tâm cảnh báo.', 'LoRaWAN, Arduino, C#, SignalR, Chart.js', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'https://riverguard.demo.edu.vn', 'https://github.com/student-awards/riverguard'],
            ['PRJ-13', 'Nhóm CareerHub', 'InternMatch — Kết nối Thực tập Sinh viên & Doanh nghiệp', 'HR Tech', 'Hệ thống gợi ý vị trí thực tập phù hợp kỹ năng từ CV và mô phỏng phỏng vấn.', 'ASP.NET Core MVC, EF Core, NLP, Bootstrap 5', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'https://internmatch.demo.edu.vn', 'https://github.com/student-awards/internmatch'],
            ['PRJ-14', 'Nhóm HeritageVR', 'VietHeritage — Bảo tàng Di sản Thực tế ảo WebXR', 'Culture & XR', 'Không gian tham quan di tích lịch sử 3D trên trình duyệt kèm thuyết minh đa ngôn ngữ.', 'Three.js, WebXR, Blender, Node.js, CDN', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'https://vietheritage.demo.edu.vn', 'https://github.com/student-awards/vietheritage'],
            ['PRJ-15', 'Nhóm NutriScan', 'MealLens — Nhận diện Món ăn & Tính Calo', 'Health & AI', 'Chụp ảnh khay cơm để ước lượng khẩu phần dinh dưỡng và gợi ý thực đơn cân bằng.', 'TensorFlow Lite, Kotlin, Spring Boot, MySQL', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'https://meallens.demo.edu.vn', 'https://github.com/student-awards/meallens'],
            ['PRJ-16', 'Nhóm LabSync', 'LabReserve — Quản lý Thiết bị & Lịch Phòng Thí nghiệm', 'Smart Campus', 'Đặt lịch sử dụng thiết bị nghiên cứu, quét QR bàn giao và theo dõi bảo trì định kỳ.', 'ASP.NET Core, SQLite, QR Code, Bootstrap 5', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'https://labreserve.demo.edu.vn', 'https://github.com/student-awards/labreserve']
        ];

        const lastNames = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Vũ', 'Đặng', 'Bùi'];
        const middleNames = ['Minh', 'Quốc', 'Thảo', 'Gia', 'Anh', 'Ngọc', 'Đức', 'Phương'];
        const firstNames = ['Đạt', 'Huy', 'Linh', 'Khang', 'Nhi', 'Tuấn', 'Trang', 'Long', 'Vy', 'Bảo', 'My', 'Nam'];

        const groups = [];
        const projects = [];
        let nextUserId = 2;

        seeds.forEach((s, i) => {
            const idx = i + 1;
            const pad = String(idx).padStart(2, '0');
            const [code, groupName, title, cat, shortDesc, tech, video, demo, repo] = s;

            groups.push({
                id: idx,
                groupCode: `GRP-${pad}`,
                groupName,
                description: `Nhóm phát triển dự án ${code} — ${title}`
            });

            projects.push({
                id: idx,
                projectCode: code,
                title,
                groupId: idx,
                category: cat,
                shortDescription: shortDesc,
                fullIntroduction: `${title} được xây dựng bởi ${groupName} nhằm giải quyết bài toán thực tiễn trong lĩnh vực ${cat}. ${shortDesc} Hệ thống chú trọng vào tính ổn định, bảo mật dữ liệu và trải nghiệm người dùng hiện đại.`,
                objectives: `1. Số hóa quy trình nghiệp vụ cốt lõi trong lĩnh vực ${cat}.\n2. Giảm thiểu thao tác thủ công và nâng cao độ chính xác của dữ liệu.\n3. Cung cấp giao diện trực quan, dễ tiếp cận trên cả máy tính và thiết bị di động.`,
                keyFeatures: `• Xác thực người dùng và phân quyền rõ ràng theo vai trò.\n• Dashboard thống kê trực quan với biểu đồ thời gian thực.\n• Tìm kiếm, lọc dữ liệu nhanh và xuất báo cáo chuẩn hóa.\n• Lưu vết lịch sử thao tác và kiểm soát toàn vẹn dữ liệu.`,
                technologies: tech,
                thumbnailUrl: `images/projects/prj-${pad}.svg`,
                galleryImages: [
                    `images/projects/prj-${pad}.svg`,
                    `images/projects/prj-${pad}-g1.svg`,
                    `images/projects/prj-${pad}-g2.svg`
                ],
                demoVideoUrl: video,
                demoWebsiteUrl: demo,
                sourceCodeUrl: repo,
                displayOrder: idx,
                isActive: true
            });

            for (let m = 1; m <= 3; m++) {
                const nameIdx = i * 3 + m;
                const ln = lastNames[nameIdx % lastNames.length];
                const mn = middleNames[(nameIdx + m) % middleNames.length];
                const fn = firstNames[(nameIdx * 2 + m) % firstNames.length];
                users.push({
                    id: nextUserId++,
                    username: `sv${pad}_${m}`,
                    password: 'Member@123',
                    email: `sv${pad}.${m}@student.edu.vn`,
                    fullName: `${ln} ${mn} ${fn}`,
                    studentCode: `SV2026${pad}${m}`,
                    avatarUrl: `images/avatars/sv-${pad}-${m}.svg`,
                    role: 'Member',
                    isActive: true,
                    groupId: idx,
                    memberRole: m === 1 ? 'Leader' : 'Member'
                });
            }
        });

        // Seed Votes (from groups 5..16 so groups 1..4 remain free for live testing)
        const votes = [];
        const voteDistribution = [0, 1, 0, 2, 5, 0, 1, 2, 0, 8, 10, 1, 12, 0, 5, 2];
        let voteTargetIdx = 0;
        let nextVoteId = 1;
        for (let g = 4; g < groups.length; g++) {
            const members = users.filter(u => u.groupId === groups[g].id);
            for (const u of members) {
                let targetIdx = voteDistribution[voteTargetIdx % voteDistribution.length];
                if (projects[targetIdx].groupId === groups[g].id) {
                    targetIdx = (targetIdx + 1) % projects.length;
                }
                votes.push({
                    id: nextVoteId++,
                    userId: u.id,
                    projectId: projects[targetIdx].id,
                    isValid: true,
                    createdAt: addHours(-voteTargetIdx),
                    updatedAt: addHours(-voteTargetIdx)
                });
                voteTargetIdx++;
            }
        }

        // Seed Peer Evaluations (Groups 3..16)
        const peerEvaluations = [];
        let nextPeerId = 1;
        for (let g = 2; g < groups.length; g++) {
            const members = users.filter(u => u.groupId === groups[g].id);
            for (let e = 0; e < members.length; e++) {
                for (let t = 0; t < members.length; t++) {
                    if (e === t) continue;
                    const baseScore = (t === 0 && (g === 2 || g === 5 || g === 8)) ? 9.5 : (8 + ((g + t) % 2) * 0.5);
                    const scores = {};
                    let sum = 0;
                    for (const c of peerCriteria) {
                        const sc = Math.min(c.maxScore, baseScore);
                        scores[c.id] = sc;
                        sum += sc;
                    }
                    peerEvaluations.push({
                        id: nextPeerId++,
                        evaluatorUserId: members[e].id,
                        targetUserId: members[t].id,
                        groupId: groups[g].id,
                        status: 'Submitted',
                        scores,
                        totalScore: sum,
                        comment: 'Hoàn thành tốt công việc được giao, phối hợp nhịp nhàng với cả nhóm.',
                        submittedAt: addHours(-g),
                        updatedAt: addHours(-g)
                    });
                }
            }
        }

        // Seed Project Evaluations (Groups 5..12 -> first 6 projects)
        const projectEvaluations = [];
        let nextProjEvalId = 1;
        for (let g = 4; g < 12; g++) {
            const evalGroup = groups[g];
            const leader = users.find(u => u.groupId === evalGroup.id);
            for (let p = 0; p < 6; p++) {
                const targetProj = projects[p];
                if (targetProj.groupId === evalGroup.id) continue;
                const baseScore = p === 0 ? 9.4 : p === 1 ? 9.1 : p === 2 ? 8.8 : p === 5 ? 8.6 : 8.1;
                const scores = {};
                let sum = 0;
                for (const c of projectCriteria) {
                    const sc = Math.min(c.maxScore, baseScore);
                    scores[c.id] = sc;
                    sum += sc;
                }
                projectEvaluations.push({
                    id: nextProjEvalId++,
                    evaluatorGroupId: evalGroup.id,
                    evaluatorUserId: leader.id,
                    evaluatorUserName: leader.fullName,
                    targetProjectId: targetProj.id,
                    status: 'Submitted',
                    scores,
                    totalScore: sum,
                    comment: `Dự án ${targetProj.projectCode} có ý tưởng rõ ràng, giao diện chỉn chu và tính ứng dụng cao.`,
                    submittedAt: addHours(-p),
                    updatedAt: addHours(-p)
                });
            }
        }

        const auditLogs = [
            {
                id: 1,
                actorName: 'System Seeder',
                action: 'SeedInitialData',
                entityType: 'System',
                entityId: 'Init',
                details: 'Khởi tạo dữ liệu cuộc thi PROJECT AWARDS: 16 nhóm, 16 dự án, 48 sinh viên, 1 Admin và tiêu chí chấm điểm.',
                createdAt: now.toISOString()
            }
        ];

        return {
            settings,
            criteria: [...peerCriteria, ...projectCriteria],
            users,
            groups,
            projects,
            votes,
            peerEvaluations,
            projectEvaluations,
            assignments: [],
            auditLogs
        };
    }

    function getDb() {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
            const init = createInitialDatabase();
            localStorage.setItem(STORAGE_KEY, JSON.stringify(init));
            return init;
        }
        try {
            return JSON.parse(raw);
        } catch {
            const init = createInitialDatabase();
            localStorage.setItem(STORAGE_KEY, JSON.stringify(init));
            return init;
        }
    }

    function saveDb(db) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    }

    function resetDb() {
        const init = createInitialDatabase();
        saveDb(init);
        return init;
    }

    function addAudit(db, actorName, action, entityType, entityId, details) {
        const maxId = db.auditLogs.reduce((m, x) => Math.max(m, x.id), 0);
        db.auditLogs.unshift({
            id: maxId + 1,
            actorName: actorName || 'System',
            action,
            entityType,
            entityId: String(entityId ?? ''),
            details,
            createdAt: new Date().toISOString()
        });
    }

    function getCurrentUser() {
        const raw = localStorage.getItem(SESSION_KEY);
        if (!raw) return null;
        try {
            const session = JSON.parse(raw);
            const db = getDb();
            const user = db.users.find(u => u.id === session.userId && u.isActive);
            return user || null;
        } catch {
            return null;
        }
    }

    function login(usernameOrEmail, password) {
        const db = getDb();
        const q = (usernameOrEmail || '').trim().toLowerCase();
        const user = db.users.find(u =>
            (u.username.toLowerCase() === q || u.email.toLowerCase() === q) &&
            u.password === password
        );
        if (!user) return { success: false, message: 'Tên đăng nhập hoặc mật khẩu không đúng.' };
        if (!user.isActive) return { success: false, message: 'Tài khoản này đã bị vô hiệu hóa.' };
        localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: user.id }));
        addAudit(db, user.fullName, 'Login', 'User', user.id, `Đăng nhập thành công (${user.username}).`);
        saveDb(db);
        return { success: true, user };
    }

    function logout() {
        localStorage.removeItem(SESSION_KEY);
    }

    function register({ username, studentCode, fullName, email, password }) {
        const db = getDb();
        const uName = (username || '').trim();
        const sEmail = (email || '').trim().toLowerCase();
        if (!uName || !fullName || !sEmail || !password) {
            return { success: false, message: 'Vui lòng nhập đầy đủ thông tin.' };
        }
        if (db.users.some(u => u.username.toLowerCase() === uName.toLowerCase())) {
            return { success: false, message: 'Tên đăng nhập đã tồn tại.' };
        }
        if (db.users.some(u => u.email.toLowerCase() === sEmail)) {
            return { success: false, message: 'Email đã được sử dụng.' };
        }
        const maxId = db.users.reduce((m, x) => Math.max(m, x.id), 0);
        const newUser = {
            id: maxId + 1,
            username: uName,
            password,
            email: sEmail,
            fullName: fullName.trim(),
            studentCode: (studentCode || '').trim() || `SV2026${maxId + 1}`,
            avatarUrl: 'images/avatars/default.svg',
            role: 'Member',
            isActive: true,
            groupId: null,
            memberRole: null
        };
        db.users.push(newUser);
        addAudit(db, newUser.fullName, 'Register', 'User', newUser.id, `Đăng ký tài khoản mới (${newUser.username}).`);
        saveDb(db);
        localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: newUser.id }));
        return { success: true, user: newUser };
    }

    function isVotingOpen(settings) {
        if (!settings.isVotingEnabled) return false;
        const now = Date.now();
        if (settings.votingStartIso && now < Date.parse(settings.votingStartIso)) return false;
        if (settings.votingEndIso && now > Date.parse(settings.votingEndIso)) return false;
        return true;
    }

    function isEvaluationOpen(settings) {
        if (!settings.isEvaluationEnabled) return false;
        const now = Date.now();
        if (settings.evaluationStartIso && now < Date.parse(settings.evaluationStartIso)) return false;
        if (settings.evaluationEndIso && now > Date.parse(settings.evaluationEndIso)) return false;
        return true;
    }

    function getVoteRankings(db) {
        const validVotes = db.votes.filter(v => v.isValid);
        const totalValid = validVotes.length;
        const activeProjects = db.projects.filter(p => p.isActive);

        const list = activeProjects.map(p => {
            const grp = db.groups.find(g => g.id === p.groupId);
            const count = validVotes.filter(v => v.projectId === p.id).length;
            return {
                projectId: p.id,
                projectCode: p.projectCode,
                title: p.title,
                groupName: grp ? grp.groupName : '',
                validVotes: count,
                percentage: totalValid > 0 ? Math.round((count * 1000) / totalValid) / 10 : 0
            };
        });

        list.sort((a, b) => b.validVotes - a.validVotes || a.projectId - b.projectId);
        list.forEach((item, idx) => { item.rank = idx + 1; });
        return { rankings: list, totalValidVotes: totalValid };
    }

    function getProjectScoreRankings(db) {
        const activeProjects = db.projects.filter(p => p.isActive);
        const submitted = db.projectEvaluations.filter(e => e.status === 'Submitted');

        const list = activeProjects.map(p => {
            const grp = db.groups.find(g => g.id === p.groupId);
            const evals = submitted.filter(e => e.targetProjectId === p.id);
            const avg = evals.length > 0 ? evals.reduce((s, e) => s + e.totalScore, 0) / evals.length : 0;
            return {
                projectId: p.id,
                projectCode: p.projectCode,
                title: p.title,
                groupName: grp ? grp.groupName : '',
                averageScore: Math.round(avg * 100) / 100,
                evaluationCount: evals.length
            };
        });

        list.sort((a, b) => b.averageScore - a.averageScore || b.evaluationCount - a.evaluationCount || a.projectId - b.projectId);
        list.forEach((item, idx) => { item.rank = idx + 1; });
        return list;
    }

    function getTopIndividuals(db, limit = 3) {
        const submitted = db.peerEvaluations.filter(e => e.status === 'Submitted');
        const map = new Map();

        for (const ev of submitted) {
            if (!map.has(ev.targetUserId)) {
                map.set(ev.targetUserId, { total: 0, count: 0 });
            }
            const entry = map.get(ev.targetUserId);
            entry.total += ev.totalScore;
            entry.count += 1;
        }

        const list = [];
        for (const [userId, stats] of map.entries()) {
            const u = db.users.find(x => x.id === userId);
            if (!u) continue;
            const grp = db.groups.find(g => g.id === u.groupId);
            list.push({
                userId: u.id,
                fullName: u.fullName,
                studentCode: u.studentCode,
                avatarUrl: u.avatarUrl,
                groupName: grp ? grp.groupName : '',
                totalScoreReceived: Math.round(stats.total * 100) / 100,
                validEvaluationCount: stats.count,
                averageScore: Math.round((stats.total / stats.count) * 100) / 100
            });
        }

        list.sort((a, b) => b.averageScore - a.averageScore || b.totalScoreReceived - a.totalScoreReceived);
        const top = list.slice(0, limit);
        top.forEach((item, idx) => { item.rank = idx + 1; });
        return top;
    }

    function castVote(projectId) {
        const user = getCurrentUser();
        if (!user) return { success: false, requiresLogin: true, message: 'Vui lòng đăng nhập để bình chọn.' };

        const db = getDb();
        if (!isVotingOpen(db.settings)) {
            return { success: false, message: 'Cổng bình chọn hiện đang đóng.' };
        }
        const project = db.projects.find(p => p.id === projectId && p.isActive);
        if (!project) return { success: false, message: 'Dự án không tồn tại.' };

        if (!db.settings.allowSelfGroupVote && user.groupId && project.groupId === user.groupId) {
            return { success: false, message: 'Không được phép bình chọn cho dự án của chính nhóm mình.' };
        }

        const existing = db.votes.find(v => v.userId === user.id && v.isValid);
        if (existing) {
            if (!db.settings.allowVoteChange) {
                return { success: false, message: 'Bạn đã sử dụng lượt bình chọn và không thể thay đổi.' };
            }
            existing.projectId = projectId;
            existing.updatedAt = new Date().toISOString();
            addAudit(db, user.fullName, 'ChangeVote', 'Vote', existing.id, `Đổi phiếu bình chọn sang ${project.projectCode}.`);
        } else {
            const maxId = db.votes.reduce((m, x) => Math.max(m, x.id), 0);
            db.votes.push({
                id: maxId + 1,
                userId: user.id,
                projectId,
                isValid: true,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            });
            addAudit(db, user.fullName, 'CastVote', 'Vote', maxId + 1, `Bình chọn cho dự án ${project.projectCode}.`);
        }

        saveDb(db);
        const { rankings, totalValidVotes } = getVoteRankings(db);
        return {
            success: true,
            message: `Đã ghi nhận bình chọn cho ${project.projectCode} — ${project.title}!`,
            votedProjectId: projectId,
            voteRankings: rankings,
            totalValidVotes
        };
    }

    function savePeerEvaluation(targetUserId, scores, comment, submit) {
        const user = getCurrentUser();
        if (!user || !user.groupId) return { success: false, message: 'Bạn cần đăng nhập bằng tài khoản thuộc nhóm.' };

        const db = getDb();
        if (!isEvaluationOpen(db.settings)) {
            return { success: false, message: 'Cổng đánh giá hiện đang đóng.' };
        }
        if (targetUserId === user.id) {
            return { success: false, message: 'Không thể tự đánh giá bản thân.' };
        }

        const target = db.users.find(u => u.id === targetUserId && u.groupId === user.groupId);
        if (!target) return { success: false, message: 'Thành viên không thuộc nhóm của bạn.' };

        const criteria = db.criteria.filter(c => c.scope === 'Peer' && c.isActive);
        let total = 0;
        for (const c of criteria) {
            const val = parseFloat(scores[c.id]);
            if (isNaN(val) || val < 0 || val > c.maxScore) {
                if (submit) return { success: false, message: `Vui lòng nhập điểm hợp lệ (0 - ${c.maxScore}) cho tiêu chí "${c.name}".` };
            } else {
                total += val;
            }
        }

        let ev = db.peerEvaluations.find(e => e.evaluatorUserId === user.id && e.targetUserId === targetUserId);
        if (ev && ev.status === 'Submitted') {
            return { success: false, message: 'Phiếu đánh giá này đã được gửi chính thức.' };
        }

        const nowIso = new Date().toISOString();
        const status = submit ? 'Submitted' : 'Draft';
        if (!ev) {
            const maxId = db.peerEvaluations.reduce((m, x) => Math.max(m, x.id), 0);
            ev = {
                id: maxId + 1,
                evaluatorUserId: user.id,
                targetUserId,
                groupId: user.groupId,
                status,
                scores,
                totalScore: Math.round(total * 100) / 100,
                comment: comment || '',
                submittedAt: submit ? nowIso : null,
                updatedAt: nowIso
            };
            db.peerEvaluations.push(ev);
        } else {
            ev.status = status;
            ev.scores = scores;
            ev.totalScore = Math.round(total * 100) / 100;
            ev.comment = comment || '';
            if (submit) ev.submittedAt = nowIso;
            ev.updatedAt = nowIso;
        }

        addAudit(db, user.fullName, submit ? 'SubmitPeerEval' : 'SavePeerDraft', 'PeerEvaluation', ev.id,
            `${submit ? 'Gửi chính thức' : 'Lưu nháp'} đánh giá thành viên ${target.fullName} (${ev.totalScore} điểm).`);
        saveDb(db);

        return {
            success: true,
            message: submit ? `Đã gửi đánh giá chính thức cho ${target.fullName}!` : `Đã lưu nháp đánh giá cho ${target.fullName}.`,
            status,
            totalScore: ev.totalScore
        };
    }

    function saveProjectEvaluation(targetProjectId, scores, comment, submit) {
        const user = getCurrentUser();
        if (!user || !user.groupId) return { success: false, message: 'Bạn cần đăng nhập bằng tài khoản thuộc nhóm.' };

        const db = getDb();
        if (!isEvaluationOpen(db.settings)) {
            return { success: false, message: 'Cổng chấm điểm hiện đang đóng.' };
        }
        const project = db.projects.find(p => p.id === targetProjectId && p.isActive);
        if (!project) return { success: false, message: 'Dự án không tồn tại.' };
        if (project.groupId === user.groupId) {
            return { success: false, message: 'Không được phép chấm điểm dự án của chính nhóm mình.' };
        }

        const criteria = db.criteria.filter(c => c.scope === 'Project' && c.isActive);
        let total = 0;
        for (const c of criteria) {
            const val = parseFloat(scores[c.id]);
            if (isNaN(val) || val < 0 || val > c.maxScore) {
                if (submit) return { success: false, message: `Vui lòng nhập điểm hợp lệ (0 - ${c.maxScore}) cho tiêu chí "${c.name}".` };
            } else {
                total += val;
            }
        }

        let ev = db.projectEvaluations.find(e => e.evaluatorGroupId === user.groupId && e.targetProjectId === targetProjectId);
        if (ev && ev.status === 'Submitted') {
            return { success: false, message: 'Nhóm bạn đã gửi phiếu chấm chính thức cho dự án này.' };
        }

        const nowIso = new Date().toISOString();
        const status = submit ? 'Submitted' : 'Draft';
        if (!ev) {
            const maxId = db.projectEvaluations.reduce((m, x) => Math.max(m, x.id), 0);
            ev = {
                id: maxId + 1,
                evaluatorGroupId: user.groupId,
                evaluatorUserId: user.id,
                evaluatorUserName: user.fullName,
                targetProjectId,
                status,
                scores,
                totalScore: Math.round(total * 100) / 100,
                comment: comment || '',
                submittedAt: submit ? nowIso : null,
                updatedAt: nowIso
            };
            db.projectEvaluations.push(ev);
        } else {
            ev.evaluatorUserId = user.id;
            ev.evaluatorUserName = user.fullName;
            ev.status = status;
            ev.scores = scores;
            ev.totalScore = Math.round(total * 100) / 100;
            ev.comment = comment || '';
            if (submit) ev.submittedAt = nowIso;
            ev.updatedAt = nowIso;
        }

        addAudit(db, user.fullName, submit ? 'SubmitProjectEval' : 'SaveProjectDraft', 'ProjectEvaluation', ev.id,
            `${submit ? 'Gửi chính thức' : 'Lưu nháp'} chấm điểm dự án ${project.projectCode} (${ev.totalScore} điểm).`);
        saveDb(db);

        return {
            success: true,
            message: submit ? `Đã gửi phiếu chấm điểm dự án ${project.projectCode}!` : `Đã lưu nháp chấm điểm dự án ${project.projectCode}.`,
            status,
            totalScore: ev.totalScore,
            updatedBy: user.fullName
        };
    }

    return {
        getDb,
        saveDb,
        resetDb,
        addAudit,
        getCurrentUser,
        login,
        logout,
        register,
        isVotingOpen,
        isEvaluationOpen,
        getVoteRankings,
        getProjectScoreRankings,
        getTopIndividuals,
        castVote,
        savePeerEvaluation,
        saveProjectEvaluation
    };
})();

/* ==========================================================================
   AVENGERS: DOOMSDAY — Shared 5-Language i18n System (VI / EN / ZH / JA / KO)
   Persists language in localStorage across Hub, Tobey, Cyclops, Sentry, and
   every future chapter. Instant live switching with zero page reload.
   ========================================================================== */

(function (global) {
  const STORAGE_KEY = "doomsday_series_lang";
  const SUPPORTED = [
    { code: "vi", label: "🇻🇳 Tiếng Việt", short: "VI" },
    { code: "en", label: "🇺🇸 English", short: "EN" },
    { code: "zh", label: "🇨🇳 中文", short: "ZH" },
    { code: "ja", label: "🇯🇵 日本語", short: "JA" },
    { code: "ko", label: "🇰🇷 한국어", short: "KO" },
  ];

  // Compact dictionary organized by key -> { vi, en, zh, ja, ko }
  const DICT = {
    /* ==================== COMMON / NAVIGATION / AUDIO ==================== */
    "nav.back_hub": {
      vi: "← Chọn chương",
      en: "← Chapters",
      zh: "← 选择章节",
      ja: "← チャプター選択",
      ko: "← 챕터 선택",
    },
    "mode.cinematic": {
      vi: "Điện ảnh / Đạo diễn",
      en: "Cinematic / Director",
      zh: "电影 / 导演模式",
      ja: "シネマ / 監督モード",
      ko: "시네마틱 / 감독 모드",
    },
    "mode.play": {
      vi: "Chơi nhanh (Action)",
      en: "Fast-Paced Action",
      zh: "快速游玩 (动作)",
      ja: "アクションプレイ",
      ko: "액션 플레이",
    },
    "mode.cinematic.tip_title": {
      vi: "🎬 Chế độ Điện ảnh / Đạo diễn",
      en: "🎬 Cinematic / Director Mode",
      zh: "🎬 电影 / 导演模式",
      ja: "🎬 シネマ / 監督モード",
      ko: "🎬 시네마틱 / 감독 모드",
    },
    "mode.cinematic.tip_desc": {
      vi: "Xem trọn hoạt cảnh chuẩn phim & What If, tự do tua dòng thời gian, đổi phân cảnh và chỉnh tốc độ khung hình.",
      en: "Watch movie-accurate & What-If sequences, scrub the timeline freely, jump acts, and adjust playback speed.",
      zh: "欣赏还原电影与 What If 双结局过场，自由拖动时间轴、切换幕次并调节播放速度。",
      ja: "映画準拠＆What If演出を鑑賞。タイムライン操作・シーン切替・再生速度調整が自由に行えます。",
      ko: "원작과 What If 시네마틱을 감상하며 타임라인 탐색, 장면 전환, 배속 조절을 자유롭게 할 수 있습니다.",
    },
    "mode.play.tip_title": {
      vi: "🎮 Chế độ Chơi nhanh (Action)",
      en: "🎮 Fast-Paced Action Mode",
      zh: "🎮 快速游玩 (动作挑战)",
      ja: "🎮 アクションプレイモード",
      ko: "🎮 액션 플레이 모드",
    },
    "mode.play.tip_desc": {
      vi: "Trực tiếp điều khiển nhân vật: căn góc, phản xạ nhanh & vượt QTE kịch tính để tự tay quyết định kết cục!",
      en: "Take direct control: aim, react fast, and conquer tense QTE challenges to decide the fate of the Multiverse!",
      zh: "亲自操控英雄：精准瞄准、极限反应与高燃 QTE 挑战，由你亲手改写多元宇宙结局！",
      ja: "自らヒーローを操作！照準・反射神経・QTEチャレンジでマルチバースの結末を掴み取れ！",
      ko: "직접 영웅을 조종하세요! 조준, 빠른 반응, 긴박한 QTE로 멀티버스의 결말을 직접 바꿀 수 있습니다!",
    },
    "fs.enter": {
      vi: "Toàn màn hình (F)",
      en: "Fullscreen (F)",
      zh: "全屏显示 (F)",
      ja: "フルスクリーン (F)",
      ko: "전체 화면 (F)",
    },
    "fs.exit": {
      vi: "Thoát toàn màn hình (F)",
      en: "Exit Fullscreen (F)",
      zh: "退出全屏 (F)",
      ja: "フルスクリーン終了 (F)",
      ko: "전체 화면 종료 (F)",
    },
    "audio.unlock": {
      vi: "🔊 Bấm để bật âm thanh điện ảnh",
      en: "🔊 Tap to enable cinematic audio",
      zh: "🔊 点击开启电影音效",
      ja: "🔊 タップしてシネマ音声をオン",
      ko: "🔊 눌러서 시네마 사운드 켜기",
    },
    "btn.replay": {
      vi: "Phát lại cảnh",
      en: "Replay Scene",
      zh: "重播场景",
      ja: "シーンをリプレイ",
      ko: "장면 다시 보기",
    },
    "btn.replay_start": {
      vi: "Phát lại từ đầu",
      en: "Replay from Start",
      zh: "从头重播",
      ja: "最初からリプレイ",
      ko: "처음부터 다시 보기",
    },
    "btn.replay_r": {
      vi: "Chơi / Xem lại (R)",
      en: "Replay (R)",
      zh: "重玩 / 重播 (R)",
      ja: "リプレイ (R)",
      ko: "다시 보기 (R)",
    },
    "label.speed": {
      vi: "Tốc độ khung hình",
      en: "Playback Speed",
      zh: "播放速度",
      ja: "再生速度",
      ko: "재생 속도",
    },
    "scale.slow": {
      vi: "Slow-mo",
      en: "Slow-mo",
      zh: "慢动作",
      ja: "スロー",
      ko: "슬로우",
    },
    "scale.normal": {
      vi: "Chuẩn",
      en: "Normal",
      zh: "标准",
      ja: "標準",
      ko: "기본",
    },
    "scale.fast": {
      vi: "Nhanh",
      en: "Fast",
      zh: "加速",
      ja: "高速",
      ko: "빠름",
    },

    /* ==================== HUB MENU ==================== */
    "hub.eyebrow": {
      vi: "MULTIVERSE SAGA • INTERACTIVE 2D CINEMA ARCADE",
      en: "MULTIVERSE SAGA • INTERACTIVE 2D CINEMA ARCADE",
      zh: "多元宇宙传奇 • 交互式 2D 电影剧场",
      ja: "マルチバース・サーガ • インタラクティブ2Dシネマ",
      ko: "멀티버스 사가 • 인터랙티브 2D 시네마 아케이드",
    },
    "hub.subtitle": {
      vi: "Tuyển tập những phân cảnh bi tráng nhất Đa Vũ Trụ được tái hiện dưới dạng hoạt ảnh 2D điện ảnh tương tác & mini-game nhịp độ nhanh. Chọn một chương bên dưới để bắt đầu ngay.",
      en: "Iconic Avengers: Doomsday moments reimagined as interactive 2D cinema and fast-paced mini-games. Choose a chapter below to begin.",
      zh: "以交互式 2D 电影动画与快节奏小游戏重现多元宇宙最震撼的史诗瞬间。点击下方任意章节立即体验。",
      ja: "マルチバース屈指の壮絶な名シーンを2Dシネマ＆アクションゲームで再現。下のチャプターを選んで開始してください。",
      ko: "멀티버스 최고의 비장한 명장면을 인터랙티브 2D 시네마와 빠른 액션 게임으로 재현했습니다. 아래에서 챕터를 선택하세요.",
    },
    "hub.meta1": {
      vi: "3 Chương sẵn sàng",
      en: "3 Chapters Live",
      zh: "已上线 3 个章节",
      ja: "全3チャプター公開中",
      ko: "3개 챕터 플레이 가능",
    },
    "hub.meta2": {
      vi: "Chế độ Điện ảnh & Chơi nhanh",
      en: "Cinematic & Action Modes",
      zh: "电影导演 & 动作模式",
      ja: "シネマ＆アクション両対応",
      ko: "시네마틱 & 액션 모드",
    },
    "hub.meta3": {
      vi: "5 Ngôn ngữ • Web Audio",
      en: "5 Languages • Web Audio",
      zh: "5 国语言 • 合成音效",
      ja: "5言語対応 • Web Audio",
      ko: "5개 언어 • Web Audio",
    },
    "hub.live": {
      vi: "XEM TRỰC TIẾP",
      en: "LIVE PREVIEW",
      zh: "实时预览",
      ja: "ライブプレビュー",
      ko: "라이브 프리뷰",
    },
    "hub.plays": {
      vi: "lượt chơi",
      en: "plays",
      zh: "次游玩",
      ja: "回プレイ",
      ko: "회 플레이",
    },
    "hub.total_plays": {
      vi: "lượt tham gia",
      en: "total plays",
      zh: "总参与人次",
      ja: "総プレイ数",
      ko: "누적 참여",
    },
    "hub.ch1.badge": {
      vi: "CHƯƠNG I • EARTH-96283",
      en: "CHAPTER I • EARTH-96283",
      zh: "第一章 • 96283号地球",
      ja: "第1章 • アース96283",
      ko: "챕터 I • 지구-96283",
    },
    "hub.ch1.quote": {
      vi: "“Spidey, đứng dậy đi, cả thế giới đang trông cậy vào cậu”",
      en: "“Spidey, get up, the whole world is counting on you”",
      zh: "“小蜘蛛，站起来，全世界都在指望你”",
      ja: "「スパイディ、立ち上がれ、世界中がお前を頼りにしている」",
      ko: "“스파이디, 일어나, 온 세상이 너에게 달려 있어”",
    },
    "hub.ch1.desc": {
      vi: "Người Nhện Tobey Maguire đu tơ đôi lên không trung đối đầu từ trường của Magneto để ngăn quả bom Incursion — kèm kết cục Trái Đất sụp đổ vào điểm kỳ dị chuẩn phim và kết cục What If ăn mừng phong cách Sam Raimi.",
      en: "Tobey Maguire's Spider-Man slingshots skyward against Magneto's electromagnetic pull to stop the Incursion bomb — featuring the movie-accurate planet implosion and a Sam Raimi What-If celebration.",
      zh: "托比·马奎尔版蜘蛛侠双蛛丝弹射升空，对抗万磁王的磁场引力以阻止入侵炸弹——还原电影级地球坍缩奇点与山姆·雷米风 What If 胜利庆祝。",
      ja: "トビー・マグワイアのスパイダーマンがマグニートーの磁力に抗いインカージョン爆弾へ挑む。映画準拠の地球崩壊とサム・ライミ風What If勝利演出を収録。",
      ko: "토비 맥과이어의 스파이더맨이 매그니토의 자기장에 맞서 인커전 폭탄을 막아내는 결전 — 원작의 지구 붕괴와 샘 레이미 스타일 What If 세리머니 포함.",
    },
    "hub.ch1.t1": {
      vi: "Góc ngắm & Từ trường thật",
      en: "Aim Protractor & Magnetism",
      zh: "精准瞄准 & 磁场力学",
      ja: "照準角 & 磁力物理",
      ko: "조준 각도 & 자기장 물리",
    },
    "hub.ch1.t2": {
      vi: "Unmasked / Mặt nạ Raimi",
      en: "Unmasked / Raimi Mask",
      zh: "摘面罩 / 雷米战衣",
      ja: "素顔 / ライミ版マスク",
      ko: "노마스크 / 레이미 마스크",
    },
    "hub.ch1.t3": {
      vi: "What If: Double Finger-Guns",
      en: "What If: Double Finger-Guns",
      zh: "What If：经典双指手枪",
      ja: "What If：指鉄砲ダンス",
      ko: "What If: 더블 핑거건",
    },
    "hub.ch1.cta": {
      vi: "Vào Chương I",
      en: "Enter Chapter I",
      zh: "进入第一章",
      ja: "第1章をプレイ",
      ko: "챕터 I 시작",
    },
    "hub.ch2.badge": {
      vi: "CHƯƠNG II • X-MEN LEGACY",
      en: "CHAPTER II • X-MEN LEGACY",
      zh: "第二章 • X战警传奇",
      ja: "第2章 • X-MENレガシー",
      ko: "챕터 II • 엑스맨 레거시",
    },
    "hub.ch2.quote": {
      vi: "“Không! Đưa họ đi khỏi đây! — Đó là lệnh!”",
      en: "“No! Get them out of here! — That's an order!”",
      zh: "“不！带他们离开这里！——这是命令！”",
      ja: "「ダメだ！みんなを連れて行け！——これは命令だ！」",
      ko: "“안 돼! 그들을 데리고 나가! — 이건 명령이다!”",
    },
    "hub.ch2.desc": {
      vi: "Đội trưởng Scott Summers ở lại cản bước đội quân Sentinel giáp tím mắt xanh của Dr. Doom để X-Jet sơ tán, tháo kính Ruby-Quartz giải phóng toàn lực UNLEASHED thiêu rụi chiến trường.",
      en: "Captain Scott Summers holds back Dr. Doom's emerald-eyed purple Sentinel legion so the X-Jet can escape, ripping off his Ruby-Quartz visor to unleash full-power optic devastation.",
      zh: "镭射眼斯科特留守阻挡毁灭博士的紫甲绿眼哨兵军团以掩护X战机撤离，摘下红宝石目镜释放全功率冲击波焚毁战场。",
      ja: "サイクロップスがドクター・ドゥーム率いる紫装甲・緑眼のセンチネル軍団を食い止め、Xジェット脱出のためにバイザーを外して全力のオプティックブラストを放つ。",
      ko: "사이클롭스가 닥터 둠의 보라색 갑옷·에메랄드 눈 센티넬 군단을 막아 X-제트를 탈출시키고, 바이저를 벗어 최대 출력 광학 빔을 해방합니다.",
    },
    "hub.ch2.t1": {
      vi: "5 Phân cảnh tua Timeline",
      en: "5 Scrubbable Cinema Acts",
      zh: "5 幕可拖动时间轴",
      ja: "5幕タイムライン再生",
      ko: "5막 타임라인 탐색",
    },
    "hub.ch2.t2": {
      vi: "Sentinel chuẩn Poster & Dr. Doom",
      en: "Poster Sentinels & Dr. Doom",
      zh: "海报级哨兵 & 毁灭博士",
      ja: "ポスター準拠センチネル",
      ko: "포스터 센티넬 & 닥터 둠",
    },
    "hub.ch2.t3": {
      vi: "What If: X-Jet Giải cứu",
      en: "What If: X-Jet Rescue",
      zh: "What If：X战机营救",
      ja: "What If：Xジェット救出",
      ko: "What If: X-제트 구출",
    },
    "hub.ch2.cta": {
      vi: "Vào Chương II",
      en: "Enter Chapter II",
      zh: "进入第二章",
      ja: "第2章をプレイ",
      ko: "챕터 II 시작",
    },
    "hub.ch3.badge": {
      vi: "CHƯƠNG III • TWIN-EARTH INCURSION",
      en: "CHAPTER III • TWIN-EARTH INCURSION",
      zh: "第三章 • 双地球对撞入侵",
      ja: "第3章 • 双地球インカージョン",
      ko: "챕터 III • 쌍지구 인커전",
    },
    "hub.ch3.quote": {
      vi: "“Là Bob!”  |  “Giáo sư!”  |  “Chuyện gì xảy ra?”",
      en: "“It's Bob!”  |  “Professor!”  |  “What happened?”",
      zh: "“是鲍勃！”  |  “教授！”  |  “发生了什么？”",
      ja: "「ボブだ！」  |  「プロフェッサー！」  |  「何が起きた？」",
      ko: "“밥이야!”  |  “교수님!”  |  “무슨 일이야?”",
    },
    "hub.ch3.desc": {
      vi: "Magneto tích điện tầng điện ly khuếch đại Thập Nhẫn của Shang-Chi cùng sóng biển Namor; Sentry xuất hiện chặn giữa 2 Trái Đất trong khi thuộc hạ Doom tập kích Giáo sư X — dẫn tới The Void nuốt chửng hoặc What If đẩy lùi Trái Đất!",
      en: "Magneto charges the ionosphere to amplify Shang-Chi's Ten Rings alongside Namor's tidal waves; Sentry steps between two colliding Earths while Doom's assassin ambushes Professor X — triggering The Void's fall or a What-If Solar Eruption!",
      zh: "万磁王给电离层充能放大尚气十环并配合纳摩海啸阻挡对撞；哨兵降临抵住双地球之际，毁灭博士手下偷袭X教授——触发虚无吞噬原著悲剧或 What If 太阳爆发拯救双星！",
      ja: "マグニートーが電離層でシャン・チーのテン・リングスを増幅しネイモアの大波と共闘。セントリーが2つの地球を押し留める中、ドゥームの刺客がプロフェッサーXを襲撃——ザ・ヴォイド墜落かWhat If太陽爆発へ分岐！",
      ko: "매그니토의 전리층 증폭·샹치 텐 링즈·네이머의 파도가 합세하고, 센트리가 두 지구 사이를 막아서는 순간 둠의 암살자가 프로페서 X를 기습합니다 — 더 보이드 추락 혹은 What If 태양 폭발 엔딩!",
    },
    "hub.ch3.t1": {
      vi: "Thập Nhẫn × Từ trường × Namor",
      en: "Ten Rings × Magneto × Namor",
      zh: "十环 × 万磁王 × 纳摩",
      ja: "テン・リングス×磁力×波",
      ko: "텐 링즈 × 매그니토 × 네이머",
    },
    "hub.ch3.t2": {
      vi: "PiP Bảo vệ Giáo sư X song song",
      en: "Dual-Front Prof. X Defense PiP",
      zh: "画中画双线守护X教授",
      ja: "PiP X教授防衛バトル",
      ko: "PiP 프로페서 X 방어전",
    },
    "hub.ch3.t3": {
      vi: "The Void Fall / Solar Eruption",
      en: "The Void Fall / Solar Eruption",
      zh: "虚无坠落 / 太阳爆发",
      ja: "ヴォイド墜落 / 太陽爆発",
      ko: "더 보이드 추락 / 태양 폭발",
    },
    "hub.ch3.cta": {
      vi: "Vào Chương III",
      en: "Enter Chapter III",
      zh: "进入第三章",
      ja: "第3章をプレイ",
      ko: "챕터 III 시작",
    },
    "hub.ch4.tag": {
      vi: "MULTIVERSE RIFT DETECTED",
      en: "MULTIVERSE RIFT DETECTED",
      zh: "检测到多元宇宙裂隙",
      ja: "マルチバースの裂け目を検知",
      ko: "멀티버스 균열 감지됨",
    },
    "hub.ch4.title": {
      vi: "CHƯƠNG IV • SẮP RA MẮT",
      en: "CHAPTER IV • COMING SOON",
      zh: "第四章 • 敬请期待",
      ja: "第4章 • 近日公開",
      ko: "챕터 IV • 출시 예정",
    },
    "hub.ch4.desc": {
      vi: "Hệ thống đa ngôn ngữ & đa chương đã sẵn sàng để mở rộng thêm các phân cảnh tiếp theo của Avengers: Doomsday.",
      en: "Shared 5-language & chapter architecture is ready for the next Avengers: Doomsday battle.",
      zh: "5 国语言与多章节架构已就绪，随时可扩展《复仇者联盟：毁灭日》下一章节。",
      ja: "5言語対応＆チャプター基盤は準備完了。次の『アベンジャーズ：ドゥームズデイ』名場面を追加できます。",
      ko: "5개 언어 및 다중 챕터 아키텍처가 준비되어 다음 어벤져스: 둠스데이 장면을 바로 추가할 수 있습니다.",
    },
    "hub.ch4.pill": {
      vi: "SẮP RA MẮT",
      en: "COMING SOON",
      zh: "敬请期待",
      ja: "近日公開",
      ko: "출시 예정",
    },
    "hub.footer": {
      vi: "Hỗ trợ 5 ngôn ngữ (VI / EN / 中文 / 日本語 / 한국어) • Âm thanh Web Audio tổng hợp • Desktop & Mobile",
      en: "5 Languages Supported (VI / EN / 中文 / 日本語 / 한국어) • Procedural Web Audio • Desktop & Mobile",
      zh: "支持 5 国语言 • Web Audio 实时合成音效 • 兼容电脑与手机",
      ja: "5言語対応 • Web Audio リアルタイム合成 • PC＆モバイル対応",
      ko: "5개 언어 지원 • Web Audio 실시간 사운드 • 데스크톱 & 모바일 지원",
    },

    /* ==================== CHAPTER I: TOBEY ==================== */
    "tobey.suit.unmasked": {
      vi: "Unmasked (Phim gốc)",
      en: "Unmasked (Movie)",
      zh: "摘面罩 (电影版)",
      ja: "素顔 (映画準拠)",
      ko: "노마스크 (영화 원작)",
    },
    "tobey.suit.masked": {
      vi: "Mặt nạ Raimi",
      en: "Raimi Mask",
      zh: "雷米战衣面罩",
      ja: "ライミ版マスク",
      ko: "레이미 마스크",
    },
    "tobey.hud.angle": { vi: "GÓC NGẮM", en: "AIM ANGLE", zh: "瞄准角度", ja: "照準角", ko: "조준 각도" },
    "tobey.hud.dist": { vi: "KHOẢNG CÁCH", en: "DISTANCE", zh: "目标距离", ja: "距離", ko: "거리" },
    "tobey.hud.time": { vi: "THỜI GIAN", en: "TIME SCALE", zh: "时间流速", ja: "時間倍率", ko: "시간 배속" },
    "tobey.hud.mag": { vi: "LỰC KÉO TỪ TÍNH", en: "MAGNETIC PULL", zh: "磁场拉力", ja: "磁力プル", ko: "자기장 인력" },
    "tobey.slider.angle": { vi: "Góc ngắm tơ", en: "Web Aim Angle", zh: "蛛丝瞄准角", ja: "ウェブ照準角", ko: "거미줄 조준 각도" },
    "tobey.slider.mag": { vi: "Lực kéo từ tính", en: "Magnetic Pull", zh: "磁场拉力", ja: "磁力プル強度", ko: "자기장 인력" },
    "tobey.preset.label": { vi: "Kịch bản nhanh:", en: "Quick Presets:", zh: "快捷预设：", ja: "プリセット：", ko: "빠른 프리셋:" },
    "tobey.preset.canon": { vi: "Cảnh gốc (Bi kịch)", en: "Canon (Tragic)", zh: "原著结局 (悲剧)", ja: "原作再現 (悲劇)", ko: "원작 (비극)" },
    "tobey.preset.whatif": { vi: "What If: Bắt dính bom", en: "What If: Catch Bomb", zh: "What If：抓住炸弹", ja: "What If：爆弾を掴む", ko: "What If: 폭탄 포획" },
    "tobey.preset.overload": { vi: "Magneto Quá tải (96%)", en: "Magneto Overload (96%)", zh: "万磁王过载 (96%)", ja: "マグニートー過負荷 (96%)", ko: "매그니토 과부하 (96%)" },
    "tobey.quote.rise": {
      vi: "“Spidey, đứng dậy đi, cả thế giới đang trông cậy vào cậu”",
      en: "“Spidey, get up, the whole world is counting on you”",
      zh: "“小蜘蛛，站起来，全世界都在指望你”",
      ja: "「スパイディ、立ち上がれ、世界中がお前を頼りにしている」",
      ko: "“스파이디, 일어나, 온 세상이 너에게 달려 있어”",
    },
    "tobey.quote.saved": {
      vi: "“WOOHOO! Vẫn còn phong độ chán — Sức mạnh càng lớn, trách nhiệm càng cao!”",
      en: "“WOOHOO! Still got the moves — With great power comes great responsibility!”",
      zh: "“WOOHOO！宝刀未老——能力越大，责任越大！”",
      ja: "「WOOHOO！まだまだ現役だ——大いなる力には大いなる責任が伴う！」",
      ko: "“WOOHOO! 아직 녹슬지 않았어 — 큰 힘에는 큰 책임이 따른다!”",
    },
    "tobey.quote.miss": {
      vi: "Chỉ thiếu vài centimet... Người Nhện bất lực nhìn quả bom trượt khỏi tầm với.",
      en: "Inches short... Spider-Man falls helplessly as the bomb slips beyond his web.",
      zh: "只差几厘米……蜘蛛侠无力地看着炸弹滑出蛛丝射程。",
      ja: "あと数センチ届かず……スパイダーマンは爆弾を取り逃がし落下していく。",
      ko: "불과 몇 센티미터 차이… 스파이더맨은 폭탄을 놓친 채 무력하게 추락합니다.",
    },
    "tobey.quote.snapped": {
      vi: "Từ trường của Magneto quá mạnh — sợi tơ hữu cơ đứt lìa giữa không trung...",
      en: "Magneto's magnetic field is overwhelming — the organic web snaps mid-air...",
      zh: "万磁王的磁场过于强大——有机蛛丝在半空中被硬生生撕断……",
      ja: "マグニートーの磁力が強すぎた——生体ウェブが空中で引きちぎられる……",
      ko: "매그니토의 자기장이 너무 강합니다 — 거미줄이 공중에서 끊어집니다…",
    },
    "tobey.phase.rise": { vi: "Đứng dậy khỏi đống đổ nát", en: "Rising from the ruins", zh: "从废墟中起身", ja: "瓦礫から立ち上がる", ko: "폐허에서 일어서기" },
    "tobey.phase.slingshot": { vi: "Bắn tơ đôi đu lên!", en: "Dual web-slingshot!", zh: "双蛛丝弹射升空！", ja: "デュアルウェブ射出！", ko: "이중 거미줄 도약!" },
    "tobey.phase.aim": { vi: "Căn góc ngắm mục tiêu", en: "Aiming at target", zh: "锁定目标角度", ja: "ターゲット照準中", ko: "목표 각도 조준" },
    "tobey.phase.aim_play": { vi: "Spider-Sense • Căn góc ngắm!", en: "Spider-Sense • Aim & Fire!", zh: "蜘蛛感应 • 瞄准发射！", ja: "スパイダーセンス • 照準！", ko: "스파이더 센스 • 조준 발사!" },
    "tobey.phase.shot": { vi: "Bắn tơ hữu cơ!", en: "Organic web fired!", zh: "射出有机蛛丝！", ja: "生体ウェブ発射！", ko: "거미줄 발사!" },
    "tobey.phase.tug": { vi: "Kéo co với từ trường Magneto!", en: "Magnetic Tug-of-War!", zh: "与万磁王磁场角力！", ja: "磁力綱引きバトル！", ko: "자기장 줄다리기!" },
    "tobey.phase.miss": { vi: "Trượt mục tiêu • Rơi tự do", en: "Missed target • Freefall", zh: "擦肩而过 • 坠落", ja: "わずかに外れ • 落下", ko: "목표 빗나감 • 추락" },
    "tobey.phase.armed": { vi: "> ARMED < • ĐÃ BẬT! Magneto ném bom!", en: "> ARMED < • Magneto hurls the bomb!", zh: "> 已激活 < • 万磁王掷下炸弹！", ja: "> 起動完了 < • マグニートー投下！", ko: "> 가동됨 < • 매그니토 폭탄 투하!" },
    "tobey.phase.blast": { vi: "VỤ NỔ TẬN THẾ • INCURSION!", en: "CATACLYSMIC INCURSION BLAST!", zh: "毁灭性入侵大爆炸！", ja: "破滅的インカージョン爆発！", ko: "대재앙 인커전 폭발!" },
    "tobey.phase.implode": { vi: "Trái Đất vỡ tan & bị hút vào điểm kỳ dị...", en: "Earth shatters & collapses into a singularity...", zh: "地球碎裂并坍缩向奇点……", ja: "地球が砕け特異点へ収縮……", ko: "지구가 산산조각 나 특이점으로 붕괴…" },
    "tobey.phase.void": { vi: "Earth-96283 đã biến mất vào hư không", en: "Earth-96283 vanished into the void", zh: "96283号地球彻底消逝于虚空", ja: "アース96283は虚無へと消えた", ko: "지구-96283이 허공으로 사라졌습니다" },
    "tobey.phase.saved": { vi: "Chiến thắng • Tobey ăn mừng!", en: "Victory • Tobey Celebrates!", zh: "胜利 • 托比经典庆祝！", ja: "勝利 • トビー歓喜のダンス！", ko: "승리 • 토비의 세리머니!" },
    "tobey.end.saved_title": { vi: "EARTH-96283 ĐÃ ĐƯỢC CỨU!", en: "EARTH-96283 SAVED!", zh: "96283号地球得救了！", ja: "アース96283を救った！", ko: "지구-96283을 구했습니다!" },
    "tobey.end.miss_title": { vi: "CÚ BẮN TRƯỢT TRONG GANG TẤC", en: "MISSED BY INCHES", zh: "功亏一篑 • 差之毫厘", ja: "あと数センチ届かず", ko: "간발의 차로 빗나간 사격" },
    "tobey.end.snap_title": { vi: "TỪ TRƯỜNG XÉ ĐỨT SỢI TƠ", en: "MAGNETISM SNAPPED THE WEB", zh: "磁场撕裂了蛛丝", ja: "磁力がウェブを引きちぎった", ko: "자기장이 거미줄을 끊었습니다" },

    /* ==================== CHAPTER II: CYCLOPS ==================== */
    "cyc.hud.evac": { vi: "X-JET SƠ TÁN", en: "X-JET EVAC", zh: "X战机撤离", ja: "Xジェット脱出", ko: "X-제트 탈출" },
    "cyc.hud.sent": { vi: "SENTINEL CÒN LẠI", en: "SENTINELS LEFT", zh: "剩余哨兵", ja: "残存センチネル", ko: "남은 센티넬" },
    "cyc.hud.visor": { vi: "KÍNH RUBY", en: "RUBY VISOR", zh: "红宝石目镜", ja: "ルビーバイザー", ko: "루비 바이저" },
    "cyc.hud.optic": { vi: "CÔNG SUẤT QUANG HỌC", en: "OPTIC OUTPUT", zh: "冲击波功率", ja: "オプティック出力", ko: "광학 빔 출력" },
    "cyc.seq.label": { vi: "Phân cảnh", en: "Scene Sequence", zh: "场景切换", ja: "シーン選択", ko: "장면 선택" },
    "cyc.timeline": { vi: "Dòng thời gian", en: "Timeline Scrubber", zh: "时间轴进度", ja: "タイムライン", ko: "타임라인" },
    "cyc.act1": { vi: "1. Sơ tán", en: "1. Evacuation", zh: "1. 撤离", ja: "1. 脱出", ko: "1. 탈출" },
    "cyc.act2": { vi: "2. Visor Blast", en: "2. Visor Blast", zh: "2. 目镜射线", ja: "2. バイザー砲", ko: "2. 바이저 빔" },
    "cyc.act3": { vi: "3. Phục kích", en: "3. Ambush", zh: "3. 伏击", ja: "3. 奇襲", ko: "3. 기습" },
    "cyc.act4": { vi: "4. Unleashed", en: "4. Unleashed", zh: "4. 摘镜全开", ja: "4. 全力解放", ko: "4. 전력 해방" },
    "cyc.act5": { vi: "5. Final Rest", en: "5. Final Rest", zh: "5. 最终安息", ja: "5. 永遠の眠り", ko: "5. 마지막 안식" },
    "cyc.q.gambit": { vi: "“Chúng tôi sẽ vòng lại đón anh, Scott.”", en: "“We'll circle back for you, Scott.”", zh: "“我们会绕回来接你的，斯科特。”", ja: "「必ず戻って迎えに来るぞ、スコット。」", ko: "“돌아와서 데리러 올게, 스콧.”" },
    "cyc.q.no": { vi: "“Không! Không! Đưa họ đi khỏi đây!”", en: "“No! No! Get them out of here!”", zh: "“不！不！带他们离开这里！”", ja: "「ダメだ！みんなをここから連れて行け！」", ko: "“안 돼! 안 돼! 그들을 여기서 데리고 나가!”" },
    "cyc.q.order": { vi: "“—Bạn tôi.”   |   “—Đó là lệnh!”", en: "“—My friend.”   |   “—That's an order!”", zh: "“——我的朋友。”   |   “——这是命令！”", ja: "「——友よ。」   |   「——これは命令だ！」", ko: "“—친구여.”   |   “—이건 명령이다!”" },
    "cyc.q.visor": { vi: "Tia quang học qua kính Ruby-Quartz liên tục càn quét tuyến đầu Sentinel...", en: "Ruby-Quartz visor blasts tear across the advancing Sentinel frontline...", zh: "红宝石目镜聚焦冲击波不断横扫逼近的哨兵前线……", ja: "ルビーバイザーからの集中ビームが迫るセンチネル前線を焼き払う……", ko: "루비 바이저 광학 빔이 전진하는 센티넬 선두를 휩씁니다…" },
    "cyc.q.ambush": { vi: "Đội quân Sentinel kích hoạt pháo lòng bàn tay dưới lệnh Dr. Doom!", en: "Dr. Doom's Sentinels fire blazing palm repulsors at Cyclops!", zh: "毁灭博士麾下的哨兵军团启动掌心炮发动伏击！", ja: "ドゥームの命を受けたセンチネル軍団が掌底リパルサーを発射！", ko: "닥터 둠의 명령 아래 센티넬 군단이 손바닥 리펄서를 발사합니다!" },
    "cyc.q.remove": { vi: "“Nếu chỉ còn một cơ hội cuối cùng... Cất cánh đi!”", en: "“If this is our one last chance... Fly!”", zh: "“如果这是最后的机会……起飞吧！”", ja: "「これが最後のチャンスなら……飛べ！」", ko: "“이게 마지막 기회라면… 날아올라!”" },
    "cyc.q.unleash": { vi: "Tia quang học không kính chắn xé toạc bầu trời, thiêu chảy cả đội quân Sentinel!", en: "Unshielded optic fury rips the sky open, vaporizing the entire Sentinel legion!", zh: "毫无束缚的光学洪流撕裂苍穹，瞬间融化整支哨兵军团！", ja: "制御を解き放った紅蓮の奔流が空を裂き、センチネル軍団を蒸発させる！", ko: "제어 장치를 벗어던진 붉은 광학 폭풍이 하늘을 가르고 센티넬 군단을 녹여버립니다!" },
    "cyc.q.xjet_safe": { vi: "X-Jet bứt tốc qua bầu trời đỏ rực — toàn bộ đồng đội đã thoát nạn nhờ Scott!", en: "The X-Jet breaks clear through the crimson storm — the team escapes thanks to Scott!", zh: "X战机冲破赤红风暴——全员因斯科特的牺牲成功脱险！", ja: "Xジェットが紅蓮の嵐を突破——スコットの犠牲で仲間たちは脱出した！", ko: "X-제트가 붉은 폭풍을 뚫고 탈출했습니다 — 스콧 덕분에 모두가 살아남았습니다!" },
    "cyc.q.rest": { vi: "“Anh làm được rồi... Cả đội an toàn rồi.”", en: "“I did it... Everyone's safe.”", zh: "“我做到了……大家都安全了。”", ja: "「やり遂げた……みんな無事だ。」", ko: "“해냈어… 모두가 안전해.”" },
    "cyc.q.rescue": { vi: "“Đã bảo là sẽ vòng lại đón anh mà, Scott! Lên tàu thôi Đội trưởng!”", en: "“Told you we'd come back for you, Scott! Climb aboard, Captain!”", zh: "“我就说会回来接你的，斯科特！上机吧，队长！”", ja: "「迎えに来ると言っただろう、スコット！乗れよ、隊長！」", ko: "“다시 데리러 온다고 했잖아, 스콧! 올라타, 캡틴!”" },
    "cyc.end.canon_title": { vi: "“ĐÓ LÀ LỆNH!” — X-JET ĐÃ THOÁT AN TOÀN", en: "“THAT'S AN ORDER!” — X-JET ESCAPED SAFELY", zh: "“这是命令！”——X战机安全撤离", ja: "「これは命令だ！」——Xジェット脱出成功", ko: "“이건 명령이다!” — X-제트 안전 탈출" },
    "cyc.end.surv_title": { vi: "ĐỘI TRƯỞNG CYCLOPS SỐNG SÓT!", en: "CAPTAIN CYCLOPS SURVIVES!", zh: "队长镭射眼成功生还！", ja: "隊長サイクロップス生還！", ko: "캡틴 사이클롭스 생존!" },

    /* ==================== CHAPTER III: SENTRY / INCURSION ==================== */
    "sen.hud.sep": { vi: "KHOẢNG CÁCH 2 TRÁI ĐẤT", en: "EARTH SEPARATION", zh: "双地球间距", ja: "双地球の距離", ko: "두 지구 간격" },
    "sen.hud.xavier": { vi: "LIÊN KẾT GIÁO SƯ X", en: "PROF. X LINK", zh: "X教授心灵链接", ja: "X教授テレパシー", ko: "프로페서 X 링크" },
    "sen.hud.sentry": { vi: "TRẠNG THÁI SENTRY", en: "SENTRY STATE", zh: "哨兵状态", ja: "セントリー状態", ko: "센트리 상태" },
    "sen.hud.power": { vi: "NĂNG LƯỢNG CHẶN INCURSION", en: "INCURSION HOLD POWER", zh: "阻挡对撞能量", ja: "衝突阻止エネルギー", ko: "인커전 저지 출력" },
    "sen.ending.canon": { vi: "Cảnh gốc: The Void & Nổ tung", en: "Canon: The Void & Collision", zh: "电影原著：虚无吞噬与对撞", ja: "原作：ザ・ヴォイド＆衝突", ko: "원작: 더 보이드 & 충돌" },
    "sen.ending.whatif": { vi: "What If: Sentry Đẩy lùi Trái Đất", en: "What If: Solar Eruption Save", zh: "What If：太阳爆发拯救双星", ja: "What If：太陽爆発で救済", ko: "What If: 태양 폭발 구원" },
    "sen.act1": { vi: "1. Tầng điện ly", en: "1. Ionosphere", zh: "1. 电离层充能", ja: "1. 電離層増幅", ko: "1. 전리층 증폭" },
    "sen.act2": { vi: "2. Bộ ba hợp lực", en: "2. Trinity Hold", zh: "2. 三雄联手", ja: "2. 三英雄共闘", ko: "2. 삼인 합공" },
    "sen.act3": { vi: "3. Sentry xuất hiện", en: "3. Sentry Rises", zh: "3. 哨兵降临", ja: "3. セントリー降臨", ko: "3. 센트리 강림" },
    "sen.act4": { vi: "4. Tập kích Giáo sư X", en: "4. Xavier Ambush", zh: "4. 偷袭X教授", ja: "4. X教授襲撃", ko: "4. 교수님 기습" },
    "sen.act5": { vi: "5. The Void / Solar", en: "5. Void / Solar", zh: "5. 虚无 / 爆发", ja: "5. ヴォイド/太陽", ko: "5. 보이드 / 태양" },
    "sen.act6": { vi: "6. Kết cục Đa Vũ Trụ", en: "6. Final Fate", zh: "6. 终极结局", ja: "6. 最終決着", ko: "6. 최후의 결말" },
    "sen.q.sc1": {
      vi: "“Này, tôi không muốn thô lỗ, nhưng trông chẳng giống ông đang làm gì cả.”",
      en: "“Not that I want to be rude, but it doesn't look like you're doing anything.”",
      zh: "“不是我想无礼，但你看起来好像什么都没在做。”",
      ja: "「無礼を言うつもりはないが、何もしていないように見えるぞ。」",
      ko: "“무례하게 굴려는 건 아니지만, 아무것도 안 하는 것처럼 보이는데요.”",
    },
    "sen.q.mag1": {
      vi: "“Tôi đang điều hướng lại tầng điện ly—để chiếm đoạt các dòng điện xoáy và tăng cường sức mạnh cho vòng của cậu.”",
      en: "“I'm rerouting the ionosphere—to siphon the eddy currents and enhance the power of your rings.”",
      zh: "“我正在重塑电离层——汲取涡流电流，以大幅增强你十环的力量。”",
      ja: "「電離層を再誘導している——渦電流を取り込み、お前のリングの力を増幅するためだ。」",
      ko: "“전리층의 흐름을 돌리고 있다—와전류를 끌어와 네 텐 링즈의 힘을 증폭시키기 위해서지.”",
    },
    "sen.q.mag2": {
      vi: "“Bây giờ! Tung trang sức của cậu lên không ngay!”",
      en: "“Now! Throw your jewelry into the air now!”",
      zh: "“就是现在！立刻把你的首饰抛向空中！”",
      ja: "「今だ！お前の装身具を空へ放り投げろ！」",
      ko: "“지금이야! 네 장신구를 당장 하늘로 던져 올려!”",
    },
    "sen.q.trinity": {
      vi: "“Có hiệu quả!” — Thập Nhẫn dựng thẳng đan xen cùng lốc xoáy biển trung tâm của Namor giữ Earth-828, nhưng vẫn chưa đủ!",
      en: "“It's working!” — Interlocking vertical Ten Rings & Namor's central ocean maelstrom slow Earth-828—but it's still not enough!",
      zh: "“起效了！”——拔地而起交错矗立的十环与纳摩中央巨型水龙卷顶住828号地球——但力量仍旧不够！",
      ja: "「効いている！」——空へ屹立し交差するテン・リングスとネイモアの中央大渦がアース828を支える——だがまだ足りない！",
      ko: "“통하고 있어!” — 수직으로 얽힌 텐 링즈와 네이머의 중앙 해일 소용돌이가 지구-828을 버티지만—아직 역부족입니다!",
    },
    "sen.q.bob": {
      vi: "“LÀ BOB!” — Giữa khoảng cách sát sạt của Earth-616 & Earth-828, luồng aura vàng rực bùng nổ cùng Sentry xuất hiện ở giữa!",
      en: "“IT'S BOB!” — Right in the burning gap between Earth-616 & Earth-828, golden solar aura erupts as Sentry blazes between both worlds!",
      zh: "“是鲍勃！”——就在616号与828号地球即将相撞的狭缝间，炽烈金色光环轰然爆发，哨兵闪耀现身抵住双星！",
      ja: "「ボブだ！」——アース616とアース828が触れる寸前の狭間で黄金のオーラが炸裂し、セントリーが二つの地球の間へ降臨！",
      ko: "“밥이야!” — 지구-616과 지구-828이 맞닿기 직전, 찬란한 황금 오라와 함께 센트리가 두 행성 사이에 강림합니다!",
    },
    "sen.q.xavier": {
      vi: "“Thành công rồi, Robert. Chúng ta đã mở khóa tiềm năng chân chính của cậu. Cậu cảm thấy thế nào?”",
      en: "“It's working, Robert. We've unlocked your true potential. How do you feel?”",
      zh: "“成功了，罗伯特。我们解锁了你真正的潜能。你感觉如何？”",
      ja: "「うまくいっている、ロバート。君の真の力を解放した。気分はどうだ？」",
      ko: "“성공이야, 로버트. 네 진정한 잠재력을 해방했어. 기분이 어때?”",
    },
    "sen.q.sentry_more": {
      vi: "“Như thể... tôi có thể làm được hơn thế nữa.”",
      en: "“Like I could do more.”",
      zh: "“感觉……我还能做到更多。”",
      ja: "「まるで……もっとできる気がする。」",
      ko: "“마치… 더 해낼 수 있을 것 같아요.”",
    },
    "sen.q.ambush": {
      vi: "Gambit & Yelena Belova vật lộn quyết liệt ngăn nữ phù thủy đeo mặt nạ đến từ Latveria áp sát Giáo sư X!",
      en: "Gambit & Yelena Belova clash fiercely against the Latverian Masked Sorceress closing in on Professor X!",
      zh: "牌皇与叶莲娜激烈搏斗，死死阻挡来自拉托维尼亚的蒙面女巫逼近X教授！",
      ja: "ガンビット＆エレーナがラトベリアの仮面の魔女と激しく組み合い、プロフェッサーXを守り抜く！",
      ko: "갬빗과 옐레나 벨로바가 프로페서 X에게 다가오는 라트베리아의 가면 마녀와 치열하게 격돌합니다!",
    },
    "sen.q.prof": {
      vi: "“GIÁO SƯ!!” — Liên kết tâm linh đứt đoạn! Bóng tối THE VOID lập tức lan khắp gương mặt Sentry!",
      en: "“PROFESSOR!!” — The telepathic link shatters! THE VOID creeps across Sentry's golden face!",
      zh: "“教授！！”——心灵链接骤然断裂！漆黑的虚无（THE VOID）瞬间吞噬哨兵！",
      ja: "「プロフェッサー！！」——テレパシーが断絶！漆黒のザ・ヴォイドがセントリーを蝕む！",
      ko: "“교수님!!” — 텔레파시 연결이 끊어집니다! 칠흑 같은 더 보이드가 센트리를 잠식합니다!",
    },
    "sen.q.what_happened": {
      vi: "Magneto kinh hoàng ngước lên: “Chuyện gì xảy ra?” — Không còn ai đủ sức giữ hai Trái Đất nữa...",
      en: "Magneto looks up in horror: “What happened?” — Nobody left can hold two worlds apart...",
      zh: "万磁王惊恐抬头：“发生了什么？”——再也没有人能阻挡两颗地球相撞……",
      ja: "マグニートーが戦慄し叫ぶ「何が起きた？」——もはや二つの地球を止める者はいない……",
      ko: "매그니토가 경악하며 외칩니다: “무슨 일이야?” — 이제 두 지구를 막을 이는 아무도 없습니다…",
    },
    "sen.q.solar_win": {
      vi: "Giáo sư X được bảo vệ an toàn! Sentry bùng nổ Sức mạnh Một Triệu Mặt Trời đẩy văng Trái Đất song song ra vũ trụ!",
      en: "Professor X stands safe! Sentry unleashes a Solar Eruption, hurling the Alternate Earth back into space!",
      zh: "X教授化险为夷！哨兵爆发百万恒星太阳之力，将对撞地球硬生生推回深空！",
      ja: "プロフェッサーXを守り抜いた！セントリーが太陽爆発を放ち、異世界の地球を宇宙へ押し返す！",
      ko: "프로페서 X를 지켜냈습니다! 센트리가 태양 폭발을 해방해 평행 지구를 우주로 밀어냅니다!",
    },
    "sen.act5.void": {
      vi: "5. THE VOID — Sentry rơi tự do!",
      en: "5. THE VOID — Sentry plummets!",
      zh: "5. 虚无吞噬 — 哨兵失控坠落！",
      ja: "5. ザ・ヴォイド — セントリー墜落！",
      ko: "5. 더 보이드 — 센트리 추락!",
    },
    "sen.act5.solar": {
      vi: "5. SENTRY SOLAR ERUPTION!",
      en: "5. SENTRY SOLAR ERUPTION!",
      zh: "5. 哨兵太阳爆发！",
      ja: "5. セントリー太陽爆発！",
      ko: "5. 센트리 태양 폭발!",
    },
    "sen.act6.canon": {
      vi: "6. HAI TRÁI ĐẤT VA CHẠM & NỔ TUNG!",
      en: "6. TWIN EARTHS COLLIDE & EXPLODE!",
      zh: "6. 双地球相撞毁灭！",
      ja: "6. 二つの地球が激突・消滅！",
      ko: "6. 두 지구 충돌 및 대폭발!",
    },
    "sen.act6.whatif": {
      vi: "6. CẢ HAI THẾ GIỚI ĐƯỢC CỨU!",
      en: "6. BOTH WORLDS SAVED!",
      zh: "6. 双地球成功获救！",
      ja: "6. 二つの世界を救出！",
      ko: "6. 두 세계를 구했습니다!",
    },
    "sen.play.s1.phase": {
      vi: "Giai đoạn 1/3 • Đồng bộ Thập Nhẫn × Từ trường × Sóng biển!",
      en: "Stage 1/3 • Sync Ten Rings × Ionosphere × Ocean!",
      zh: "阶段 1/3 • 同步十环 × 电离层 × 海啸！",
      ja: "ステージ 1/3 • テン・リングス×電離層×海を同期！",
      ko: "스테이지 1/3 • 텐 링즈 × 전리층 × 파도 동기화!",
    },
    "sen.play.s1.hint": {
      vi: "Bấm đúng lúc vòng sáng tím chạm vòng vàng (3 lần)!",
      en: "Hit SPACE / CLICK when the purple ring crosses the gold ring (3×)!",
      zh: "在紫色光环重合金色光环瞬间按 SPACE / 点击 (3次)！",
      ja: "紫の輪が金の輪に重なる瞬間に SPACE / クリック (3回)！",
      ko: "보라색 링이 금색 링과 겹칠 때 SPACE / 클릭 (3회)!",
    },
    "sen.play.s2.phase": {
      vi: "Giai đoạn 2/3 • Giữ 2 Trái Đất & Bảo vệ Giáo sư X!",
      en: "Stage 2/3 • Hold Two Earths & Protect Professor X!",
      zh: "阶段 2/3 • 顶住双地球并守护X教授！",
      ja: "ステージ 2/3 • 双地球を押し留めX教授を守れ！",
      ko: "스테이지 2/3 • 두 지구 저지 & 프로페서 X 보호!",
    },
    "sen.play.s2.key": {
      vi: "GIỮ SPACE + BẤM [E] / CLICK Ô GIÁO SƯ X",
      en: "HOLD SPACE + PRESS [E] / CLICK XAVIER PiP",
      zh: "按住 SPACE + 按 [E] / 点击 X教授窗口",
      ja: "SPACE長押し + [E] / X教授画面クリック",
      ko: "SPACE 홀드 + [E] / 프로페서 X 창 클릭",
    },
    "sen.play.s2.hint": {
      vi: "Giữ SPACE nâng 2 Trái Đất đồng thời bấm liên tục [E] / Click PiP giúp Gambit & Yelena thắng màn vật lộn với Nữ phù thủy Latveria!",
      en: "Hold SPACE to hold both Earths while mashing [E] / clicking PiP for Gambit & Yelena to overpower the Latverian Sorceress!",
      zh: "按住 SPACE 顶住双地球，同时连按 [E] / 点击画中画助牌皇与叶莲娜在角力中击退拉托维尼亚女巫！",
      ja: "SPACEで双地球を支えつつ [E] / PiP連打でガンビット＆エレーナとラトベリアの魔女を押し返せ！",
      ko: "SPACE로 두 지구를 버티면서 [E] / PiP 연타로 갬빗·옐레나와 라트베리아 마녀의 격투에서 승리하세요!",
    },
    "sen.play.s3.phase": {
      vi: "Giai đoạn 3/3 • SENTRY SOLAR ERUPTION!",
      en: "Stage 3/3 • SENTRY SOLAR ERUPTION!",
      zh: "阶段 3/3 • 哨兵太阳爆发！",
      ja: "ステージ 3/3 • セントリー太陽爆発！",
      ko: "스테이지 3/3 • 센트리 태양 폭발!",
    },
    "sen.play.s3.key": {
      vi: "NHẤP LIÊN TỤC SPACE / CLICK!",
      en: "MASH SPACE / CLICK!",
      zh: "疯狂连按 SPACE / 点击！",
      ja: "SPACE / クリック連打！",
      ko: "SPACE / 클릭 연타!",
    },
    "sen.play.s3.hint": {
      vi: "Giải phóng Sức mạnh Một Triệu Mặt Trời đẩy lùi Earth-828!",
      en: "Unleash the Power of a Million Exploding Suns to push Earth-828 back!",
      zh: "释放百万恒星爆发之力将828号地球推回宇宙！",
      ja: "百万の太陽の力でアース828を押し返せ！",
      ko: "백만 태양의 힘을 해방해 지구-828을 밀어내세요!",
    },
    "sen.play.defend": {
      vi: "⚡ GAMBIT & YELENA PHẢN CÔNG (E / CLICK)",
      en: "⚡ GAMBIT & YELENA STRIKE (E / CLICK)",
      zh: "⚡ 牌皇 & 叶莲娜反击 (E / 点击)",
      ja: "⚡ ガンビット＆エレーナ反撃 (E / クリック)",
      ko: "⚡ 갬빗 & 옐레나 반격 (E / 클릭)",
    },
    "sen.play.void_phase": {
      vi: "GIÁO SƯ X NGÃ XUỐNG — THE VOID THỨC TỈNH!",
      en: "PROFESSOR X FALLS — THE VOID AWAKENS!",
      zh: "X教授陨落 — 虚无降临！",
      ja: "プロフェッサーX陥落 — ザ・ヴォイド覚醒！",
      ko: "프로페서 X 함락 — 더 보이드 각성!",
    },
    "sen.end.canon_title": {
      vi: "THE VOID THỨC TỈNH — EARTH-616 × EARTH-828 VA CHẠM",
      en: "THE VOID RISES — EARTH-616 × EARTH-828 COLLIDE",
      zh: "虚无降临 — 616号与828号地球对撞毁灭",
      ja: "ザ・ヴォイド覚醒 — アース616×アース828衝突",
      ko: "더 보이드 각성 — 지구-616 × 지구-828 충돌",
    },
    "sen.end.canon_desc": {
      vi: "Nữ phù thủy đeo mặt nạ từ Latveria phá vỡ phòng tuyến của Gambit & Yelena rồi hạ sát Giáo sư X. Sentry bị The Void kiểm soát và rơi tự do, khiến Earth-616 và Earth-828 va chạm nổ tung.",
      en: "The Latverian Masked Sorceress broke through Gambit & Yelena's fierce struggle and struck down Professor X. Consumed by The Void, Sentry plummeted—leaving Earth-616 and Earth-828 to collide.",
      zh: "拉托维尼亚蒙面女巫冲破牌皇与叶莲娜的殊死抵抗击杀X教授，哨兵被虚无吞噬坠落，616号与828号地球轰然相撞毁灭。",
      ja: "ラトベリアの仮面の魔女がガンビットとエレーナの激闘を突破しプロフェッサーXを討つ。ザ・ヴォイドに呑まれたセントリーは墜落し、アース616と828が衝突した。",
      ko: "라트베리아의 가면 마녀가 갬빗과 옐레나의 격렬한 저항을 뚫고 프로페서 X를 쓰러뜨렸고, 더 보이드에 잠식된 센트리가 추락하며 지구-616과 지구-828이 충돌했습니다.",
    },
    "sen.end.saved_title": {
      vi: "SENTRY SOLAR ERUPTION — EARTH-616 & EARTH-828 ĐƯỢC CỨU!",
      en: "SENTRY SOLAR ERUPTION — EARTH-616 & EARTH-828 SAVED!",
      zh: "哨兵太阳爆发 — 616号与828号地球成功获救！",
      ja: "セントリー太陽爆発 — アース616＆828を救出！",
      ko: "센트리 태양 폭발 — 지구-616 & 지구-828 구원!",
    },
    "sen.end.saved_desc": {
      vi: "Gambit & Yelena đánh bại nữ phù thủy Latveria giữ an toàn cho Giáo sư X; cùng với Thập Nhẫn đan xen, tầng điện ly Magneto và lốc xoáy Namor, Sentry đã đẩy văng Earth-828 khỏi Earth-616!",
      en: "Gambit & Yelena overpowered the Latverian Sorceress to keep Professor X safe; paired with Trinity Synergy, Sentry unleashed 100% Solar Eruption power to push Earth-828 away from Earth-616!",
      zh: "牌皇与叶莲娜力克拉托维尼亚女巫护住X教授，在三雄完美协同下，哨兵完全解放太阳之力将828号地球推离616号地球！",
      ja: "ガンビットとエレーナがラトベリアの魔女を撃退しプロフェッサーXを守り抜き、セントリーが100%の太陽出力でアース828をアース616から押し戻した！",
      ko: "갬빗과 옐레나가 라트베리아 마녀를 제압해 프로페서 X를 지켜냈고, 삼인 합공과 함께 센트리가 100% 태양 폭발로 지구-828을 지구-616으로부터 밀어냈습니다!",
    },
  };

  let currentLang = "vi";
  try {
    const saved = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
    if (saved && SUPPORTED.some((l) => l.code === saved)) currentLang = saved;
  } catch (e) {}

  const listeners = [];

  function t(key, fallback = "") {
    const entry = DICT[key];
    if (!entry) return fallback || key;
    return entry[currentLang] || entry.vi || entry.en || fallback || key;
  }

  function applyDOM(root = document) {
    if (!root || !root.querySelectorAll) return;
    root.documentElement && (root.documentElement.lang = currentLang);
    root.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (DICT[key]) el.textContent = t(key);
    });
    root.querySelectorAll("[data-i18n-title]").forEach((el) => {
      const key = el.getAttribute("data-i18n-title");
      if (DICT[key]) el.setAttribute("title", t(key));
    });
    root.querySelectorAll(".lang-select").forEach((sel) => {
      if (sel.value !== currentLang) sel.value = currentLang;
    });
  }

  function setLang(code) {
    if (!SUPPORTED.some((l) => l.code === code)) return;
    currentLang = code;
    try {
      global.localStorage && global.localStorage.setItem(STORAGE_KEY, code);
    } catch (e) {}
    applyDOM(document);
    listeners.forEach((fn) => {
      try { fn(currentLang); } catch (e) {}
    });
  }

  function onChange(fn) {
    if (typeof fn === "function") listeners.push(fn);
  }

  function mountSelector(containerSelector) {
    const container = typeof containerSelector === "string"
      ? document.querySelector(containerSelector)
      : containerSelector;
    if (!container) return null;
    if (container.querySelector(".lang-select")) return container.querySelector(".lang-select");

    const select = document.createElement("select");
    select.className = "lang-select";
    select.setAttribute("aria-label", "Language / Ngôn ngữ");
    SUPPORTED.forEach((l) => {
      const opt = document.createElement("option");
      opt.value = l.code;
      opt.textContent = l.label;
      if (l.code === currentLang) opt.selected = true;
      select.appendChild(opt);
    });
    select.addEventListener("change", (e) => setLang(e.target.value));
    container.prepend(select);
    return select;
  }

  global.DoomsdayI18n = {
    SUPPORTED,
    DICT,
    getLang: () => currentLang,
    setLang,
    t,
    applyDOM,
    onChange,
    mountSelector,
  };

  if (global.document) {
    global.document.addEventListener("DOMContentLoaded", () => applyDOM(global.document));
  }
})(window);

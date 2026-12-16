export type TemplatePurpose = 'retro-sprint' | 'do-an' | 'workshop';

export type FrameColor = 'yellow' | 'red' | 'green' | 'blue' | 'orange' | 'violet';

export interface TemplateFrame {
  name: string;
  color: FrameColor;
  hint: string;
  w: number;
  h: number;
  x: number;
  y: number;
}

export interface TemplateStep {
  time: string;
  title: string;
  body: string;
}

export interface RetroTemplate {
  slug: string;
  name: string;
  tagline: string;
  boardName: string;
  when: string;
  outcome: string;
  duration: string;
  teamSize: string;
  purposes: TemplatePurpose[];
  frames: TemplateFrame[];
  steps: TemplateStep[];
  tips: string[];
}

export const TEMPLATE_PURPOSES: ReadonlyArray<{
  id: TemplatePurpose;
  label: string;
  hint: string;
}> = [
  {
    id: 'retro-sprint',
    label: 'Retro sprint',
    hint: 'Nhìn lại sprint vừa rồi để chọn việc cải tiến cho sprint sau.',
  },
  {
    id: 'do-an',
    label: 'Đồ án nhóm',
    hint: 'Họp nhóm dự án, lớp học hoặc đồ án môn.',
  },
  {
    id: 'workshop',
    label: 'Workshop',
    hint: 'Buổi làm việc ngắn với nhiều người tham gia.',
  },
];

export function purposeLabel(id: TemplatePurpose): string {
  return TEMPLATE_PURPOSES.find((purpose) => purpose.id === id)?.label ?? id;
}

export const TEMPLATES: readonly RetroTemplate[] = [
  {
    slug: 'start-stop-continue',
    name: 'Start / Stop / Continue',
    tagline: 'Ba câu hỏi ngắn gọn để nhóm quyết định nên bắt đầu, dừng và giữ tiếp điều gì.',
    boardName: 'Retro Sprint — Start / Stop / Continue',
    when: 'Khi nhóm muốn một buổi retro nhanh, dễ vào việc và ai cũng hiểu ngay ba câu hỏi. Hợp cho cả nhóm mới họp retro lần đầu.',
    outcome: 'Mỗi người có tiếng nói, cả nhóm chốt được 2–3 việc cải tiến cụ thể cho sprint sau.',
    duration: '30–45 phút',
    teamSize: '4–10 người',
    purposes: ['retro-sprint', 'workshop'],
    frames: [
      {
        name: 'Start',
        color: 'green',
        hint: 'Việc nên bắt đầu làm từ sprint sau.',
        w: 240,
        h: 640,
        x: 0,
        y: 0,
      },
      {
        name: 'Stop',
        color: 'red',
        hint: 'Việc đang gây lãng phí hoặc khó chịu, nên dừng lại.',
        w: 240,
        h: 640,
        x: 280,
        y: 0,
      },
      {
        name: 'Continue',
        color: 'blue',
        hint: 'Việc đang tốt, cả nhóm muốn giữ tiếp.',
        w: 240,
        h: 640,
        x: 560,
        y: 0,
      },
    ],
    steps: [
      {
        time: '5 phút',
        title: 'Mở bảng và mời cả nhóm',
        body: 'Mỗi người vào board trước giờ bắt đầu. Chốt trước giới hạn 3 phiếu mỗi người để cả nhóm biết sẽ chọn việc thế nào.',
      },
      {
        time: '8 phút',
        title: 'Viết note theo ba khung',
        body: 'Mỗi người viết 2–3 note: một điều nên Start, một điều nên Stop và một điều nên Continue. Mỗi note chỉ một ý, viết ngắn như đang nói với đồng đội.',
      },
      {
        time: '7 phút',
        title: 'Đọc to và gom ý trùng',
        body: 'Cả nhóm xem từng khung và đọc note thành tiếng. Gom các note cùng chủ đề lại cạnh nhau; ý nào chưa rõ thì hỏi ngay người viết.',
      },
      {
        time: '5 phút',
        title: 'Bỏ phiếu bằng chấm',
        body: 'Mỗi thành viên chấm phiếu vào những note mình muốn làm nhất. Ý nhiều phiếu nhất là ứng viên cho sprint sau.',
      },
      {
        time: '10 phút',
        title: 'Chuyển note thành task',
        body: 'Chọn 2–3 note được phiếu cao nhất, promote thành task Kanban, giao người phụ trách và đặt deadline. Ý nào chưa thống nhất được thì để lại board cho buổi sau.',
      },
      {
        time: '3 phút',
        title: 'Chốt lại và hẹn xem lại',
        body: 'Đọc lại danh sách việc đã nhận và hẹn ngày xem kết quả ở retro kế tiếp.',
      },
    ],
    tips: [
      'Nếu chỉ có dưới 30 phút, bỏ bước gom nhóm và bỏ phiếu một vòng duy nhất.',
      'Khuyến khích note cụ thể: “Stop họp quá 45 phút” dễ hành động hơn “Stop họp dài”.',
    ],
  },
  {
    slug: '4ls',
    name: '4Ls',
    tagline: 'Nhìn lại chặng vừa qua qua bốn góc: thích, học được, còn thiếu và mong muốn.',
    boardName: 'Retro Sprint — 4Ls',
    when: 'Khi nhóm cần một bức tranh đầy đủ hơn Start/Stop/Continue, nhất là cuối dự án hoặc sau một sprint nhiều thay đổi.',
    outcome: 'Nhóm thấy cả điều làm tốt lẫn khoảng trống, rồi chọn đúng vài việc cần ưu tiên.',
    duration: '45–60 phút',
    teamSize: '5–10 người',
    purposes: ['retro-sprint', 'do-an'],
    frames: [
      {
        name: 'Liked',
        color: 'yellow',
        hint: 'Điều nhóm thích trong chặng vừa qua.',
        w: 390,
        h: 360,
        x: 0,
        y: 0,
      },
      {
        name: 'Learned',
        color: 'green',
        hint: 'Điều học được về cách làm việc hoặc sản phẩm.',
        w: 390,
        h: 360,
        x: 430,
        y: 0,
      },
      {
        name: 'Lacked',
        color: 'red',
        hint: 'Điều còn thiếu: công cụ, thông tin, người.',
        w: 390,
        h: 360,
        x: 0,
        y: 400,
      },
      {
        name: 'Longed for',
        color: 'blue',
        hint: 'Điều nhóm mong có trong chặng tới.',
        w: 390,
        h: 360,
        x: 430,
        y: 400,
      },
    ],
    steps: [
      {
        time: '5 phút',
        title: 'Chuẩn bị bảng và mốc thời gian',
        body: 'Mời cả nhóm vào board, để sẵn mốc sprint hoặc mốc dự án để mọi người cùng nhớ những gì đã diễn ra.',
      },
      {
        time: '10 phút',
        title: 'Viết riêng cho từng góc',
        body: 'Mỗi người viết 1–3 note cho mỗi góc Liked, Learned, Lacked và Longed for. Chưa bình luận khi cả nhóm còn đang viết.',
      },
      {
        time: '10 phút',
        title: 'Chia sẻ theo từng khung',
        body: 'Lần lượt mở từng góc; người viết đọc note và nói thêm một câu nếu cần. Người nghe đặt câu hỏi để làm rõ.',
      },
      {
        time: '5 phút',
        title: 'Gom nhóm và làm rõ',
        body: 'Xếp các note cùng chủ đề lại gần nhau và đánh dấu những ý cần bàn sâu hơn.',
      },
      {
        time: '10 phút',
        title: 'Bỏ phiếu chọn ưu tiên',
        body: 'Chấm 3 phiếu mỗi người cho các ý đáng làm nhất; ưu tiên góc Lacked và Longed for nếu nhóm muốn cải thiện nhanh.',
      },
      {
        time: '10 phút',
        title: 'Biến thành việc làm',
        body: 'Promote 2–3 note thành task Kanban, ghi rõ người phụ trách và khi nào cần xong.',
      },
    ],
    tips: [
      'Giữ mỗi note đúng một ý để khi gom nhóm và bỏ phiếu không bị rối.',
      'Đừng bỏ qua góc Liked và Learned — nhóm cần biết điều gì nên giữ tiếp.',
    ],
  },
  {
    slug: 'mad-sad-glad',
    name: 'Mad / Sad / Glad',
    tagline: 'Gọi tên cảm xúc của chặng vừa qua trước khi bàn đến giải pháp.',
    boardName: 'Retro Sprint — Mad / Sad / Glad',
    when: 'Khi sprint vừa có biến cố — trễ hạn, đổi yêu cầu, căng thẳng trong nhóm — và nhóm cần nói ra cảm xúc trước khi bàn giải pháp.',
    outcome:
      'Nhóm tháo được nút cảm xúc, hiểu điều gì đang làm mọi người nặng lòng và chọn việc sửa gốc vấn đề.',
    duration: '40–50 phút',
    teamSize: '4–8 người',
    purposes: ['retro-sprint', 'do-an'],
    frames: [
      {
        name: 'Mad',
        color: 'red',
        hint: 'Điều làm nhóm bực bội hoặc mất kiên nhẫn.',
        w: 240,
        h: 640,
        x: 0,
        y: 0,
      },
      {
        name: 'Sad',
        color: 'blue',
        hint: 'Điều làm nhóm tiếc nuối hoặc buồn.',
        w: 240,
        h: 640,
        x: 280,
        y: 0,
      },
      {
        name: 'Glad',
        color: 'green',
        hint: 'Điều làm nhóm vui và tự hào.',
        w: 240,
        h: 640,
        x: 560,
        y: 0,
      },
    ],
    steps: [
      {
        time: '5 phút',
        title: 'Mở bảng và thống nhất luật',
        body: 'Không phán xét người viết, chỉ nói về tình huống. Cả nhóm đồng ý lắng nghe trước khi tìm cách sửa.',
      },
      {
        time: '8 phút',
        title: 'Viết note cảm xúc',
        body: 'Mỗi người viết điều làm mình Mad, Sad và Glad trong sprint vừa rồi. Ghi tình huống cụ thể, tránh gán nhãn cá nhân.',
      },
      {
        time: '8 phút',
        title: 'Đọc lên và lắng nghe',
        body: 'Lần lượt đọc từng khung; người khác chỉ hỏi lại cho rõ, chưa tranh luận hay phản bác.',
      },
      {
        time: '5 phút',
        title: 'Gom theo nguyên nhân',
        body: 'Xếp note theo nhóm nguyên nhân: quy trình, giao tiếp, công cụ hay yếu tố ngoài phạm vi nhóm.',
      },
      {
        time: '7 phút',
        title: 'Bỏ phiếu điều muốn thay đổi',
        body: 'Mỗi người có 3 phiếu, ưu tiên điều nhóm có thể làm trong sprint sau.',
      },
      {
        time: '10 phút',
        title: 'Chốt hành động',
        body: 'Promote 2–3 note thành task Kanban, mỗi task một việc cụ thể và một người phụ trách.',
      },
    ],
    tips: [
      'Nếu có người đang rất bực, để họ nói xong trước khi chuyển sang bàn giải pháp.',
      'Kết thúc bằng một ý Glad để cả nhóm rời phòng nhẹ nhàng hơn.',
    ],
  },
  {
    slug: 'sailboat',
    name: 'Sailboat',
    tagline:
      'Một bức tranh dài hạn: gió đẩy thuyền, mỏ neo giữ lại, đá ngầm chặn lối và hòn đảo nhóm hướng tới.',
    boardName: 'Retro Sprint — Sailboat',
    when: 'Khi nhóm muốn nhìn xa hơn một sprint: mục tiêu dài hạn, điều đang giữ nhóm lại và rủi ro cần né.',
    outcome:
      'Cả nhóm cùng nhìn về một hòn đảo, biết điều gì đang đẩy thuyền đi và rủi ro nào cần xử lý trước.',
    duration: '60 phút',
    teamSize: '5–12 người',
    purposes: ['retro-sprint', 'do-an'],
    frames: [
      {
        name: 'Wind',
        color: 'green',
        hint: 'Điều đang đẩy nhóm tiến gần hòn đảo.',
        w: 390,
        h: 360,
        x: 0,
        y: 0,
      },
      {
        name: 'Anchor',
        color: 'orange',
        hint: 'Điều đang giữ chân nhóm lại.',
        w: 390,
        h: 360,
        x: 430,
        y: 0,
      },
      {
        name: 'Rocks',
        color: 'red',
        hint: 'Rủi ro hoặc chướng ngại có thể gặp trên đường.',
        w: 390,
        h: 360,
        x: 0,
        y: 400,
      },
      {
        name: 'Island',
        color: 'blue',
        hint: 'Mục tiêu nhóm đang hướng tới.',
        w: 390,
        h: 360,
        x: 430,
        y: 400,
      },
    ],
    steps: [
      {
        time: '5 phút',
        title: 'Chốt hòn đảo',
        body: 'Cả nhóm thống nhất mục tiêu cụ thể cho 1–2 tháng tới hoặc đến cuối dự án. Viết mục tiêu thành một câu dễ nhớ.',
      },
      {
        time: '8 phút',
        title: 'Viết Wind và Anchor',
        body: 'Mỗi người viết điều đang đẩy nhóm tới gần mục tiêu (Wind) và điều đang giữ chân nhóm (Anchor).',
      },
      {
        time: '8 phút',
        title: 'Viết Rocks và làm rõ Island',
        body: 'Thêm những rủi ro có thể cản đường (Rocks). Nếu hòn đảo còn mơ hồ, cả nhóm viết lại cho rõ trước khi đi tiếp.',
      },
      {
        time: '7 phút',
        title: 'Đọc theo cụm',
        body: 'Đọc Island trước để cùng nhìn về đích, rồi lần lượt tới Wind, Anchor và Rocks.',
      },
      {
        time: '7 phút',
        title: 'Bỏ phiếu',
        body: 'Mỗi người dùng 3 phiếu cho rủi ro đáng xử lý nhất và việc đẩy thuyền mạnh nhất.',
      },
      {
        time: '15 phút',
        title: 'Chốt kế hoạch',
        body: 'Promote các ý được chọn thành task Kanban với người phụ trách. Ghi rõ rủi ro nào sẽ theo dõi ở buổi sau.',
      },
      {
        time: '10 phút',
        title: 'Ghim mốc kiểm tra',
        body: 'Thống nhất ngày xem lại con thuyền đã đi tới đâu và ai sẽ cập nhật tình hình trước buổi đó.',
      },
    ],
    tips: [
      'Vẽ hoặc mô tả hòn đảo bằng một câu ngắn để cả nhóm nhìn cùng một hướng.',
      'Mỗi rủi ro ở Rocks nên có một việc nhỏ ứng phó, không chỉ để đó cho đẹp bảng.',
    ],
  },
  {
    slug: 'sprint-review',
    name: 'Sprint Review',
    tagline: 'Khoe phần đã làm, ghi phản hồi từ stakeholder và chốt ưu tiên cho sprint sau.',
    boardName: 'Sprint Review — Demo & phản hồi',
    when: 'Khi kết thúc sprint cần một buổi review với stakeholder: trình bày phần đã xong, nghe phản hồi và thống nhất ưu tiên tiếp theo.',
    outcome:
      'Stakeholder thấy kết quả thật, phản hồi được ghi lại và bước tiếp theo đã nằm trên Kanban.',
    duration: '45–60 phút',
    teamSize: '4–12 người',
    purposes: ['retro-sprint', 'workshop'],
    frames: [
      {
        name: 'Đã xong',
        color: 'green',
        hint: 'Việc đã hoàn thành và sẵn sàng demo.',
        w: 390,
        h: 360,
        x: 0,
        y: 0,
      },
      {
        name: 'Phản hồi',
        color: 'yellow',
        hint: 'Ghi nhận từ người dùng và stakeholder.',
        w: 390,
        h: 360,
        x: 430,
        y: 0,
      },
      {
        name: 'Chưa xong',
        color: 'red',
        hint: 'Việc chưa hoàn thành và lý do.',
        w: 390,
        h: 360,
        x: 0,
        y: 400,
      },
      {
        name: 'Bước tiếp theo',
        color: 'blue',
        hint: 'Ưu tiên và việc cần làm ở sprint tới.',
        w: 390,
        h: 360,
        x: 430,
        y: 400,
      },
    ],
    steps: [
      {
        time: '5 phút',
        title: 'Chuẩn bị và mời người xem',
        body: 'Tạo board từ mẫu và mời stakeholder cùng vào xem bảng. Thống nhất buổi review kéo dài bao lâu.',
      },
      {
        time: '10 phút',
        title: 'Demo phần đã xong',
        body: 'Từng thành viên đặt note việc đã xong vào khung Đã xong rồi trình bày ngắn 1–2 phút mỗi việc.',
      },
      {
        time: '5 phút',
        title: 'Nói rõ phần chưa xong',
        body: 'Ghi việc chưa xong vào khung tương ứng kèm lý do thật. Không cần biện hộ, chỉ cần rõ điều gì đang cản.',
      },
      {
        time: '12 phút',
        title: 'Thu phản hồi',
        body: 'Stakeholder viết note vào khung Phản hồi. Người điều phối gom ý trùng và hỏi lại những câu còn mơ hồ.',
      },
      {
        time: '8 phút',
        title: 'Bỏ phiếu ưu tiên',
        body: 'Cả nhóm chấm phiếu cho phản hồi muốn xử lý sớm nhất. Giới hạn số phiếu để tránh dàn trải.',
      },
      {
        time: '10 phút',
        title: 'Chốt bước tiếp theo',
        body: 'Promote các ý được chọn thành task Kanban, giao người và deadline. Việc chưa xong được ghim lại để cân nhắc cho sprint sau.',
      },
    ],
    tips: [
      'Mời stakeholder từ đầu buổi và chỉ rõ họ có thể viết phản hồi trực tiếp lên bảng.',
      'Để một người ghi lại quyết định cuối buổi để cả nhóm rời phòng với cùng danh sách việc.',
    ],
  },
] as const;

export function getTemplate(slug: string): RetroTemplate | undefined {
  return TEMPLATES.find((template) => template.slug === slug);
}

export function templateFrameNames(template: RetroTemplate): string {
  return template.frames.map((frame) => frame.name).join(', ');
}

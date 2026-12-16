import { IconPlus } from '../../components/icons';
import { EmptyBoardsIllustration } from '../../components/illustrations';

const STEPS = [
  {
    title: 'Tạo board',
    body: 'Đặt tên buổi retro ở giấy vàng bên cạnh — NexTask tạo sẵn bảng trắng và 5 cột Kanban.',
  },
  {
    title: 'Thêm note',
    body: 'Viết ý tưởng lên bảng trắng, bỏ phiếu bằng chấm rồi chuyển ý hay thành task.',
  },
  {
    title: 'Mời đồng đội',
    body: 'Gửi link mời trong board để cả nhóm cùng thêm ý và vote realtime.',
  },
];

/** Empty state cho người dùng mới: minh hoạ lớn, 3 bước bắt đầu và CTA tới ô đặt tên board. */
export function NewUserEmpty() {
  return (
    <div className="mt-3 rounded-[12px] border border-dashed border-line-strong bg-surface/70 px-4 py-6 text-center sm:px-8 sm:py-8">
      <div aria-hidden="true" className="mx-auto w-full max-w-[250px]">
        <EmptyBoardsIllustration />
      </div>
      <p className="mt-3 font-display text-[19px] font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-[22px]">
        Chưa có board nào — buổi retro đầu tiên đang chờ bạn.
      </p>
      <p className="mx-auto mt-2 max-w-[54ch] text-[13px] leading-relaxed text-ink-2 sm:text-[13.5px]">
        Chỉ mất một phút để có chỗ cho cả nhóm viết ý tưởng, bỏ phiếu chọn việc rồi theo dõi trên
        Kanban.
      </p>

      <ol className="mx-auto mt-5 grid max-w-[760px] gap-2.5 text-left sm:grid-cols-3">
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className="flex gap-2.5 rounded-[9px] border border-line bg-surface p-3"
          >
            <span
              aria-hidden="true"
              className="grid size-6 shrink-0 place-items-center rounded-full bg-ink text-[11px] font-semibold tabular-nums text-board"
            >
              {index + 1}
            </span>
            <span className="min-w-0">
              <span className="block text-[13px] font-semibold leading-snug text-ink">
                {step.title}
              </span>
              <span className="mt-0.5 block text-[12px] leading-relaxed text-ink-2">
                {step.body}
              </span>
            </span>
          </li>
        ))}
      </ol>

      <div className="mt-5 flex justify-center">
        <a href="#board-name" className="btn btn-primary">
          <IconPlus className="size-4" />
          Đặt tên board đầu tiên
        </a>
      </div>
    </div>
  );
}

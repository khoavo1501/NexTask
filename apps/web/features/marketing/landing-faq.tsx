import { IconPlus } from '../../components/icons';
import styles from './landing-faq.module.css';

const FAQS = [
  {
    question: 'NexTask là gì?',
    answer:
      'NexTask là board cộng tác cho team Agile: bảng trắng để brainstorm, bỏ phiếu bằng chấm để chọn việc và Kanban để theo dõi thực thi — tất cả trên cùng một workspace, cập nhật theo thời gian thực.',
  },
  {
    question: 'Bắt đầu dùng NexTask cần gì?',
    answer:
      'Bạn chỉ cần đăng ký tài khoản, đặt tên board đầu tiên rồi gửi link mời cho đồng đội. Nếu muốn tự chạy bản riêng, toàn bộ hệ thống có thể dựng bằng Docker Compose chỉ với một lệnh.',
  },
  {
    question: 'Bảng trắng và Kanban có tách rời nhau không?',
    answer:
      'Không. Đây là hai cách nhìn của cùng một board. Note nằm trên bảng trắng; khi được promote sẽ trở thành task trong cột Kanban. Bạn vẫn có thể demote task trở lại bảng trắng khi cần.',
  },
  {
    question: 'Lỡ promote nhầm thì sao?',
    answer:
      'Bạn có 10 phút để hoàn tác promote, miễn là task đó chưa bị sửa hoặc di chuyển. Cần đưa task về bảng trắng lúc khác, hãy dùng demote.',
  },
  {
    question: 'Bỏ phiếu được giới hạn thế nào?',
    answer:
      'Mỗi người có số phiếu giới hạn trên mỗi board do chủ board cấu hình. Tab Báo cáo tổng hợp kết quả bỏ phiếu, quota còn lại và cả những ý tưởng hay task đang bị kẹt.',
  },
  {
    question: 'Ai có thể vào board?',
    answer:
      'Chủ board (Owner) cấu hình board, cột và gửi link mời thành viên (Member). Người nhận link cần đăng nhập hoặc tạo tài khoản NexTask để nhận lời mời.',
  },
  {
    question: 'Hai người sửa cùng lúc thì sao?',
    answer:
      'NexTask so phiên bản trước khi ghi. Nếu người khác vừa thay đổi xong, bạn sẽ được báo để xem lại thay vì vô tình ghi đè. Bạn cũng thấy ai đang ở trên board nhờ presence theo thời gian thực.',
  },
  {
    question: 'Nhật ký hoạt động lưu bao lâu?',
    answer:
      'Nhật ký hoạt động của board được lưu tối đa 90 ngày rồi tự động dọn. Đây là lịch sử gần để xem lại thay đổi, không phải bản ghi vĩnh viễn.',
  },
] as const;

export function Faq() {
  return (
    <section
      id="cau-hoi"
      aria-labelledby="faq-title"
      className="scroll-mt-20 border-t border-line bg-board"
    >
      <div className="mx-auto grid max-w-[1160px] gap-8 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-14">
        <div>
          <h2
            id="faq-title"
            className="font-display text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[38px]"
          >
            Câu hỏi thường gặp.
          </h2>
          <p className="mt-4 max-w-[34ch] text-[15px] leading-relaxed text-ink-2">
            Chưa thấy câu bạn cần? Tài liệu kỹ thuật và hướng dẫn triển khai nằm ở chân trang.
          </p>
        </div>

        <div className="border-y border-line">
          {FAQS.map((faq) => (
            <details
              key={faq.question}
              name="faq"
              className={`${styles.item} group border-b border-line last:border-b-0`}
            >
              <summary
                className={`${styles.summary} flex min-h-[60px] list-none cursor-pointer items-center justify-between gap-5 py-4 font-display text-[16.5px] font-semibold leading-snug tracking-[-0.005em] text-ink sm:text-[18px]`}
              >
                <span>{faq.question}</span>
                <span
                  aria-hidden="true"
                  className={`${styles.icon} grid size-7 shrink-0 place-items-center rounded-[7px] border border-line bg-surface-2 text-ink-2`}
                >
                  <IconPlus className="size-4" />
                </span>
              </summary>
              <div className="pb-5 sm:pr-12">
                <p className="max-w-[64ch] text-[14.5px] leading-[1.7] text-ink-2">{faq.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

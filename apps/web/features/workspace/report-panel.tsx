'use client';

import type { BoardDto, StalledIdeasReportDto } from '@nextask/contracts';
import { useCallback, useEffect, useState } from 'react';
import { IconAlert, IconColumns, IconRefresh } from '../../components/icons';
import { ApiClientError, getStalledIdeasReport } from '../../lib/api';
import { formatDay } from '../../lib/display';

interface ReportPanelProps {
  boardId: string;
  columns: BoardDto['columns'];
  refreshKey: number;
}

export function ReportPanel({ boardId, columns, refreshKey }: ReportPanelProps) {
  const [report, setReport] = useState<StalledIdeasReportDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const columnNames = new Map(columns.map((column) => [column.id, column.name]));

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setReport(await getStalledIdeasReport(boardId));
    } catch (caught) {
      setError(
        caught instanceof ApiClientError && caught.message
          ? `${caught.message} Bấm “Thử lại” để tải lại báo cáo.`
          : 'Không tải được báo cáo. Kiểm tra kết nối rồi bấm “Thử lại”.',
      );
    } finally {
      setLoading(false);
    }
  }, [boardId]);

  useEffect(() => {
    void load();
  }, [load, refreshKey]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex shrink-0 items-start justify-between gap-3 border-b border-line px-3 pb-2.5 pt-3">
        <div className="min-w-0">
          <h2 className="font-display text-[16px] font-semibold tracking-[-0.01em] text-ink">
            Báo cáo
          </h2>
          <p className="mt-0.5 text-[11.5px] leading-snug text-ink-3">
            Ý tưởng nhiều phiếu chưa thành task và thẻ bị kẹt.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          title="Tính lại báo cáo"
          className="btn btn-secondary btn-sm shrink-0 px-2"
        >
          <IconRefresh className="size-3.5" />
          Làm mới
        </button>
      </header>

      <div className="scroll-slim min-h-0 flex-1 overflow-y-auto px-3 py-3">
        {loading && !report ? (
          <p className="py-6 text-center text-[13px] text-ink-3">Đang tổng hợp báo cáo…</p>
        ) : null}

        {error ? (
          <div role="alert" className="rounded-[10px] border border-halt/30 bg-halt/10 p-3.5">
            <p className="flex items-start gap-2 text-[13px] font-medium leading-relaxed text-halt">
              <IconAlert className="mt-0.5 size-4 shrink-0" />
              <span>{error}</span>
            </p>
            <button
              type="button"
              onClick={() => void load()}
              className="btn btn-secondary btn-sm mt-2.5"
            >
              Thử lại
            </button>
          </div>
        ) : null}

        {report && !loading && !error ? (
          <div className="flex flex-col gap-5">
            <section aria-labelledby="report-ideas-title">
              <div className="flex items-baseline justify-between gap-2">
                <h3
                  id="report-ideas-title"
                  className="font-display text-[14.5px] font-semibold leading-snug text-ink"
                >
                  Ý tưởng chờ hành động
                </h3>
                <span
                  title="Số ý tưởng trong báo cáo"
                  className="rounded-[4px] border border-line bg-surface-2 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-ink-2"
                >
                  {report.summary.unpromotedIdeas}
                </span>
              </div>
              <p className="mt-1 text-[11.5px] leading-snug text-ink-3">
                Ghi chú có ít nhất {report.params.minVotes} phiếu mà chưa được chuyển thành task.
              </p>

              {report.unpromotedIdeas.length === 0 ? (
                <p className="mt-2.5 rounded-[8px] border border-dashed border-line-strong px-3 py-3.5 text-[12.5px] leading-relaxed text-ink-2">
                  Chưa có ghi chú nào đạt từ {report.params.minVotes} phiếu mà còn nằm trên bảng
                  trắng. Bỏ phiếu thêm cho ý tưởng bạn muốn làm, hoặc hạ ngưỡng trong “Cài đặt” của
                  board.
                </p>
              ) : (
                <ul className="mt-2.5 flex flex-col gap-2">
                  {report.unpromotedIdeas.map((idea) => (
                    <li
                      key={idea.itemId}
                      className="rounded-[8px] border border-line bg-surface p-2.5"
                    >
                      <p className="note-snippet line-clamp-3 px-2.5 py-1.5 font-hand text-[16px] leading-[1.25]">
                        {idea.content || 'Ghi chú chưa có nội dung'}
                      </p>
                      <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-ink-2">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                          <span aria-hidden="true" className="size-2 rounded-full bg-note" />
                          {idea.voteCount} phiếu
                        </span>
                        <span className="text-ink-3" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-ink-3">Tạo {formatDay(idea.createdAt)}</span>
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section aria-labelledby="report-stalled-title">
              <div className="flex items-baseline justify-between gap-2">
                <h3
                  id="report-stalled-title"
                  className="font-display text-[14.5px] font-semibold leading-snug text-ink"
                >
                  Thẻ bị kẹt
                </h3>
                <span
                  title="Số thẻ trong báo cáo"
                  className="rounded-[4px] border border-line bg-surface-2 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-ink-2"
                >
                  {report.summary.stalledTasks}
                </span>
              </div>
              <p className="mt-1 text-[11.5px] leading-snug text-ink-3">
                Thẻ không được cập nhật quá {report.params.stalledDays} ngày.
              </p>

              {report.stalledTasks.length === 0 ? (
                <p className="mt-2.5 rounded-[8px] border border-dashed border-line-strong px-3 py-3.5 text-[12.5px] leading-relaxed text-ink-2">
                  Không có thẻ nào bị kẹt quá {report.params.stalledDays} ngày. Mọi thứ đang chạy
                  đúng nhịp.
                </p>
              ) : (
                <ul className="mt-2.5 flex flex-col gap-2">
                  {report.stalledTasks.map((task) => (
                    <li
                      key={task.taskId}
                      className="relative rounded-[8px] border border-line bg-surface py-2.5 pl-3.5 pr-2.5"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 w-[3px] rounded-l-[8px] bg-high"
                      />
                      <p className="break-words text-[13.5px] font-semibold leading-snug text-ink">
                        {task.title}
                      </p>
                      <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-ink-2">
                        <span className="inline-flex items-center gap-1">
                          <IconColumns className="size-3.5 text-ink-3" />
                          {columnNames.get(task.columnId) ?? task.columnId}
                        </span>
                        <span className="text-ink-3" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-ink-3">Tạo {formatDay(task.createdAt)}</span>
                      </p>
                      {task.sourceItem ? (
                        <p className="note-snippet mt-2 line-clamp-2 px-2.5 py-1.5 font-hand text-[15px] leading-[1.25]">
                          {task.sourceItem.content || 'Ghi chú gốc chưa có nội dung'}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        ) : null}
      </div>
    </div>
  );
}

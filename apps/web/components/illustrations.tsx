interface IllustrationProps {
  className?: string;
}

const DESK_LINE = 'var(--c-line)';
const LINE_STRONG = 'var(--c-line-strong)';
const NOTE_PAPER = 'var(--c-note-paper)';
const NOTE_LINE = 'var(--c-note-line)';
const NOTE_INK = 'var(--c-note-ink)';

/** Danh sách board trống: một tờ note vàng chờ cạnh ô note nét đứt. */
export function EmptyBoardsIllustration({ className = 'h-auto w-full' }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 240 150"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M20 136h200" stroke={DESK_LINE} strokeWidth="2" strokeLinecap="round" />
      <rect
        x="28"
        y="12"
        width="184"
        height="112"
        rx="10"
        fill="var(--c-surface-2)"
        stroke={DESK_LINE}
        strokeWidth="1.5"
      />

      <rect
        x="48"
        y="38"
        width="54"
        height="58"
        rx="4"
        fill="none"
        stroke="var(--c-ink-3)"
        strokeOpacity="0.7"
        strokeWidth="1.8"
        strokeDasharray="5 5"
      />
      <path d="M75 56v20M65 66h20" stroke="var(--c-ink-2)" strokeWidth="2" strokeLinecap="round" />

      <g transform="rotate(-4 153 64)">
        <rect x="131" y="38" width="58" height="64" rx="4" fill="#101c24" fillOpacity="0.12" />
        <rect
          x="128"
          y="34"
          width="58"
          height="64"
          rx="4"
          fill={NOTE_PAPER}
          stroke={NOTE_LINE}
          strokeWidth="1.6"
        />
        <path
          d="M138 50h38M138 60h28M138 70h34M138 80h20"
          stroke={NOTE_INK}
          strokeOpacity="0.55"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </g>
      <rect
        x="150"
        y="26"
        width="26"
        height="9"
        rx="1.5"
        transform="rotate(4 150 26)"
        fill="var(--c-surface)"
        stroke={DESK_LINE}
        strokeWidth="1.2"
      />

      <g transform="rotate(-24 196 118)">
        <rect
          x="168"
          y="112"
          width="44"
          height="9"
          rx="2"
          fill={NOTE_PAPER}
          stroke={NOTE_LINE}
          strokeWidth="1.4"
        />
        <path d="M212 112l10 4.5-10 4.5z" fill="var(--c-ink-3)" />
        <rect
          x="165"
          y="112"
          width="6"
          height="9"
          rx="1.5"
          fill="var(--c-ink-3)"
          fillOpacity="0.45"
        />
      </g>
    </svg>
  );
}

/** Kanban trống: ba cột với ô thẻ nét đứt, một tờ note vàng đang hạ xuống cột đầu. */
export function EmptyKanbanIllustration({ className = 'h-auto w-full' }: IllustrationProps) {
  const columns = [24, 92, 160];

  return (
    <svg
      viewBox="0 0 240 140"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {columns.map((x) => (
        <g key={x}>
          <rect
            x={x}
            y="16"
            width="56"
            height="108"
            rx="8"
            fill="var(--c-surface-2)"
            stroke={DESK_LINE}
            strokeWidth="1.5"
          />
          <rect
            x={x + 9}
            y="25"
            width="22"
            height="5"
            rx="2.5"
            fill={LINE_STRONG}
            fillOpacity="0.65"
          />
          <circle cx={x + 45} cy="27.5" r="2" fill={LINE_STRONG} fillOpacity="0.55" />
          {[38, 64, 90].map((y) => (
            <rect
              key={y}
              x={x + 7}
              y={y}
              width="42"
              height="20"
              rx="4"
              fill="none"
              stroke={LINE_STRONG}
              strokeOpacity="0.65"
              strokeWidth="1.4"
              strokeDasharray="4 4"
            />
          ))}
        </g>
      ))}

      <path
        d="M39 31l-7-5M47 27l-2-8"
        stroke="var(--c-ink-3)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      <g transform="rotate(-6 69 70)">
        <rect x="49" y="42" width="42" height="36" rx="3" fill="#101c24" fillOpacity="0.12" />
        <rect
          x="46"
          y="38"
          width="42"
          height="36"
          rx="3"
          fill={NOTE_PAPER}
          stroke={NOTE_LINE}
          strokeWidth="1.5"
        />
        <path
          d="M55 50h24M55 58h17M55 66h20"
          stroke={NOTE_INK}
          strokeOpacity="0.55"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/** Bảng trắng trống: mặt bảng sáng, ô note nét đứt và bút dạ. */
export function EmptyWhiteboardIllustration({ className = 'h-auto w-full' }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 240 140"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <rect
        x="24"
        y="12"
        width="192"
        height="112"
        rx="10"
        fill="#ffffff"
        stroke="#d6ded8"
        strokeWidth="1.6"
      />
      {[
        [38, 30],
        [52, 30],
        [38, 44],
        [52, 44],
        [188, 30],
        [202, 30],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.6" fill="#c9d3cc" />
      ))}

      <g transform="rotate(-3 120 66)">
        <rect
          x="86"
          y="26"
          width="68"
          height="76"
          rx="4"
          fill="#fbf3d2"
          stroke="#c7a02c"
          strokeWidth="1.8"
          strokeDasharray="6 5"
        />
        <path d="M120 54v24M108 66h24" stroke="#c7a02c" strokeWidth="2.4" strokeLinecap="round" />
      </g>

      <circle cx="40" cy="106" r="4" fill="#f5ce4b" />
      <circle cx="53" cy="106" r="4" fill="#9fd0f5" />
      <circle cx="66" cy="106" r="4" fill="#a9dcb4" />
      <circle cx="79" cy="106" r="4" fill="#f3a6a1" />

      <g transform="rotate(24 186 96)">
        <rect
          x="166"
          y="91"
          width="40"
          height="10"
          rx="3"
          fill="#f7da72"
          stroke="#c7a02c"
          strokeWidth="1.5"
        />
        <rect x="158" y="91" width="8" height="10" rx="2" fill="#35290a" />
        <rect
          x="204"
          y="91"
          width="8"
          height="10"
          rx="2"
          fill="#9fd0f5"
          stroke="#c7a02c"
          strokeWidth="1.2"
        />
      </g>
    </svg>
  );
}

/** Chưa có hoạt động: dòng thời gian với các mốc nét đứt và chiếc đồng hồ. */
export function EmptyActivityIllustration({ className = 'h-auto w-full' }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 240 140"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <rect
        x="34"
        y="14"
        width="172"
        height="112"
        rx="10"
        fill="var(--c-surface-2)"
        stroke={DESK_LINE}
        strokeWidth="1.5"
      />
      <path
        d="M62 36v74"
        stroke={LINE_STRONG}
        strokeWidth="1.6"
        strokeDasharray="4 5"
        strokeLinecap="round"
      />

      <circle cx="62" cy="46" r="7" fill={NOTE_PAPER} stroke={NOTE_LINE} strokeWidth="1.5" />
      <rect x="82" y="35" width="72" height="7" rx="3.5" fill={LINE_STRONG} fillOpacity="0.55" />
      <rect x="82" y="48" width="44" height="5" rx="2.5" fill={DESK_LINE} />

      <circle
        cx="62"
        cy="78"
        r="6"
        fill="var(--c-surface)"
        stroke={LINE_STRONG}
        strokeWidth="1.6"
        strokeDasharray="3 3"
      />
      <rect
        x="82"
        y="68"
        width="58"
        height="7"
        rx="3.5"
        fill="none"
        stroke={LINE_STRONG}
        strokeWidth="1.4"
        strokeDasharray="4 4"
      />
      <rect
        x="82"
        y="81"
        width="36"
        height="5"
        rx="2.5"
        fill="none"
        stroke={DESK_LINE}
        strokeWidth="1.4"
        strokeDasharray="4 4"
      />

      <circle
        cx="62"
        cy="106"
        r="6"
        fill="var(--c-surface)"
        stroke={LINE_STRONG}
        strokeWidth="1.6"
        strokeDasharray="3 3"
      />
      <rect
        x="82"
        y="97"
        width="64"
        height="7"
        rx="3.5"
        fill="none"
        stroke={LINE_STRONG}
        strokeWidth="1.4"
        strokeDasharray="4 4"
      />
      <rect
        x="82"
        y="110"
        width="28"
        height="5"
        rx="2.5"
        fill="none"
        stroke={DESK_LINE}
        strokeWidth="1.4"
        strokeDasharray="4 4"
      />

      <circle
        cx="176"
        cy="42"
        r="13"
        fill="var(--c-surface)"
        stroke={LINE_STRONG}
        strokeWidth="1.8"
      />
      <path
        d="M176 35v7l5 3"
        stroke={LINE_STRONG}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface TornNoteIllustrationProps extends IllustrationProps {
  /** `torn`: nửa tờ note còn dán trên bảng, nửa kia rơi xuống. `dropped`: cả tờ note rơi khỏi bảng. */
  variant?: 'torn' | 'dropped';
  /** Chữ viết tay trên mảnh note đang rơi, ví dụ "404", "500", "403". */
  label?: string;
}

/** Giấy note bị xé hoặc rơi khỏi bảng — dùng cho 404, 500, board không tồn tại / không có quyền. */
export function TornNoteIllustration({
  className = 'h-auto w-full',
  variant = 'torn',
  label = '?',
}: TornNoteIllustrationProps) {
  return (
    <svg
      viewBox="0 0 240 160"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {/* Mặt bảng phía trên với vạch cột */}
      <rect
        x="24"
        y="8"
        width="192"
        height="58"
        rx="8"
        fill="var(--c-surface-2)"
        stroke={DESK_LINE}
        strokeWidth="1.5"
      />
      <path d="M88 8v58M152 8v58" stroke={DESK_LINE} strokeWidth="1.4" strokeOpacity="0.8" />

      {variant === 'torn' ? (
        <>
          <path
            d="M92 32H148V54L140 60L133 52L125 60L118 53L110 61L103 54L96 60L92 56Z"
            fill={NOTE_PAPER}
            stroke={NOTE_LINE}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M102 43H134M102 49H120"
            stroke={NOTE_INK}
            strokeOpacity="0.5"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <rect
            x="84"
            y="27"
            width="24"
            height="8"
            rx="1.5"
            transform="rotate(-8 84 27)"
            fill="var(--c-surface)"
            stroke={DESK_LINE}
            strokeWidth="1.2"
          />

          <path
            d="M86 94l-8 3M88 108l-7 5"
            stroke={LINE_STRONG}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <rect
            x="72"
            y="118"
            width="7"
            height="5"
            rx="1"
            transform="rotate(-25 72 118)"
            fill={NOTE_PAPER}
            stroke={NOTE_LINE}
            strokeWidth="1.2"
          />
          <rect
            x="172"
            y="78"
            width="6"
            height="5"
            rx="1"
            transform="rotate(20 172 78)"
            fill={NOTE_PAPER}
            stroke={NOTE_LINE}
            strokeWidth="1.2"
          />

          <g transform="rotate(8 130 109)">
            <path
              d="M103 96L108 85L116 93L124 85L132 94L140 86L148 94L156 88L158 124Q158 128 154 128H104Q100 128 100 124Z"
              fill="#101c24"
              fillOpacity="0.12"
            />
            <path
              d="M100 92L108 85L116 93L124 85L132 94L140 86L148 94L156 88L158 124Q158 128 154 128H104Q100 128 100 124Z"
              fill={NOTE_PAPER}
              stroke={NOTE_LINE}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M111 101H147M111 108H131"
              stroke={NOTE_INK}
              strokeOpacity="0.45"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <text
              x="129"
              y="123"
              textAnchor="middle"
              fontSize="19"
              fill={NOTE_INK}
              style={{ fontFamily: 'var(--font-patrick-hand), "Segoe Print", cursive' }}
            >
              {label}
            </text>
          </g>
        </>
      ) : (
        <>
          <path
            d="M118 62l20 3-2 10-20-3z"
            fill="var(--c-surface)"
            stroke={DESK_LINE}
            strokeWidth="1.2"
          />
          <path
            d="M98 72l-7 3M150 72l7 3"
            stroke={LINE_STRONG}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M176 86l6 4M180 97l7 2"
            stroke={LINE_STRONG}
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          <g transform="rotate(-9 128 108)">
            <path
              d="M101 90L104 80L112 85L120 79L128 85L136 79L144 85L152 80L154 88V130Q154 134 150 134H102Q98 134 98 130Z"
              fill="#101c24"
              fillOpacity="0.12"
            />
            <path
              d="M98 86L104 80L112 85L120 79L128 85L136 79L144 85L152 80L158 86V130Q158 134 154 134H102Q98 134 98 130Z"
              fill={NOTE_PAPER}
              stroke={NOTE_LINE}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M148 90l-5 10"
              stroke={NOTE_LINE}
              strokeOpacity="0.55"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <text
              x="128"
              y="119"
              textAnchor="middle"
              fontSize="23"
              fill={NOTE_INK}
              style={{ fontFamily: 'var(--font-patrick-hand), "Segoe Print", cursive' }}
            >
              {label}
            </text>
          </g>
        </>
      )}
    </svg>
  );
}

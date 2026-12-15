'use client';

import type { BoardDto, ItemDto, PresenceParticipant, TaskDto } from '@nextask/contracts';
import dynamic from 'next/dynamic';
import type { PromoteOrigin } from '../workspace/promote-flight';

export interface WhiteboardProps {
  board: BoardDto;
  initialItems: ItemDto[];
  items: ItemDto[];
  tasks: TaskDto[];
  presence?: PresenceParticipant[];
  onCursorMove?: (point: { x: number; y: number }) => void;
  onItemsChange: (items: ItemDto[]) => void;
  onPromoteRequest: (item: ItemDto, origin?: PromoteOrigin) => void;
  onPromoteBatchRequest: (items: ItemDto[]) => void;
  currentUserId: string;
  voteUsage: { used: number; limit: number };
  onVote: (item: ItemDto) => Promise<void>;
  onUnvote: (item: ItemDto) => Promise<void>;
}

const WhiteboardCanvas = dynamic<WhiteboardProps>(
  () => import('./whiteboard-canvas').then((module) => module.WhiteboardCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="grid h-full place-items-center bg-[#f5f7f3] text-[13px] text-[#5f6e77]">
        Đang chuẩn bị bảng trắng…
      </div>
    ),
  },
);

export function Whiteboard(props: WhiteboardProps) {
  return <WhiteboardCanvas {...props} />;
}

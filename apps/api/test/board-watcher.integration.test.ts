import { Types } from 'mongoose';
import pino from 'pino';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { RealtimeEvent } from '@nextask/contracts';
import { BoardModel } from '../src/modules/boards/board.model.js';
import { TaskModel } from '../src/modules/tasks/task.model.js';
import { createBoardWatcher } from '../src/realtime/board-watcher.js';
import { connectTestDb } from './helpers/test-db.js';

const logger = pino({ level: 'silent' });
let connection: Awaited<ReturnType<typeof connectTestDb>>;

beforeAll(async () => {
  connection = await connectTestDb();
});

afterAll(async () => {
  await connection.close();
});

function waitForEvent(
  events: RealtimeEvent[],
  predicate: (event: RealtimeEvent) => boolean,
  timeoutMs = 5_000,
) {
  return new Promise<RealtimeEvent>((resolve, reject) => {
    const started = Date.now();
    const timer = setInterval(() => {
      const found = events.find(predicate);
      if (found) {
        clearInterval(timer);
        resolve(found);
      } else if (Date.now() - started > timeoutMs) {
        clearInterval(timer);
        reject(new Error('Timeout waiting for realtime event'));
      }
    }, 50);
  });
}

async function waitForEventWithRetry(
  events: RealtimeEvent[],
  predicate: (event: RealtimeEvent) => boolean,
  retryWrite: () => Promise<unknown>,
): Promise<RealtimeEvent> {
  const started = Date.now();
  while (Date.now() - started < 5_000) {
    try {
      return await waitForEvent(events, predicate, 1_000);
    } catch {
      // Change stream cursor can still be opening right after acquire(); write again to trigger it.
      await retryWrite();
    }
  }
  throw new Error('Timeout waiting for realtime event');
}

let taskOrderSeq = 0;

function nextTaskOrder(): string {
  taskOrderSeq += 1;
  return `a${String(taskOrderSeq).padStart(4, '0')}`;
}

async function createTask(boardId: Types.ObjectId) {
  return TaskModel.create({
    boardId,
    columnId: 'todo',
    order: nextTaskOrder(),
    title: `Task ${new Date().toISOString()}`,
    description: 'test',
    assigneeId: null,
    labels: [],
    priority: 'medium',
    dueDate: null,
    lifecycle: 'active',
    sourceItemId: null,
    origin: null,
    version: 1,
    createdBy: new Types.ObjectId(),
  });
}

describe('board watcher', () => {
  it('phát task event và resume sau khi watcher restart', async () => {
    const board = await BoardModel.create({
      name: 'Watcher',
      ownerId: new Types.ObjectId(),
      members: [{ userId: new Types.ObjectId(), role: 'owner', joinedAt: new Date() }],
      columns: [{ id: 'todo', name: 'To Do', order: 0, isDone: false }],
      settings: { votingLimit: 3, minVotes: 3, stalledAfterDays: 7 },
      version: 1,
    });
    const boardId = board._id.toHexString();
    const events: RealtimeEvent[] = [];
    const resyncs: string[] = [];
    const first = createBoardWatcher({
      connection,
      boardId,
      logger,
      onEvent: (event) => events.push(event),
      onResync: (reason) => resyncs.push(reason),
    });

    await first.acquire();
    const task = await createTask(board._id);
    await waitForEventWithRetry(
      events,
      (event) => event.type === 'task:created',
      () => createTask(board._id),
    );
    await first.close();
    await new Promise((resolve) => setTimeout(resolve, 150));

    const second = createBoardWatcher({
      connection,
      boardId,
      logger,
      onEvent: (event) => events.push(event),
      onResync: (reason) => resyncs.push(reason),
    });
    await second.acquire();
    let moveTarget = 'todo';
    const moveTask = () => {
      // Đổi cột luân phiên để mỗi lần retry vẫn tạo ra một event task:moved,
      // kể cả khi lần ghi trước đã kịp đổi cột nhưng change stream chưa mở xong.
      moveTarget = moveTarget === 'done' ? 'todo' : 'done';
      return TaskModel.updateOne(
        { _id: task._id },
        { $set: { columnId: moveTarget }, $inc: { version: 1 } },
      );
    };
    await moveTask();
    await waitForEventWithRetry(events, (event) => event.type === 'task:moved', moveTask);
    expect(resyncs).toEqual([]);
    await second.close();
  });
});

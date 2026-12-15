import { Types } from 'mongoose';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ItemModel } from '../src/modules/items/item.model.js';
import { TaskModel } from '../src/modules/tasks/task.model.js';
import { UserModel } from '../src/modules/users/user.model.js';
import {
  runMigrations,
  MIGRATION_001_NAME,
  MIGRATION_002_NAME,
  MIGRATION_003_NAME,
  MIGRATION_004_NAME,
  MIGRATION_005_NAME,
  MIGRATION_006_NAME,
  MIGRATION_007_NAME,
  MIGRATION_008_NAME,
  MIGRATION_009_NAME,
} from '../src/db/migration-runner.js';
import { COLLECTION_VALIDATORS } from '../src/db/collection-validators.js';
import { assertSchemaVersion } from '../src/db/schema-version.js';
import { connectMongo } from '../src/db/mongoose.js';
import { testLogger } from './helpers/test-db.js';

const legacyOwnerId = '000000000000000000000001';
const legacyBoardId = new Types.ObjectId();
const migrationTestUri =
  process.env.MONGODB_MIGRATION_TEST_URI ??
  'mongodb://localhost:27017/nextask_phase2_migration_test?directConnection=true';
const migrationEnv = {
  SEED_OWNER_EMAIL: 'owner@nextask.local',
  SEED_OWNER_PASSWORD: 'nextask-local-owner-2026',
  SEED_OWNER_NAME: 'Demo Owner',
};
let connection: Awaited<ReturnType<typeof connectMongo>>;

beforeAll(async () => {
  connection = await connectMongo({ uri: migrationTestUri, logger: testLogger });
  if (!connection.db) throw new Error('DB chưa kết nối');
  await connection.dropDatabase();

  await connection.db.collection('boards').insertOne({
    _id: legacyBoardId,
    name: 'Legacy',
    ownerId: new Types.ObjectId(legacyOwnerId),
    columns: [],
    settings: { votingLimit: 3, minVotes: 3, stalledAfterDays: 7 },
    version: 1,
    createdAt: new Date('2026-10-01T00:00:00.000Z'),
    updatedAt: new Date('2026-10-01T00:00:00.000Z'),
  });
  await ItemModel.create({
    boardId: legacyBoardId,
    shapeId: 'shape:legacy',
    type: 'note',
    content: 'Legacy note',
    style: {},
    props: {},
    position: { x: 1, y: 2 },
    size: { w: 100, h: 100 },
    rotation: 0,
    tldrawIndex: 'a0',
    parentFrameId: null,
    authorId: new Types.ObjectId(legacyOwnerId),
    votes: [],
    promotedTaskId: null,
    version: 9,
  });
  await TaskModel.create({
    boardId: legacyBoardId,
    columnId: 'todo',
    order: 'a0',
    title: 'Legacy task',
    description: 'Legacy task description',
    assigneeId: null,
    labels: [],
    priority: 'medium',
    dueDate: null,
    lifecycle: 'active',
    sourceItemId: null,
    origin: null,
    version: 4,
    createdBy: new Types.ObjectId(legacyOwnerId),
  });
  await TaskModel.create([
    {
      boardId: legacyBoardId,
      columnId: 'backlog',
      order: 'a0',
      title: 'Duplicate order 1',
      description: 'duplicate',
      assigneeId: null,
      labels: [],
      priority: 'medium',
      dueDate: null,
      lifecycle: 'active',
      sourceItemId: null,
      origin: null,
      version: 1,
      createdBy: new Types.ObjectId(legacyOwnerId),
    },
    {
      boardId: legacyBoardId,
      columnId: 'backlog',
      order: 'a0',
      title: 'Duplicate order 2',
      description: 'duplicate',
      assigneeId: null,
      labels: [],
      priority: 'medium',
      dueDate: null,
      lifecycle: 'active',
      sourceItemId: null,
      origin: null,
      version: 1,
      createdBy: new Types.ObjectId(legacyOwnerId),
    },
  ]);

  await runMigrations({ connection, env: migrationEnv });
});

afterAll(async () => {
  await connection.close();
});

describe('migration 2A', () => {
  it('backfill owner member và tạo seed owner', async () => {
    const owner = await UserModel.findById(legacyOwnerId).exec();
    expect(owner?.emailNormalized).toBe('owner@nextask.local');
    expect(owner?.passwordHash).not.toContain('nextask-local-owner-2026');

    if (!connection.db) throw new Error('DB chưa kết nối');
    const board = await connection.db.collection('boards').findOne({ _id: legacyBoardId });
    expect(board?.members).toEqual([
      expect.objectContaining({
        userId: new Types.ObjectId(legacyOwnerId),
        role: 'owner',
      }),
    ]);
  });

  it('idempotent và giữ item/task/version', async () => {
    const migrations = await runMigrations({ connection, env: migrationEnv });
    expect(migrations).not.toContain(MIGRATION_001_NAME);
    expect(migrations).not.toContain(MIGRATION_002_NAME);
    expect(migrations).not.toContain(MIGRATION_003_NAME);
    expect(migrations).not.toContain(MIGRATION_004_NAME);
    expect(migrations).not.toContain(MIGRATION_005_NAME);
    expect(migrations).not.toContain(MIGRATION_006_NAME);
    expect(migrations).not.toContain(MIGRATION_007_NAME);
    expect(migrations).not.toContain(MIGRATION_008_NAME);
    expect(migrations).not.toContain(MIGRATION_009_NAME);
    expect((await ItemModel.findOne({ shapeId: 'shape:legacy' }))?.version).toBe(9);
    expect((await TaskModel.findOne({ title: 'Legacy task' }))?.version).toBe(4);
    await expect(assertSchemaVersion(connection, MIGRATION_009_NAME)).resolves.toBeUndefined();
  });

  it('áp validator 002 cho cả 5 collection', async () => {
    if (!connection.db) throw new Error('DB chưa kết nối');

    for (const name of Object.keys(COLLECTION_VALIDATORS)) {
      const [info] = await connection.db.listCollections({ name }).toArray();
      const options = (info as { options?: Record<string, unknown> } | undefined)?.options;
      expect(options?.validator, name).toBeDefined();
      expect(options?.validationLevel, name).toBe('strict');
      expect(options?.validationAction, name).toBe('error');
    }
  });

  it('index cần thiết tồn tại', async () => {
    const indexes = await UserModel.collection.indexes();
    expect(indexes.some((index) => index.name === 'users_email_normalized_unique')).toBe(true);
  });

  it('003 backfill order trùng và tạo unique index', async () => {
    if (!connection.db) throw new Error('DB chưa kết nối');

    const tasks = await connection.db
      .collection('tasks')
      .find({ lifecycle: 'active' })
      .sort({ boardId: 1, columnId: 1, order: 1, _id: 1 })
      .toArray();
    const keys = tasks.map(
      (task) => `${String(task.boardId)}:${String(task.columnId)}:${task.order}`,
    );
    expect(new Set(keys).size).toBe(keys.length);

    const duplicates = await TaskModel.find({ title: /^Duplicate order/ })
      .sort({ _id: 1 })
      .exec();
    expect(duplicates.map((task) => task.version).sort()).toEqual([1, 2]);

    const indexes = await TaskModel.collection.indexes();
    const orderIndex = indexes.find((index) => index.name === 'tasks_kanban_order');
    expect(orderIndex).toMatchObject({
      unique: true,
      partialFilterExpression: { lifecycle: 'active' },
    });
    for (const name of ['tasks_board_assignee', 'tasks_board_priority', 'tasks_board_labels']) {
      expect(
        indexes.some((index) => index.name === name),
        name,
      ).toBe(true);
    }
  });

  it('004 tạo checkpoint collection/index và bật pre/post images', async () => {
    if (!connection.db) throw new Error('DB chưa kết nối');

    const [checkpointInfo] = await connection.db
      .listCollections({ name: 'change_stream_checkpoints' })
      .toArray();
    const checkpointOptions = (checkpointInfo as { options?: Record<string, unknown> } | undefined)
      ?.options;
    expect(checkpointInfo).toBeDefined();
    expect(checkpointOptions?.validationLevel).toBe('strict');

    const indexes = await connection.db.collection('change_stream_checkpoints').indexes();
    const unique = indexes.find(
      (index) => index.name === 'change_stream_checkpoints_board_collection',
    );
    expect(unique).toMatchObject({ unique: true });

    for (const name of ['items', 'tasks']) {
      const [info] = await connection.db.listCollections({ name }).toArray();
      const options = (info as { options?: Record<string, unknown> } | undefined)?.options;
      expect(options?.changeStreamPreAndPostImages).toEqual({ enabled: true });
    }
  });

  it('005 tạo activities validator/index/TTL và task demote fields', async () => {
    if (!connection.db) throw new Error('DB chưa kết nối');

    const [activityInfo] = await connection.db.listCollections({ name: 'activities' }).toArray();
    const activityOptions = (activityInfo as { options?: Record<string, unknown> } | undefined)
      ?.options;
    expect(activityInfo).toBeDefined();
    expect(activityOptions?.validationLevel).toBe('strict');
    expect(activityOptions?.validationAction).toBe('error');

    const indexes = await connection.db.collection('activities').indexes();
    expect(indexes.find((index) => index.name === 'activities_board_created')).toBeDefined();
    expect(indexes.find((index) => index.name === 'activities_created_ttl')).toMatchObject({
      expireAfterSeconds: 7_776_000,
    });

    const rawTask = {
      _id: new Types.ObjectId(),
      boardId: new Types.ObjectId(),
      columnId: 'raw-validation',
      order: 'a0',
      title: 'Raw task without demote fields',
      description: '',
      assigneeId: null,
      labels: [],
      priority: 'medium',
      dueDate: null,
      lifecycle: 'active',
      sourceItemId: null,
      origin: null,
      version: 1,
      createdBy: new Types.ObjectId(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    await expect(connection.db.collection('tasks').insertOne(rawTask)).resolves.toBeDefined();
    await expect(
      connection.db.collection('tasks').updateOne(
        { _id: rawTask._id },
        {
          $set: {
            lifecycle: 'demoted',
            demotedAt: new Date(),
            demotedBy: new Types.ObjectId(),
          },
        },
      ),
    ).resolves.toMatchObject({ modifiedCount: 1 });

    await expect(
      connection.db.collection('activities').insertOne({
        boardId: new Types.ObjectId(),
        actorId: new Types.ObjectId(),
        action: 'task.moved',
        refs: { itemId: null, taskId: null, columnId: null },
        snapshot: {},
        undoableUntil: null,
        createdAt: new Date(),
      }),
    ).rejects.toMatchObject({ code: 121 });
  });

  it('006 tạo voter_budgets, backfill và report indexes', async () => {
    if (!connection.db) throw new Error('DB chưa kết nối');

    const [budgetInfo] = await connection.db.listCollections({ name: 'voter_budgets' }).toArray();
    const options = (budgetInfo as { options?: Record<string, unknown> } | undefined)?.options;
    expect(budgetInfo).toBeDefined();
    expect(options?.validationLevel).toBe('strict');
    expect(options?.validationAction).toBe('error');

    const indexes = await connection.db.collection('voter_budgets').indexes();
    expect(indexes.find((index) => index.name === 'voter_budgets_board_user_unique')).toMatchObject(
      { unique: true },
    );

    const budget = await connection.db
      .collection('voter_budgets')
      .findOne({ boardId: legacyBoardId, userId: new Types.ObjectId(legacyOwnerId) });
    expect(budget).toMatchObject({ used: 0, limit: 3 });

    const itemIndexes = await ItemModel.collection.indexes();
    expect(itemIndexes.some((index) => index.name === 'items_board_type_promoted')).toBe(true);
    const taskIndexes = await TaskModel.collection.indexes();
    expect(taskIndexes.some((index) => index.name === 'tasks_board_lifecycle_created')).toBe(true);

    await expect(
      connection.db.collection('voter_budgets').insertOne({
        boardId: new Types.ObjectId(),
        userId: new Types.ObjectId(),
        used: -1,
        limit: 3,
        version: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    ).rejects.toMatchObject({ code: 121 });
  });

  it('007 mở validator items cho frame', async () => {
    if (!connection.db) throw new Error('DB chưa kết nối');

    const frame = {
      boardId: legacyBoardId,
      shapeId: 'shape:frame-legacy',
      type: 'frame',
      content: '',
      style: { color: 'yellow' },
      props: { w: 220, h: 700, name: 'Start', color: 'yellow' },
      position: { x: 0, y: 0 },
      size: { w: 220, h: 700 },
      rotation: 0,
      tldrawIndex: 'a1',
      parentFrameId: null,
      authorId: new Types.ObjectId(legacyOwnerId),
      votes: [],
      promotedTaskId: null,
      version: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await expect(connection.db.collection('items').insertOne(frame)).resolves.toBeDefined();
    await expect(
      connection.db.collection('items').insertOne({
        ...frame,
        _id: new Types.ObjectId(),
        shapeId: 'shape:bad-type',
        type: 'shape',
      }),
    ).rejects.toMatchObject({ code: 121 });
  });

  it('008 tạo text index task và default language none', async () => {
    if (!connection.db) throw new Error('DB chưa kết nối');

    const indexes = await connection.db.collection('tasks').indexes();
    const text = indexes.find((index) => index.name === 'tasks_board_text');
    expect(text).toMatchObject({
      key: { boardId: 1, lifecycle: 1, _fts: 'text', _ftsx: 1 },
      weights: { title: 1, description: 1 },
      default_language: 'none',
    });
  });
});

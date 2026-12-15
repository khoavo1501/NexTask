import { Types } from 'mongoose';
import { hashPassword } from '../../modules/auth/password.js';
import { normalizeEmail } from '../../modules/auth/auth.service.js';
import { UserModel } from '../../modules/users/user.model.js';
import type { Migration, MigrationOptions } from '../migration-runner.js';

const LEGACY_OWNER_ID = '000000000000000000000001';

export const phase9SeedLocalOwnerMigration: Migration = {
  name: '009-seed-local-owner',
  async up(options: MigrationOptions) {
    const email = options.env.SEED_OWNER_EMAIL;
    const password = options.env.SEED_OWNER_PASSWORD;
    if (!email || !password) return;

    const emailNormalized = normalizeEmail(email);
    const existingUser = await UserModel.findOne({ emailNormalized }).exec();
    if (existingUser) return;

    const legacyOwnerId = new Types.ObjectId(LEGACY_OWNER_ID);
    const legacyOwnerExists = await UserModel.findById(legacyOwnerId).exec();
    await UserModel.create({
      ...(legacyOwnerExists ? {} : { _id: legacyOwnerId }),
      email: email.trim(),
      emailNormalized,
      name: options.env.SEED_OWNER_NAME ?? 'Demo Owner',
      passwordHash: await hashPassword(password),
    });
  },
};

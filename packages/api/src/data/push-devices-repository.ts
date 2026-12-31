import type { NewPushDevice } from '@starter/core';
import { and, asc, eq } from 'drizzle-orm';
import { pushDevices } from '#src/database/reminders-schema.ts';
import { Repository, type Database } from './repository.ts';

export type StoredDevice = typeof pushDevices.$inferSelect;

export class PushDevicesRepository extends Repository<typeof pushDevices> {
  public constructor(database: Database) {
    super(database, pushDevices);
  }

  public async listDevices(ownerId: string) {
    return this.database
      .select()
      .from(this.table)
      .where(eq(this.table.ownerId, ownerId))
      .orderBy(asc(this.table.createdAt), asc(this.table.id));
  }

  public async listOwners() {
    const rows = await this.database.select({ ownerId: this.table.ownerId }).from(this.table);
    return [...new Set(rows.map(({ ownerId }) => ownerId))];
  }

  public async saveDevice(ownerId: string, { id, name, endpoint, keys }: NewPushDevice) {
    const current = { ownerId, name, ...keys };
    await this.database
      .insert(this.table)
      .values({ id, endpoint, ...current })
      .onConflictDoUpdate({ target: this.table.endpoint, set: current });
  }

  public async deleteDevice(ownerId: string, id: string) {
    await this.database
      .delete(this.table)
      .where(and(eq(this.table.id, id), eq(this.table.ownerId, ownerId)));
  }
}

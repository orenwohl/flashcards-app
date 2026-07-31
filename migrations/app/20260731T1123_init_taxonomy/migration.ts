#!/usr/bin/env -S node
import type { Contract as End } from './end-contract';
import endContract from './end-contract.json' with { type: 'json' };
import type { Contract as Start } from './start-contract';
import startContract from './start-contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, primaryKey } from '@prisma-next/postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'card',
        columns: [
          col('english', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('hebrew', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('packId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'level',
        columns: [
          col('color', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('sortOrder', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('tierId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'pack',
        columns: [
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('levelId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('sortOrder', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'tier',
        columns: [
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('sortOrder', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'level',
        constraint: 'level_tierId_name_key',
        columns: ['tierId', 'name'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'level',
        constraint: 'level_tierId_sortOrder_key',
        columns: ['tierId', 'sortOrder'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'pack',
        constraint: 'pack_levelId_sortOrder_key',
        columns: ['levelId', 'sortOrder'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'tier',
        constraint: 'tier_name_key',
        columns: ['name'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'tier',
        constraint: 'tier_sortOrder_key',
        columns: ['sortOrder'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'card',
        index: 'card_packId_idx',
        columns: ['packId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'level',
        index: 'level_tierId_idx',
        columns: ['tierId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'pack',
        index: 'pack_levelId_idx',
        columns: ['levelId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'card',
        foreignKey: {
          name: 'card_packId_fkey',
          columns: ['packId'],
          references: { schema: 'public', table: 'pack', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'level',
        foreignKey: {
          name: 'level_tierId_fkey',
          columns: ['tierId'],
          references: { schema: 'public', table: 'tier', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'pack',
        foreignKey: {
          name: 'pack_levelId_fkey',
          columns: ['levelId'],
          references: { schema: 'public', table: 'level', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);

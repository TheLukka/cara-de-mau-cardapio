import { sqliteTable, text, integer, index, uniqueIndex } from 'drizzle-orm/sqlite-core';

export const sessions = sqliteTable('table_sessions', {
  id: text('id').primaryKey(),
  tokenHash: text('token_hash').notNull(),
  ownerId: text('owner_id').notNull(),
  tableNumber: text('table_number').notNull(),
  active: integer('active').notNull().default(1),
  createdAt: text('created_at').notNull(),
}, t => [uniqueIndex('sessions_token_idx').on(t.tokenHash)]);

export const orders = sqliteTable('orders', {
  id: integer('id').primaryKey({autoIncrement:true}),
  requestId: text('request_id').notNull(),
  ownerId: text('owner_id').notNull(),
  sessionId: text('session_id').notNull().references(()=>sessions.id),
  tableNumber: text('table_number').notNull(),
  itemsJson: text('items_json').notNull(),
  note: text('note').notNull().default(''),
  totalSlices: integer('total_slices').notNull(),
  status: text('status').notNull().default('received'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, t => [
  uniqueIndex('orders_session_request_idx').on(t.sessionId,t.requestId),
  index('orders_owner_date_idx').on(t.ownerId,t.createdAt),
  index('orders_session_date_idx').on(t.sessionId,t.createdAt),
  index('orders_created_idx').on(t.createdAt),
  index('orders_status_idx').on(t.status),
]);

export const staff = sqliteTable('staff_members', {
  id: text('id').primaryKey(),
  userId: text('user_id'),
  email: text('email').notNull(),
  name: text('name').notNull(),
  role: text('role').notNull(),
  active: integer('active').notNull().default(1),
  version: integer('version').notNull().default(1),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  updatedBy: text('updated_by').notNull(),
}, t => [
  uniqueIndex('staff_user_idx').on(t.userId),
  uniqueIndex('staff_email_idx').on(t.email),
]);

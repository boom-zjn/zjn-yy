import { pgTable, serial, timestamp, text, varchar, boolean } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

// 系统健康检查表 - 不要删除
export const healthCheck = pgTable("health_check", {
	id: serial().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
});

// 日常动态表
export const posts = pgTable("posts", {
	id: serial().notNull(),
	content: text("content").notNull(),
	imageUrl: varchar("image_url", { length: 500 }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }),
});

// 聊天消息表
export const messages = pgTable("messages", {
	id: serial().notNull(),
	content: text("content").notNull(),
	authorName: varchar("author_name", { length: 50 }).notNull().default("匿名用户"),
	isOwner: boolean("is_owner").notNull().default(false),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
});

// 类型导出
export type Post = typeof posts.$inferSelect;
export type Message = typeof messages.$inferSelect;

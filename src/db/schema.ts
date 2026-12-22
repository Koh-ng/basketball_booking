import {
  boolean,
  date,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const members = pgTable("members", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  active: boolean("active").notNull().default(true),
  // null = chưa đổi, dùng PIN mặc định "123456" (xem lib/memberAuth.ts)
  pinHash: text("pin_hash"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// Profile của admin nhận tiền (tối đa 4) — mỗi buổi chọn 1 người host để QR
// chuyển khoản link đúng tài khoản người đó.
export const hostProfiles = pgTable("host_profiles", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  bankCode: text("bank_code").notNull().default(""),
  bankAccountNo: text("bank_account_no").notNull().default(""),
  bankAccountName: text("bank_account_name").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// Một "buổi" chơi bóng. status: open -> settled -> completed, hoặc open -> cancelled
export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  eventDate: date("event_date").notNull().unique(),
  startTime: text("start_time").notNull().default("11:00"),
  endTime: text("end_time").notNull().default("13:00"),
  status: text("status", {
    enum: ["open", "settled", "completed", "cancelled"],
  })
    .notNull()
    .default("open"),
  totalCost: integer("total_cost"),
  note: text("note"),
  // Người host nhận tiền của buổi này (null = dùng tài khoản mặc định ở Cài đặt)
  hostId: integer("host_id").references(() => hostProfiles.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const votes = pgTable(
  "votes",
  {
    id: serial("id").primaryKey(),
    eventId: integer("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    memberId: integer("member_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    going: boolean("going").notNull(),
    // Số khách đi kèm (0-5), chỉ có nghĩa khi going = true
    guests: integer("guests").notNull().default(0),
    // Tên khách đi kèm (không bắt buộc), VD "Tuấn, Minh"
    guestNames: text("guest_names"),
    transferred: boolean("transferred").notNull().default(false),
    transferredAt: timestamp("transferred_at", { withTimezone: true }),
    paid: boolean("paid").notNull().default(false),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("votes_event_member_unique").on(t.eventId, t.memberId)],
);

// Tiền vào từ SePay có liên quan tới 1 buổi. memberId null = chưa rõ của ai.
export const bankTransactions = pgTable("bank_transactions", {
  id: serial("id").primaryKey(),
  sepayId: text("sepay_id").notNull().unique(),
  eventId: integer("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  memberId: integer("member_id").references(() => members.id, {
    onDelete: "set null",
  }),
  amount: integer("amount").notNull(),
  content: text("content").notNull(),
  transactionDate: text("transaction_date").notNull(),
  dismissed: boolean("dismissed").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

// Feedback/góp ý từ thành viên: báo lỗi, đề xuất tính năng, góp ý khác.
export const feedback = pgTable("feedback", {
  id: serial("id").primaryKey(),
  memberId: integer("member_id").references(() => members.id, {
    onDelete: "set null",
  }),
  category: text("category", { enum: ["bug", "feature", "other"] }).notNull(),
  message: text("message").notNull(),
  status: text("status", { enum: ["new", "reviewed"] })
    .notNull()
    .default("new"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type Member = typeof members.$inferSelect;
export type Event = typeof events.$inferSelect;
export type Vote = typeof votes.$inferSelect;
export type BankTransaction = typeof bankTransactions.$inferSelect;
export type HostProfile = typeof hostProfiles.$inferSelect;
export type Feedback = typeof feedback.$inferSelect;

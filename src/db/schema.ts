import { relations } from "drizzle-orm";
import {
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  boolean,
  real,
} from "drizzle-orm/pg-core";

// 1. Users Table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  uid: text("uid").notNull().unique(), // Firebase Auth UID
  email: text("email").notNull().unique(),
  name: text("name"),
  role: text("role").default("user").notNull(), // 'user' or 'admin'
  isBanned: boolean("is_banned").default(false).notNull(),
  referralCode: text("referral_code").notNull().unique(), // Unique referral code for this user
  referredBy: text("referred_by"), // Code of the referrer
  deviceId: text("device_id"), // Track device for fraud prevention
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 2. Wallets Table
export const wallets = pgTable("wallets", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull()
    .unique(),
  balance: integer("balance").default(0).notNull(),
  lifetimeEarned: integer("lifetime_earned").default(0).notNull(),
  lifetimeRedeemed: integer("lifetime_redeemed").default(0).notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 3. Transactions Table
export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  amount: integer("amount").notNull(), // Positive for earn, negative for redeem
  type: text("type").notNull(), // 'earn_ad', 'earn_offer', 'earn_survey', 'earn_daily', 'earn_referral', 'redeem_withdrawal', 'admin_adjustment'
  description: text("description").notNull(),
  referenceId: text("reference_id"), // e.g., withdrawal_id, offer_id, survey_id, ad_id
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 4. Rewarded Ads Logs
export const rewardedAds = pgTable("rewarded_ads", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  adType: text("ad_type").notNull(), // 'short', 'standard', 'premium'
  coinsEarned: integer("coins_earned").notNull(),
  watchedAt: timestamp("watched_at").defaultNow().notNull(),
});

// 5. Offers Table (available tasks)
export const offers = pgTable("offers", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  reward: integer("reward").notNull(), // In coins
  type: text("type").notNull(), // 'install', 'visit', 'signup', 'partner'
  link: text("link").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 5b. Completed Offers Logs
export const completedOffers = pgTable("completed_offers", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  offerId: integer("offer_id")
    .references(() => offers.id)
    .notNull(),
  status: text("status").default("completed").notNull(), // 'completed', 'pending'
  completedAt: timestamp("completed_at").defaultNow().notNull(),
});

// 6. Surveys Table
export const surveys = pgTable("surveys", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  questions: text("questions").notNull(), // JSON string representing survey questions
  reward: integer("reward").notNull(), // Coins
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 6b. Completed Surveys Logs
export const completedSurveys = pgTable("completed_surveys", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  surveyId: integer("survey_id")
    .references(() => surveys.id)
    .notNull(),
  answers: text("answers"), // JSON string representing answers
  completedAt: timestamp("completed_at").defaultNow().notNull(),
});

// 7. Referrals Table
export const referrals = pgTable("referrals", {
  id: serial("id").primaryKey(),
  referrerId: integer("referrer_id")
    .references(() => users.id)
    .notNull(), // the person who shared the code
  referredId: integer("referred_id")
    .references(() => users.id)
    .notNull(), // the person who joined
  coinsEarned: integer("coins_earned").default(0).notNull(), // coins earned by referrer
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 8. Withdrawals Table
export const withdrawals = pgTable("withdrawals", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  amountCoins: integer("amount_coins").notNull(),
  amountCash: real("amount_cash").notNull(),
  paymentMethod: text("payment_method").notNull(), // 'upi', 'giftcard', 'membership'
  paymentDetails: text("payment_details").notNull(), // e.g. upi_id, email, phone
  status: text("status").default("pending").notNull(), // 'pending', 'approved', 'rejected'
  adminNotes: text("admin_notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  processedAt: timestamp("processed_at"),
});

// 9. Notifications Table
export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id), // If null, global notification
  title: text("title").notNull(),
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false).notNull(),
  type: text("type").default("info").notNull(), // 'earn', 'withdrawal', 'referral', 'global'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 10. Leaderboards Table
export const leaderboards = pgTable("leaderboards", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  coinsEarned: integer("coins_earned").notNull(),
  period: text("period").notNull(), // 'weekly', 'monthly'
  startDate: text("start_date").notNull(), // YYYY-MM-DD
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 11. Admin Settings Table
export const adminSettings = pgTable("admin_settings", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(), // e.g., 'min_withdrawal', 'ad_payouts', 'daily_bonus_amount', 'conversion_rate'
  value: text("value").notNull(), // JSON value representation
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 12. Fraud Logs Table
export const fraudLogs = pgTable("fraud_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  activityType: text("activity_type").notNull(), // 'duplicate_ip', 'device_cloning', 'suspicious_earning_speed', 'failed_captcha'
  description: text("description").notNull(),
  ipAddress: text("ip_address"),
  deviceId: text("device_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 13. Admin Users Table
export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull()
    .unique(),
  role: text("role").default("admin").notNull(), // 'moderator', 'admin', 'super_admin'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 14. Admin Activity Logs Table
export const adminActivityLogs = pgTable("admin_activity_logs", {
  id: serial("id").primaryKey(),
  adminId: integer("admin_id")
    .references(() => users.id)
    .notNull(),
  action: text("action").notNull(), // 'ban_user', 'adjust_balance', 'save_settings', 'broadcast_notification'
  details: text("details").notNull(), // text details or JSON string
  ipAddress: text("ip_address"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 15. System Settings Table
export const systemSettings = pgTable("system_settings", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(), // e.g. 'app_name', 'app_logo', 'app_theme', etc.
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 16. Rewards Table
export const rewards = pgTable("rewards", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  coinCost: integer("coin_cost").notNull(),
  category: text("category").notNull(), // e.g. 'UPI', 'GiftCard', 'GooglePlay'
  status: text("status").default("enabled").notNull(), // 'enabled', 'disabled'
  image: text("image"), // URL or placeholder string
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relations definitions
export const usersRelations = relations(users, ({ one, many }) => ({
  wallet: one(wallets, {
    fields: [users.id],
    references: [wallets.userId],
  }),
  transactions: many(transactions),
  rewardedAds: many(rewardedAds),
  completedOffers: many(completedOffers),
  completedSurveys: many(completedSurveys),
  referralsMade: many(referrals, { relationName: "referrer" }),
  referralJoined: one(referrals, {
    fields: [users.id],
    references: [referrals.referredId],
  }),
  withdrawals: many(withdrawals),
  notifications: many(notifications),
  leaderboardScores: many(leaderboards),
  fraudLogs: many(fraudLogs),
}));

export const walletsRelations = relations(wallets, ({ one }) => ({
  user: one(users, {
    fields: [wallets.userId],
    references: [users.id],
  }),
}));

export const transactionsRelations = relations(transactions, ({ one }) => ({
  user: one(users, {
    fields: [transactions.userId],
    references: [users.id],
  }),
}));

export const rewardedAdsRelations = relations(rewardedAds, ({ one }) => ({
  user: one(users, {
    fields: [rewardedAds.userId],
    references: [users.id],
  }),
}));

export const offersRelations = relations(offers, ({ many }) => ({
  completions: many(completedOffers),
}));

export const completedOffersRelations = relations(completedOffers, ({ one }) => ({
  user: one(users, {
    fields: [completedOffers.userId],
    references: [users.id],
  }),
  offer: one(offers, {
    fields: [completedOffers.offerId],
    references: [offers.id],
  }),
}));

export const surveysRelations = relations(surveys, ({ many }) => ({
  completions: many(completedSurveys),
}));

export const completedSurveysRelations = relations(completedSurveys, ({ one }) => ({
  user: one(users, {
    fields: [completedSurveys.userId],
    references: [users.id],
  }),
  survey: one(surveys, {
    fields: [completedSurveys.surveyId],
    references: [surveys.id],
  }),
}));

export const referralsRelations = relations(referrals, ({ one }) => ({
  referrer: one(users, {
    fields: [referrals.referrerId],
    references: [users.id],
    relationName: "referrer",
  }),
  referred: one(users, {
    fields: [referrals.referredId],
    references: [users.id],
  }),
}));

export const withdrawalsRelations = relations(withdrawals, ({ one }) => ({
  user: one(users, {
    fields: [withdrawals.userId],
    references: [users.id],
  }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}));

export const leaderboardsRelations = relations(leaderboards, ({ one }) => ({
  user: one(users, {
    fields: [leaderboards.userId],
    references: [users.id],
  }),
}));

export const fraudLogsRelations = relations(fraudLogs, ({ one }) => ({
  user: one(users, {
    fields: [fraudLogs.userId],
    references: [users.id],
  }),
}));

export const adminUsersRelations = relations(adminUsers, ({ one }) => ({
  user: one(users, {
    fields: [adminUsers.userId],
    references: [users.id],
  }),
}));

export const adminActivityLogsRelations = relations(adminActivityLogs, ({ one }) => ({
  admin: one(users, {
    fields: [adminActivityLogs.adminId],
    references: [users.id],
  }),
}));

// 17. Ad Providers Table
export const adProviders = pgTable("ad_providers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // e.g. 'Google Ad Manager', 'Unity Ads', 'ironSource', 'Offerwall Provider', 'Survey Provider'
  status: text("status").default("enabled").notNull(), // 'enabled', 'disabled'
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 18. Ad Placements Table
export const adPlacements = pgTable("ad_placements", {
  id: serial("id").primaryKey(),
  providerId: integer("provider_id").references(() => adProviders.id),
  name: text("name").notNull(),
  placementId: text("placement_id").notNull(),
  adType: text("ad_type").notNull(), // 'Rewarded Video', 'Premium Rewarded Video', 'Offerwall', 'Survey'
  rewardCoins: integer("reward_coins").notNull(),
  status: text("status").default("enabled").notNull(), // 'enabled', 'disabled'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 19. Reward Settings Table
export const rewardSettings = pgTable("reward_settings", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(), // 'coins_per_reward', 'daily_earning_limit', 'max_rewards_per_day', 'cooldown_seconds'
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 20. Ad Activity Logs Table
export const adActivityLogs = pgTable("ad_activity_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  placementId: integer("placement_id").references(() => adPlacements.id),
  providerId: integer("provider_id").references(() => adProviders.id),
  adType: text("ad_type").notNull(),
  coinsEarned: integer("coins_earned").notNull(),
  status: text("status").default("completed").notNull(), // 'completed', 'failed'
  completedAt: timestamp("completed_at").defaultNow().notNull(),
});

export const adProvidersRelations = relations(adProviders, ({ many }) => ({
  placements: many(adPlacements),
  activityLogs: many(adActivityLogs),
}));

export const adPlacementsRelations = relations(adPlacements, ({ one, many }) => ({
  provider: one(adProviders, {
    fields: [adPlacements.providerId],
    references: [adProviders.id],
  }),
  activityLogs: many(adActivityLogs),
}));

export const adActivityLogsRelations = relations(adActivityLogs, ({ one }) => ({
  user: one(users, {
    fields: [adActivityLogs.userId],
    references: [users.id],
  }),
  placement: one(adPlacements, {
    fields: [adActivityLogs.placementId],
    references: [adPlacements.id],
  }),
  provider: one(adProviders, {
    fields: [adActivityLogs.providerId],
    references: [adProviders.id],
  }),
}));

// 21. Google Ads Table
export const googleAds = pgTable("google_ads", {
  id: serial("id").primaryKey(),
  adName: text("ad_name").notNull(),
  adType: text("ad_type").notNull(), // Banner Ad, Responsive Display Ad, etc.
  adCode: text("ad_code").notNull(),
  placementName: text("placement_name").notNull(),
  pageLocation: text("page_location").notNull(),
  status: text("status").default("enabled").notNull(), // 'enabled' or 'disabled'
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 22. Adsterra Ads Table
export const adsterraAds = pgTable("adsterra_ads", {
  id: serial("id").primaryKey(),
  adName: text("ad_name").notNull(),
  adType: text("ad_type").notNull(), // Social Bar, Popunder, Native Banner, etc.
  placementName: text("placement_name").notNull(), // Placement location (e.g., Homepage Top, etc.)
  adCode: text("ad_code").notNull(),
  status: text("status").default("enabled").notNull(), // 'enabled' or 'disabled'
  impressions: integer("impressions").default(0).notNull(),
  clicks: integer("clicks").default(0).notNull(),
  dailyImpressionLimit: integer("daily_impression_limit").default(0).notNull(),
  deviceTargeting: text("device_targeting").default("all").notNull(), // 'all', 'mobile', 'desktop'
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 23. Support Tickets Table
export const supportTickets = pgTable("support_tickets", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  category: text("category").default("other").notNull(), // 'withdrawal', 'offers', 'account', 'other'
  priority: text("priority").default("normal").notNull(), // 'low', 'normal', 'high'
  status: text("status").default("open").notNull(), // 'open', 'pending', 'closed'
  telegram: text("telegram"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 24. Support Replies Table
export const supportReplies = pgTable("support_replies", {
  id: serial("id").primaryKey(),
  ticketId: integer("ticket_id").references(() => supportTickets.id, { onDelete: "cascade" }).notNull(),
  userId: integer("user_id").references(() => users.id),
  isAdmin: boolean("is_admin").default(false).notNull(),
  senderName: text("sender_name").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relations for support tickets and replies
export const supportTicketsRelations = relations(supportTickets, ({ one, many }) => ({
  user: one(users, {
    fields: [supportTickets.userId],
    references: [users.id],
  }),
  replies: many(supportReplies),
}));

export const supportRepliesRelations = relations(supportReplies, ({ one }) => ({
  ticket: one(supportTickets, {
    fields: [supportReplies.ticketId],
    references: [supportTickets.id],
  }),
  user: one(users, {
    fields: [supportReplies.userId],
    references: [users.id],
  }),
}));

// 25. Feedback & Feature Requests Table
export const feedback = pgTable("feedback", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(), // 'bug', 'feature', 'experience', 'other'
  rating: integer("rating"), // Optional: 1-5 for experience rating
  status: text("status").default("pending").notNull(), // 'pending', 'planned', 'in_progress', 'completed', 'declined'
  votesCount: integer("votes_count").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 26. Feedback Votes Table
export const feedbackVotes = pgTable("feedback_votes", {
  id: serial("id").primaryKey(),
  feedbackId: integer("feedback_id").references(() => feedback.id, { onDelete: "cascade" }).notNull(),
  userId: integer("user_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relations
export const feedbackRelations = relations(feedback, ({ one, many }) => ({
  user: one(users, {
    fields: [feedback.userId],
    references: [users.id],
  }),
  votes: many(feedbackVotes),
}));

export const feedbackVotesRelations = relations(feedbackVotes, ({ one }) => ({
  feedback: one(feedback, {
    fields: [feedbackVotes.feedbackId],
    references: [feedback.id],
  }),
  user: one(users, {
    fields: [feedbackVotes.userId],
    references: [users.id],
  }),
}));





export interface User {
  id: number;
  uid: string;
  email: string;
  name: string | null;
  role: string;
  referralCode: string;
  referredBy: string | null;
  createdAt: string;
}

export interface Wallet {
  id: number;
  userId: number;
  balance: number;
  lifetimeEarned: number;
  lifetimeRedeemed: number;
  updatedAt: string;
}

export interface Transaction {
  id: number;
  userId: number;
  amount: number;
  type: "earn_ad" | "earn_offer" | "earn_survey" | "earn_daily" | "earn_referral" | "redeem_withdrawal" | "admin_adjustment";
  description: string;
  referenceId: string | null;
  createdAt: string;
}

export interface Withdrawal {
  id: number;
  userId: number;
  userName?: string;
  userEmail?: string;
  amountCoins: number;
  amountCash: number;
  paymentMethod: string;
  paymentDetails: string;
  status: "pending" | "approved" | "rejected";
  adminNotes: string | null;
  createdAt: string;
  processedAt: string | null;
}

export interface Offer {
  id: number;
  title: string;
  description: string;
  reward: number;
  type: "install" | "visit" | "signup" | "partner";
  link: string;
  isActive: boolean;
  isCompleted?: boolean;
}

export interface SurveyQuestion {
  id: number;
  question: string;
  type: "text" | "select";
  options?: string[];
}

export interface Survey {
  id: number;
  title: string;
  description: string;
  questions: SurveyQuestion[];
  reward: number;
  isActive: boolean;
  isCompleted?: boolean;
}

export interface FraudLog {
  id: number;
  userId: number | null;
  userName?: string | null;
  userEmail?: string | null;
  activityType: string;
  description: string;
  ipAddress: string | null;
  deviceId: string | null;
  createdAt: string;
}

export interface Notification {
  id: number;
  userId: number | null;
  title: string;
  message: string;
  isRead: boolean;
  type: string;
  createdAt: string;
}

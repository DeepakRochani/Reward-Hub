import { db } from "./index.ts";
import { users, wallets, referrals, transactions, notifications, adminSettings } from "./schema.ts";
import { eq } from "drizzle-orm";

// Helper to generate unique referral code
function generateReferralCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "RH-";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export async function getOrCreateUser(
  uid: string,
  email: string,
  name?: string,
  referredByCode?: string,
  deviceId?: string
) {
  try {
    // 1. Check if user already exists
    const existingUser = await db.query.users.findFirst({
      where: eq(users.uid, uid),
      with: {
        wallet: true,
      },
    });

    if (existingUser) {
      // Auto-promote deepurochani1997@gmail.com to super_admin if not already
      if (email.toLowerCase() === "deepurochani1997@gmail.com" && existingUser.role !== "super_admin") {
        await db.update(users).set({ role: "super_admin" }).where(eq(users.id, existingUser.id));
        existingUser.role = "super_admin";
      }

      // If user exists, but doesn't have a wallet, create it
      if (!existingUser.wallet) {
        const [newWallet] = await db
          .insert(wallets)
          .values({
            userId: existingUser.id,
            balance: 0,
            lifetimeEarned: 0,
            lifetimeRedeemed: 0,
          })
          .returning();
        return { ...existingUser, wallet: newWallet };
      }
      return existingUser;
    }

    // 2. User is new. Create within transaction
    return await db.transaction(async (tx) => {
      // Generate unique referral code
      let referralCode = generateReferralCode();
      // Ensure uniqueness (simple retry loop)
      let attempts = 0;
      while (attempts < 5) {
        const codeCheck = await tx.query.users.findFirst({
          where: eq(users.referralCode, referralCode),
        });
        if (!codeCheck) break;
        referralCode = generateReferralCode();
        attempts++;
      }

      // Check referredBy
      let validReferrerCode: string | null = null;
      let referrerUser = null;
      if (referredByCode && referredByCode.trim() !== "") {
        referrerUser = await tx.query.users.findFirst({
          where: eq(users.referralCode, referredByCode.trim().toUpperCase()),
        });
        if (referrerUser) {
          validReferrerCode = referrerUser.referralCode;
        }
      }

      // Insert User
      const [newUser] = await tx
        .insert(users)
        .values({
          uid,
          email,
          name: name || email.split("@")[0],
          role: email.toLowerCase() === "deepurochani1997@gmail.com" ? "super_admin" : "user",
          isBanned: false,
          referralCode,
          referredBy: validReferrerCode,
          deviceId,
        })
        .returning();

      // Insert Wallet for User
      const [newWallet] = await tx
        .insert(wallets)
        .values({
          userId: newUser.id,
          balance: 0,
          lifetimeEarned: 0,
          lifetimeRedeemed: 0,
        })
        .returning();

      // Handle referral rewards if referrer exists
      if (referrerUser) {
        // Fetch referral bonus config
        const referralBonusSetting = await tx.query.adminSettings.findFirst({
          where: eq(adminSettings.key, "referral_bonus_coins"),
        });
        const referralBonus = referralBonusSetting ? parseInt(referralBonusSetting.value) : 100; 

        // Insert Referrals log
        await tx.insert(referrals).values({
          referrerId: referrerUser.id,
          referredId: newUser.id,
          coinsEarned: referralBonus,
        });

        // Update Referrer Wallet
        const referrerWallet = await tx.query.wallets.findFirst({
          where: eq(wallets.userId, referrerUser.id),
        });

        if (referrerWallet) {
          await tx
            .update(wallets)
            .set({
              balance: referrerWallet.balance + referralBonus,
              lifetimeEarned: referrerWallet.lifetimeEarned + referralBonus,
              updatedAt: new Date(),
            })
            .where(eq(wallets.id, referrerWallet.id));

          // Log transaction for referrer
          await tx.insert(transactions).values({
            userId: referrerUser.id,
            amount: referralBonus,
            type: "earn_referral",
            description: `Referral bonus for inviting ${newUser.name || newUser.email}`,
            referenceId: newUser.id.toString(),
          });

          // Send notification to referrer
          await tx.insert(notifications).values({
            userId: referrerUser.id,
            title: "Referral Bonus Credited!",
            message: `You earned ${referralBonus} coins because ${newUser.name || newUser.email} signed up using your code.`,
            type: "referral",
          });
        }
      }

      // Create welcome notification
      await tx.insert(notifications).values({
        userId: newUser.id,
        title: "Welcome to RewardHub!",
        message: "Start earning coins by completing daily tasks, surveys, and watching videos. Happy earning!",
        type: "info",
      });

      return { ...newUser, wallet: newWallet };
    });
  } catch (error) {
    console.error("Error in getOrCreateUser:", error);
    throw new Error("Failed to register or retrieve user profile in database.");
  }
}

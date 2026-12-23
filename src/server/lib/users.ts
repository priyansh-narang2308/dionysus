import { clerkClient } from "@clerk/nextjs/server";
import { db } from "@/server/db";

/** Copies the Clerk profile into our database. */
export const syncUser = async (userId: string) => {
    const client = await clerkClient();
    const user = await client.users.getUser(userId);
    const emailAddress = user.primaryEmailAddress?.emailAddress ?? user.emailAddresses[0]?.emailAddress;
    if (!emailAddress) {
        throw new Error("This account has no email address");
    }
    const profile = {
        firstName: user.firstName,
        lastName: user.lastName,
        imageUrl: user.imageUrl,
    };
    return db.user.upsert({
        where: { id: userId },
        update: { ...profile, emailAddress },
        create: { id: userId, emailAddress, ...profile },
    });
}

/** Someone can be signed in to Clerk without a row here, for example after switching databases. */
export const ensureUser = async (userId: string) =>
    (await db.user.findUnique({ where: { id: userId } })) ?? (await syncUser(userId));

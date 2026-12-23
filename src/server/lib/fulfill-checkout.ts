import type Stripe from "stripe";
import { db } from "@/server/db";
import { Prisma } from "../../../generated/prisma";

/**
 * Adds the credits for a paid checkout. Called by the webhook and when the buyer returns to
 * the billing page, so it must be safe to run twice: the unique session id stops a second credit.
 */
export const fulfillCheckout = async (session: Stripe.Checkout.Session) => {
    const credits = Number(session.metadata?.credits);
    const userId = session.client_reference_id;
    if (!userId || !Number.isInteger(credits) || credits <= 0) {
        throw new Error("Checkout session is missing the user or the credits");
    }
    if (session.payment_status !== "paid") return false;

    try {
        await db.$transaction([
            db.stripeTransaction.create({
                data: { userId, credits, stripeSessionId: session.id },
            }),
            db.user.update({
                where: { id: userId },
                data: { credits: { increment: credits } },
            }),
        ]);
        return true;
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
            return false; // already added
        }
        throw error;
    }
}

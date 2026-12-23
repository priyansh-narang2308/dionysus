import { fulfillCheckout } from "@/server/lib/fulfill-checkout";
import { headers } from "next/headers";
import { type NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: "2026-02-25.clover",
    typescript: true,
})

export async function POST(req: NextRequest) {

    const body = await req.text()
    const signature = (await headers()).get("Stripe-Signature")!
    let event: Stripe.Event

    try {
        event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!)
    } catch (error) {
        console.log(error)
        return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
    }

    const eventType = event.type
    console.log(`[Stripe Webhook] Received event type: ${eventType}`)

    if (eventType === "checkout.session.completed") {
        try {
            await fulfillCheckout(event.data.object)
        } catch (error) {
            // Stripe sends the event again after an error status
            console.error("[Stripe Webhook] Could not add credits:", error)
            return NextResponse.json({ error: "Could not add credits" }, { status: 500 })
        }
    }

    return NextResponse.json({ message: "Success" })
}

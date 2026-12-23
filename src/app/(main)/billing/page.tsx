"use client"

import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { confirmCheckout, createCheckoutSession } from "@/lib/stripe"
import { api } from "@/trpc/react"
import { Info, CreditCard, Coins, Loader2, RefreshCcw } from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

const BillingPage = () => {
    const { data: user, refetch, isRefetching } = api.project.getUserCredits.useQuery(undefined, {
        refetchOnWindowFocus: true
    })
    const { data: transactions } = api.project.getTransactions.useQuery()
    const utils = api.useUtils()

    // Coming back from Stripe: add the credits, then clean the URL so a refresh does not repeat this
    useEffect(() => {
        const sessionId = new URLSearchParams(window.location.search).get("session_id")
        if (!sessionId) return
        window.history.replaceState(null, "", "/billing")
        confirmCheckout(sessionId)
            .then(async (paid) => {
                if (!paid) return toast.info("Your payment is still being processed.")
                await Promise.all([
                    utils.project.getUserCredits.invalidate(),
                    utils.project.getTransactions.invalidate(),
                ])
                toast.success("Payment received. Your credits have been added.")
            })
            .catch(() => toast.error("Could not confirm the payment. Refresh in a minute to check your balance."))
    }, [utils])

    const [creditsToBuy, setCreditsToBuy] = useState([100])
    const [loading, setLoading] = useState(false)
    const creditsToBuyAmount = creditsToBuy[0]!
    const price = (creditsToBuyAmount / 50).toFixed(2)

    const handleCheckout = async () => {
        setLoading(true)
        try {
            const url = await createCheckoutSession(creditsToBuyAmount)
            if (url) {
                window.location.href = url
            } else {
                toast.error("Failed to create checkout session")
            }
        } catch (error) {
            console.error(error)
            toast.error(error instanceof Error ? error.message : "Something went wrong")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="max-w-6xl mx-auto p-6 flex flex-col gap-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Billing</h1>
                    <p className="text-muted-foreground">Manage your credits and subscription</p>
                </div>

                <div className="bg-card border border-blue-100 dark:border-blue-500/25 pl-4 pr-3 py-3 rounded-2xl flex items-center gap-4 shadow-sm hover:shadow-md transition-all duration-300 group">
                    <div className="bg-blue-600 p-2.5 rounded-xl shadow-lg shadow-blue-100 dark:shadow-blue-950 flex items-center justify-center shrink-0">
                        <Coins className="size-6 text-white" />
                    </div>
                    <div className="flex flex-col">
                        <p className="text-[10px] text-blue-600 dark:text-blue-400 font-bold uppercase tracking-wider">Balance</p>
                        <p className="text-2xl font-black text-foreground leading-none mt-1">
                            {user?.credits ?? 0} <span className="text-sm font-medium text-muted-foreground">Credits</span>
                        </p>
                    </div>
                    <div className="h-10 w-px bg-muted mx-1" />
                    <button
                        onClick={() => {
                            void refetch()
                            toast.success("Balance updated")
                        }}
                        disabled={isRefetching}
                        className={cn(
                            "p-2.5 rounded-xl hover:bg-muted transition-all active:scale-90 cursor-pointer",
                            "text-muted-foreground hover:text-blue-600 dark:hover:text-blue-400",
                            isRefetching && "opacity-50"
                        )}
                        title="Refresh balance"
                    >
                        <RefreshCcw className={cn("size-4", isRefetching && "animate-spin")} />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                <div className="space-y-6">
                    <Card className="border-2 border-blue-50 dark:border-border shadow-sm overflow-hidden h-fit">
                        <CardHeader className="bg-muted/50 border-b py-4">
                            <CardTitle className="text-xl">Buy Credits</CardTitle>
                            <CardDescription>
                                Slide to choose how many credits you need.
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="py-8">
                            <div className="flex flex-col items-center justify-center mb-8">
                                <span className="text-5xl font-extrabold text-foreground">
                                    {creditsToBuyAmount}
                                </span>
                                <span className="text-sm font-medium text-muted-foreground mt-1 uppercase tracking-widest">
                                    Credits
                                </span>
                            </div>

                            <div className="px-4">
                                <Slider
                                    defaultValue={[100]}
                                    max={1000}
                                    step={5}
                                    min={25}
                                    onValueChange={(value) => setCreditsToBuy(value)}
                                    value={creditsToBuy}
                                    className="cursor-pointer"
                                />
                                <div className="flex justify-between mt-4 text-[10px] font-bold text-muted-foreground uppercase tracking-tighter">
                                    <span>25 Credits ($0.50)</span>
                                    <span>1000 Credits ($20.00)</span>
                                </div>
                            </div>
                        </CardContent>

                        <CardFooter className="bg-muted/50 border-t p-4 flex flex-col gap-4">
                            <div className="flex items-center justify-between w-full">
                                <div className="text-sm">
                                    <span className="text-muted-foreground">Total Price:</span>
                                    <span className="ml-2 font-bold text-lg">${price}</span>
                                </div>
                                <Button
                                    size="lg"
                                    onClick={handleCheckout}
                                    disabled={loading}
                                    className="bg-blue-600 hover:bg-blue-700 text-white shadow-indigo-200 dark:shadow-blue-950 shadow-lg px-6 transition-all active:scale-95 cursor-pointer disabled:opacity-70"
                                >
                                    {loading ? (
                                        <Loader2 className="mr-2 size-4 animate-spin" />
                                    ) : (
                                        <CreditCard className="mr-2 size-4" />
                                    )}
                                    {loading ? "Redirecting..." : "Checkout Now"}
                                </Button>
                            </div>
                        </CardFooter>
                    </Card>

                    <div className="bg-blue-50/50 dark:bg-blue-500/10 p-4 rounded-xl border border-blue-100 dark:border-blue-500/25 flex gap-4">
                        <div className="bg-blue-100 dark:bg-blue-500/15 p-2 h-fit rounded-full">
                            <Info className="size-4 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div className="space-y-1">
                            <p className="text-sm font-semibold text-blue-900 dark:text-blue-200">How do credits work?</p>
                            <p className="text-sm text-blue-700/80 dark:text-blue-300/80 leading-relaxed">
                                Each credit allows you to index 1 file. If your project has 100 files, you&apos;ll need 100 credits.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <h2 className="text-xl font-bold text-foreground py-1">Transaction History</h2>
                    <div className="space-y-3">
                        {transactions?.length === 0 && (
                            <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-border rounded-3xl bg-muted/30">
                                <span className="text-sm text-muted-foreground">No transactions yet</span>
                            </div>
                        )}
                        {transactions?.map((transaction) => (
                            <div
                                key={transaction.id}
                                className="bg-card border border-border p-4 rounded-3xl flex items-center justify-between group hover:shadow-md transition-all duration-300"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="bg-green-100/50 dark:bg-green-500/15 p-2.5 rounded-2xl group-hover:bg-green-100 dark:group-hover:bg-green-500/25 transition-colors">
                                        <CreditCard className="size-5 text-green-600 dark:text-green-400" />
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-sm font-bold text-foreground">Credits Added</span>
                                        <span className="text-xs text-muted-foreground">
                                            {new Date(transaction.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>
                                <div className="text-sm font-black text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-500/10 px-3 py-1 rounded-full border border-green-100 dark:border-green-500/25">
                                    +{transaction.credits} <span className="text-[10px] font-bold uppercase tracking-wider ml-0.5">credits</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default BillingPage
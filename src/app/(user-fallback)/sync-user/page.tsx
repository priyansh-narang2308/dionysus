import { syncUser } from "@/server/lib/users"
import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"

const SyncUser = async () => {
    const { userId } = await auth()
    if (!userId) {
        return redirect("/sign-in")
    }

    await syncUser(userId)
    redirect("/dashboard")
}

export default SyncUser

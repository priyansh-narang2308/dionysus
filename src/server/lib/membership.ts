import { db } from "@/server/db";

export const isProjectMember = async (userId: string, projectId: string) => {
    const membership = await db.userToProject.findFirst({
        where: { userId, projectId, project: { deletedAt: null } },
        select: { id: true },
    });
    return membership !== null;
}

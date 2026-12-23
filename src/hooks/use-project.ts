import { api } from "@/trpc/react"
import { useEffect } from "react"
import { useLocalStorage } from "usehooks-ts"


const useProject = () => {

    const { data: projects } = api.project.getProjects.useQuery()
    const [savedId, setProjectId] = useLocalStorage("dionysus-projectId", "")

    const project = projects?.find(project => project.id === savedId)

    // The saved project may have been archived, or belong to another database
    useEffect(() => {
        if (projects?.[0] && !project) {
            setProjectId(projects[0].id)
        }
    }, [projects, project, setProjectId])

    return {
        projects,
        projectId: project?.id ?? "",
        setProjectId,
        project
    }
}

export default useProject

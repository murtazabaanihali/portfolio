import { publicProjects } from "@/lib/projects";

export const dynamic = "force-static";

export async function GET() {
    return Response.json(await publicProjects());
}

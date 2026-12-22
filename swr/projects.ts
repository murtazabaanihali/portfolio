"use client";

import { useState } from "react";
import type { ProjectTag } from "@/lib/db/schema";
import type { publicProjects } from "@/lib/projects";
import { useAppSWR } from "./index";

function useCatalog() {
    return useAppSWR("/projects.json", async (url): Promise<Awaited<ReturnType<typeof publicProjects>>> => {
        const response = await fetch(url);
        if (!response.ok) throw new Error("Could not load projects");
        return response.json();
    }, { revalidateIfStale: false, revalidateOnReconnect: false });
}

export function useProjects() {
    const [tag, setTag] = useState<ProjectTag>();
    const [limit, setLimit] = useState(12);
    const { data, error, isLoading, isValidating } = useCatalog();
    const filtered = tag ? data?.filter(p => p.projectTags.includes(tag)) : data;
    return {
        data: { projects: filtered?.slice(0, limit), more: (filtered?.length ?? 0) > limit },
        isLoading, isValidating, isLoadingMore: false, error, tag,
        onTag: (value?: ProjectTag) => { setTag(value); setLimit(12); },
        loadMore: () => setLimit(n => n + 12),
    };
}

export function useProjectDetails(slug: string) {
    const result = useCatalog();
    return { ...result, data: result.data?.find(p => p.slug === slug) };
}

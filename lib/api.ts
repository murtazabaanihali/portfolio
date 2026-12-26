import type { Post } from "./blog/contract";

export const defaultApi = "https://api.dhem.io/api/portfolio/v1";

export type ProjectTag =
    "web" | "mobile" | "desktop" | "ios" | "ai" | "saas" | "open-source";
export interface Project {
    slug: string;
    title: string;
    projectTags: ProjectTag[];
    shortDescription: string;
    description: string;
    techStack: string[];
    mainImage: string;
    images: string[];
    liveUrl: string | null;
    githubUrl: string | null;
    updatedAt: string | null;
    createdAt: string | null;
}

export interface Posts {
    data: Post[];
    page: number;
    limit: number;
    hasMore: boolean;
}

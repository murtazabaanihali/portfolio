"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { WorkCard } from "@/components/work-card";
import { PROJECT_FILTER_MAP } from "@/components/constant";
import { PROJECTS_INTRO } from "@/lib/constants";
import { pageIntro, pageTitle, workGrid } from "@/lib/layout-classes";
import type { Project, ProjectTag } from "@/lib/api";

export default function Projects({ catalog }: { catalog: Project[] }) {
    const [tag, setTag] = useState<ProjectTag>();
    const [limit, setLimit] = useState(12);
    const filtered = tag
        ? catalog.filter((p) => p.projectTags.includes(tag))
        : catalog;
    const onTag = (value?: ProjectTag) => {
        setTag(value);
        setLimit(12);
    };

    return (
        <>
            <header>
                <h1 className={pageTitle}>
                    Projects<span>.</span>
                </h1>
                <p className={pageIntro}>{PROJECTS_INTRO}</p>
            </header>
            <div
                className="mt-8 flex flex-wrap gap-2"
                role="group"
                aria-label="Filter by project type"
            >
                <Button
                    variant={tag ? "outline" : "default"}
                    size="sm"
                    aria-pressed={!tag}
                    onClick={() => onTag()}
                >
                    All projects
                </Button>
                {Object.entries(PROJECT_FILTER_MAP).map(
                    ([filterTag, label]) => (
                        <Button
                            key={filterTag}
                            size="sm"
                            aria-pressed={tag === filterTag}
                            variant={tag === filterTag ? "default" : "outline"}
                            onClick={() => onTag(filterTag as ProjectTag)}
                        >
                            {label}
                        </Button>
                    ),
                )}
            </div>
            {filtered.length ? (
                <div id="projects" className={workGrid}>
                    {filtered.slice(0, limit).map((project) => (
                        <WorkCard
                            key={project.slug}
                            heading="h2"
                            slug={project.slug}
                            title={project.title}
                            image={project.mainImage}
                            description={project.shortDescription}
                            stack={project.techStack.slice(0, 3).join(" · ")}
                        />
                    ))}
                </div>
            ) : (
                <p role="status" className="mt-12 text-muted-foreground">
                    No projects found.
                </p>
            )}
            {filtered.length > limit && (
                <div className="mt-12 flex justify-center">
                    <Button
                        variant="secondary"
                        onClick={() => setLimit((n) => n + 12)}
                    >
                        Load more
                    </Button>
                </div>
            )}
        </>
    );
}

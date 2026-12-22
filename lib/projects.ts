import "server-only";
import { cache } from "react";
import db from "@/lib/db";

export const publicProjects = cache(() => db.query.projects.findMany({
    orderBy: (fields, { asc }) => asc(fields.order),
}));

import {
    React,
    NextJs,
    VueJs,
    TypeScript,
    JavaScript,
    NodeJs,
    Python,
    ExpressJsDark,
    Django,
    FastAPI,
    PostgreSQL,
    MongoDB,
    Redis,
    Supabase,
    AWS,
    Docker,
    VercelDark,
    Tensorflow,
    FlaskDark,
    MySQL,
    HuggingFace,
    ChatGPT,
    ClaudeAI,
    DeepSeek,
    Render,
    Electron,
    GitHubDark,
    LinkedIn,
    Facebook,
    Instagram,
    XDark,
    Kubernetes,
    HTML5,
} from "developer-icons";
import {
    BrainCircuit,
    ChevronUp,
    Cloud,
    Database,
    PanelsTopLeft,
    Server,
    Smartphone,
    Workflow,
} from "lucide-react";

import { cn } from "@/lib/utils";
import type { ProjectTag } from "@/lib/api";

const ReplicateIcon = ({ ...props }: any) => {
    return (
        <svg
            fill="currentColor"
            fillRule="evenodd"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
            {...props}
        >
            <title>Replicate</title>
            <path d="M22 10.552v2.26h-7.932V22H11.54V10.552H22zM22 2v2.264H4.528V22H2V2h20zm0 4.276V8.54H9.296V22H6.768V6.276H22z"></path>
        </svg>
    );
};

export const GithubIcon = ({ className, ...props }: any) => {
    return (
        <GitHubDark
            className={cn(className, "[&>path]:fill-foreground")}
            {...props}
        />
    );
};

export const SKILL_CATEGORIES = [
    {
        title: "Frontend",
        icon: PanelsTopLeft,
        heading: "Web interfaces",
        description:
            "I build web apps with React and TypeScript, from live inboxes to research dashboards.",
        skills: [
            { name: "HTML & CSS", icon: HTML5, url: "https://html.com" },
            {
                name: "JavaScript",
                icon: JavaScript,
                url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
            },
            { name: "React", icon: React, url: "https://react.dev" },
            { name: "Next.js", icon: NextJs, url: "https://nextjs.org" },
            { name: "Vue.js", icon: VueJs, url: "https://vuejs.org" },
            {
                name: "TypeScript",
                icon: TypeScript,
                url: "https://www.typescriptlang.org",
            },
        ],
    },
    {
        title: "Backend",
        icon: Server,
        heading: "APIs & services",
        description:
            "I use Node.js for event-driven APIs and Python for statistical analysis in Thesis Maker.",
        skills: [
            { name: "Node.js", icon: NodeJs, url: "https://nodejs.org" },
            {
                name: "Express.js",
                icon: ExpressJsDark,
                url: "https://expressjs.com/",
                className: "fill-teal-500",
            },
            { name: "Python", icon: Python, url: "https://www.python.org" },
            {
                name: "Django",
                icon: Django,
                url: "https://www.djangoproject.com",
            },
            {
                name: "Flask",
                icon: ({ className, ...props }: any) => (
                    <FlaskDark
                        className={cn(className, "[&>path]:fill-current")}
                        fill="currentColor"
                        {...props}
                    />
                ),
                url: "https://flask.palletsprojects.com/",
            },
            {
                name: "FastAPI",
                icon: FastAPI,
                url: "https://fastapi.tiangolo.com",
            },
        ],
    },
    {
        title: "Databases",
        icon: Database,
        heading: "Storage & caching",
        description:
            "I keep product data in PostgreSQL and use Redis for fast lookups and background jobs.",
        skills: [
            {
                name: "PostgreSQL",
                icon: PostgreSQL,
                url: "https://www.postgresql.org",
            },
            {
                name: "MySQL",
                icon: MySQL,
                url: "https://mysql.com/",
            },
            { name: "SQLite", icon: Database, url: "https://www.sqlite.org" },
            { name: "MongoDB", icon: MongoDB, url: "https://www.mongodb.com" },
            { name: "Redis", icon: Redis, url: "https://redis.io" },
            { name: "Supabase", icon: Supabase, url: "https://supabase.com" },
        ],
    },
    {
        title: "Cloud & DevOps",
        icon: Cloud,
        heading: "Cloud infrastructure",
        description:
            "I built Dhesend’s email delivery pipeline with AWS SES, SQS and Lambda.",
        skills: [
            { name: "Docker", icon: Docker, url: "https://www.docker.com" },
            {
                name: "Kubernetes",
                icon: Kubernetes,
                url: "https://kubernetes.io",
            },
            {
                name: "CI/CD",
                icon: Workflow,
                url: "https://github.com/features/actions",
            },
            {
                name: "AWS",
                icon: ({ className, ...props }: any) => (
                    <AWS
                        className={cn(className, "[&>path]:fill-current")}
                        {...props}
                    />
                ),
                url: "https://aws.amazon.com",
            },
            {
                name: "Vercel",
                icon: ({ className, ...props }: any) => (
                    <VercelDark
                        className={cn(className, "[&>path]:fill-current")}
                        fill="currentColor"
                        {...props}
                    />
                ),
                url: "https://vercel.com",
            },
            {
                name: "Render",
                icon: ({ className, ...props }: any) => (
                    <Render
                        className={cn(className, "[&>path]:fill-current")}
                        fill="currentColor"
                        {...props}
                    />
                ),
                url: "https://render.com/",
            },
        ],
    },
    {
        title: "AI & ML",
        icon: BrainCircuit,
        heading: "Applied AI",
        description:
            "I integrate language and image models into research workflows and creative tools like DheGEN.",
        skills: [
            {
                name: "Hugging Face",
                icon: HuggingFace,
                url: "https://huggingface.co/",
            },
            {
                name: "Replicate",
                icon: ReplicateIcon,
                url: "https://replicate.com/",
            },
            {
                name: "TensorFlow",
                icon: Tensorflow,
                url: "https://www.tensorflow.org",
            },
            {
                name: "Claude AI",
                icon: ClaudeAI,
                url: "https://anthropic.com/claude",
            },
            {
                name: "DeepSeek",
                icon: DeepSeek,
                url: "https://www.deepseek.com/",
            },
            { name: "OpenAI", icon: ChatGPT, url: "https://openai.com" },
        ],
    },
    {
        title: "Mobile & Desktop",
        icon: Smartphone,
        heading: "Cross-platform apps",
        description:
            "I built Breathings with React Native and Expo, including guided sessions and live audio.",
        skills: [
            {
                name: "React Native",
                icon: React,
                url: "https://reactnative.dev",
            },
            { name: "Expo", icon: ChevronUp, url: "https://expo.dev/" },
            {
                name: "Electron.js",
                icon: Electron,
                url: "https://electronjs.org/",
            },
            {
                name: "Python Kivy",
                icon: Python,
                url: "https://kivy.org/",
            },
        ],
    },
];

export const SOCIAL_LINKS = [
    {
        icon: GithubIcon,
        link: "https://github.com/murtazabaanihali",
        title: "Github",
    },
    {
        icon: LinkedIn,
        link: "https://www.linkedin.com/in/murtazabaanihali/",
        title: "Linkedin",
    },
    {
        icon: () => (
            <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 1040 1024"
                fill="#29B2FE"
            >
                <path d="M610.19 128l70.312 98.625L1036.36 128M240.434 896L432.95 707.787 317.113 583.43M581.017 128l-102.885 92.687 173.067 6.454m-470.104-99.098l36.877 75.733 203.704 12.65m-131.585 304.31l150.476-280.643L3.64 216.383m303.964 322.08l142.128 152.671L606.49 537.517l48.624-286.236-191.01-9.81z" />
            </svg>
        ),
        link: "https://www.freelancer.com/u/murtaza4491",
        title: "Freelancer",
    },
    {
        icon: ({ className, ...props }: any) => (
            <XDark
                className={cn(className, "[&>path]:fill-foreground")}
                {...props}
            />
        ),
        link: "https://x.com/murtazabanihali",
        title: "Twitter",
    },
    {
        icon: Facebook,
        link: "https://facebook.com/murtazabaanihali",
        title: "Facebook",
    },
    {
        icon: Instagram,
        link: "https://instagram.com/murtazabaanihali",
        title: "Instagram",
    },
];

export const PROJECT_FILTER_MAP: Partial<Record<ProjectTag, string>> = {
    web: "Web Apps",
    mobile: "Mobile Apps",
    ai: "AI/ML",
    desktop: "Desktop Apps",
    saas: "SaaS",
    "open-source": "Open Source",
};

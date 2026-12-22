import { cdnUrl } from "@/lib/blog/config";

const policyFiles = {
    privacy: "privacy-policy.md",
    terms: "terms-of-service.md",
} as const;

export async function getPolicyContent(
    type: keyof typeof policyFiles,
): Promise<string> {
    const url = cdnUrl(`assets/policies/${policyFiles[type]}`);
    const response = await fetch(url, { cache: "force-cache" });

    if (!response.ok) {
        throw new Error(
            `Could not fetch the ${type} policy (HTTP ${response.status})`,
        );
    }

    return response.text();
}

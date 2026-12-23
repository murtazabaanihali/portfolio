import { Button } from "@/components/ui/button";
import { pageTitle } from "@/lib/layout-classes";

export default function Custom404() {
    return (
        <div className="min-h-[75svh] pt-20 flex flex-col items-center justify-center text-center px-4">
            <p className="text-sm font-semibold text-primary">404</p>
            <h1 className={`mt-2 ${pageTitle}`}>
                Page not found<span>.</span>
            </h1>
            <p className="mt-4 text-base text-muted-foreground max-w-md">
                Sorry, we couldn&apos;t find the page you&apos;re looking for.
                It may have been moved or doesn&apos;t exist.
            </p>
            <Button asChild className="mt-8">
                <a href="/">Back to Home</a>
            </Button>
        </div>
    );
}

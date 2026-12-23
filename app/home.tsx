"use client";

import { HeroSection } from "@/components/hero-section";
import { SelectedWork } from "@/components/selected-work";
import { AboutSection } from "@/components/about-section";
import { SkillsGrid } from "@/components/skills-grid";
import ContactSection from "@/components/contact-section";

export default function HomePage() {
    return (
        <main className="motion-reduce:[&_*]:!transition-none">
            <HeroSection />
            <SelectedWork />
            <AboutSection />
            <SkillsGrid />
            <ContactSection />
        </main>
    );
}

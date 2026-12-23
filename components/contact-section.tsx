"use client";

import type React from "react";
import { defaultApi } from "@/lib/api";
import { ArrowUpRight, Mail, MapPin } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { trackUmamiEvent } from "@/lib/analytics";
import {
    homeButton,
    homeColumns,
    homeIntro,
    homeIntroText,
    homeLink,
    homeLocation,
    homeSection,
} from "@/components/home-classes";
import { pageTitle, siteWidth } from "@/lib/layout-classes";

const contactField = "h-auto border-border bg-muted p-3.5";

export default function ContactSection() {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSubmitting(true);

        const form = e.currentTarget;
        try {
            const response = await fetch(
                (import.meta.env.VITE_API_URL || defaultApi) + "/contact",
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(
                        Object.fromEntries(new FormData(form)),
                    ),
                },
            );
            const sent = (await response.json()) as {
                data?: { sent: boolean };
                error?: string;
            };
            if (!response.ok || !sent.data?.sent) {
                toast.error(
                    sent.error || "Failed to send message. Please try again.",
                );
                return;
            }
            trackUmamiEvent("contact-form-submitted");
            toast.success(
                "Thank you for your message. I'll get back to you soon!",
            );
            form.reset();
        } catch (error) {
            console.error("Error sending contact email:", error);
            toast.error("Failed to send message. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <section id="contact" className={`${siteWidth} ${homeSection}`}>
            <div className={homeColumns}>
                <div className={homeIntro}>
                    <h2 className={pageTitle}>
                        Let’s talk<span>.</span>
                    </h2>
                    <p className={homeIntroText}>
                        Have a project in mind or a role to discuss? Tell me a
                        bit about it.
                    </p>
                    <a
                        href={`mailto:${process.env.NEXT_PUBLIC_CONTACT_EMAIL}`}
                        className={homeLink}
                    >
                        <Mail size={18} />{" "}
                        {process.env.NEXT_PUBLIC_CONTACT_EMAIL}
                    </a>
                    <span className={homeLocation}>
                        <MapPin size={18} /> Jammu &amp; Kashmir, India
                    </span>
                </div>
                <form
                    method="post"
                    onSubmit={handleSubmit}
                    className="space-y-4"
                >
                    <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Name</Label>
                            <Input
                                className={contactField}
                                id="name"
                                name="name"
                                maxLength={100}
                                required
                                disabled={isSubmitting}
                                placeholder="Your name"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                className={contactField}
                                id="email"
                                name="email"
                                type="email"
                                required
                                disabled={isSubmitting}
                                placeholder="Your email"
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="subject">Subject</Label>
                        <Input
                            className={contactField}
                            id="subject"
                            name="subject"
                            maxLength={160}
                            required
                            disabled={isSubmitting}
                            placeholder="Project or role"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="message">Message</Label>
                        <Textarea
                            className={contactField}
                            id="message"
                            name="message"
                            rows={5}
                            required
                            disabled={isSubmitting}
                            placeholder="What are you building?"
                        />
                    </div>
                    <Button
                        type="submit"
                        className={homeButton}
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? "Sending..." : "Send message"}{" "}
                        <ArrowUpRight />
                    </Button>
                </form>
            </div>
        </section>
    );
}

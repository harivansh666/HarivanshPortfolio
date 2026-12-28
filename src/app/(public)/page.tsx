import { prisma } from "@/lib/prisma";
import HeroSection from "@/components/ui/HeroSection";
import FeaturedProjects from "@/components/ui/FeaturedProjects";
import SkillsSection from "@/components/ui/SkillsSection";
import CTASection from "@/components/ui/CTASection";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [config, featuredProjects, skills] = await Promise.all([
    prisma.siteConfig.findFirst(),
    prisma.project.findMany({
      where: { featured: true },
      orderBy: [{ order: "asc" }],
      take: 3,
    }),
    prisma.skill.findMany({
      orderBy: [{ category: "asc" }, { order: "asc" }],
    }),
  ]);

  const siteConfig = config ?? {
    id: "default",
    heroName: "Harivansh",
    heroTitle: "Backend Developer",
    heroRoles: JSON.stringify(["Backend Developer", "Node.js Developer"]),
    heroTagline: "I build scalable APIs with Node.js, NestJS, and TypeScript.",
    heroAvailable: true,
    profileImage: null,
    aboutBio: "",
    aboutBio2: null,
    aboutBio3: null,
    email: "jazzz1815@gmail.com",
    location: "India",
    githubUrl: "https://github.com",
    linkedinUrl: "https://linkedin.com",
    twitterUrl: "https://twitter.com",
    resumeUrl: null,
    statsJson: "[]",
    updatedAt: new Date(),
  };

  return (
    <>
      <HeroSection config={siteConfig} />
      <FeaturedProjects projects={featuredProjects} />
      <SkillsSection skills={skills} />
      <CTASection config={siteConfig} />
    </>
  );
}

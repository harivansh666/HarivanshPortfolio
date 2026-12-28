import { prisma } from "@/lib/prisma";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import ScrollProgress from "@/components/ui/ScrollProgress";
import ChatWidget from "@/components/ui/ChatWidget";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const config = await prisma.siteConfig.findFirst();

  const siteConfig = config ?? {
    id: "default",
    heroName: "Harivansh",
    heroTitle: "Backend Developer",
    heroRoles: "[]",
    heroTagline: "",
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
      <ScrollProgress />
      <Navbar
        resumeUrl={siteConfig.resumeUrl}
        available={siteConfig.heroAvailable}
      />
      <main className="pt-[68px]">{children}</main>
      <Footer config={siteConfig} />
      <ChatWidget />
    </>
  );
}

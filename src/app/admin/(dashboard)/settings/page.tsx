import { prisma } from "@/lib/prisma";
import SiteConfigForm from "@/components/forms/SiteConfigForm";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const config = await prisma.siteConfig.findFirst();

  return (
    <div className="max-w-3xl">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-text">Site Settings</h1>
        <p className="text-text-muted text-sm mt-1">
          Control every word, image, and link on your public portfolio.
        </p>
      </div>
      <div className="card">
        <SiteConfigForm config={config} />
      </div>
    </div>
  );
}

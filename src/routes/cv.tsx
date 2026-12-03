import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useSiteProfile } from "@/hooks/use-portfolio";
import { CvViewer } from "@/components/CvViewer";

const title = "Dima Ejel — CV";
const description = "View Dima Ejel's CV: Computer Science graduate, Software Engineer and Web Developer.";

export const Route = createFileRoute("/cv")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CvPage,
});

function CvPage() {
  const profile = useSiteProfile();
  return (
    <main className="min-h-screen bg-background px-4 pb-16 pt-6 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="mb-4 flex items-center justify-between gap-3">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-primary">
            <ArrowLeft className="h-4 w-4" /> Back to portfolio
          </Link>
          <h1 className="font-display text-xl font-bold text-foreground">Curriculum Vitae</h1>
        </div>
        {profile === undefined ? (
          <div className="flex justify-center py-20 text-text-secondary"><Loader2 className="h-6 w-6 animate-spin" /></div>
        ) : profile?.resume_url ? (
          <CvViewer resumeValue={profile.resume_url} />
        ) : (
          <p className="py-20 text-center text-text-secondary">No CV has been uploaded yet.</p>
        )}
      </div>
    </main>
  );
}
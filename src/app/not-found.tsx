import Link from "next/link";
import { PageShell } from "@/components/layout/page-shell";

export default function NotFound() {
  return (
    <PageShell
      eyebrow="404 Error"
      title="Lost in Space"
      description="The page you are looking for has drifted into an uncharted sector of the universe."
    >
      <div>
        <Link
          href="/"
          className="inline-flex items-center px-6 py-3 rounded-full font-medium bg-srustiq-violet text-void hover:bg-srustiq-violet/90 transition-all shadow-[0_0_20px_rgba(139,124,255,0.3)]"
        >
          Return to Home Universe
        </Link>
      </div>
    </PageShell>
  );
}
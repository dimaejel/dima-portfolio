import { Link } from "@tanstack/react-router";
import { FileText } from "lucide-react";

/** Primary CV action: opens the in-site CV viewer (download lives inside the viewer). */
export function DownloadCvButton({
  resumeValue,
  className,
  label = "View CV",
}: {
  resumeValue?: string | null;
  className?: string;
  label?: string;
}) {
  if (!resumeValue) return null;
  return (
    <Link to="/cv" className={className}>
      <FileText className="h-4 w-4" />
      {label}
    </Link>
  );
}

import Link from "next/link";
import { EmptyState } from "@/components/ui/states";

export default function ObservabilityPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-[#2B3674] tracking-tight">
        Observability is not available yet
      </h1>
      <EmptyState title="The server does not provide retrieval traces or metrics">
        <Link href="/qa" className="inline-block py-2 font-semibold text-[#4318FF] underline">
          Go to Q&amp;A
        </Link>
      </EmptyState>
    </div>
  );
}

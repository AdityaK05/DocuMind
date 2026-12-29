import Link from "next/link";
import { EmptyState } from "@/components/ui/states";

export default function ComparePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-[#2B3674] tracking-tight">
        Document comparison is not available yet
      </h1>
      <EmptyState title="The server does not provide document comparison">
        <Link href="/documents" className="inline-block py-2 font-semibold text-[#4318FF] underline">
          Go to Documents
        </Link>
      </EmptyState>
    </div>
  );
}

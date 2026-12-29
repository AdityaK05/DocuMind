import Link from "next/link";
import { EmptyState } from "@/components/ui/states";

export default function KnowledgeGraphPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-[#2B3674] tracking-tight">
        The knowledge graph is not available yet
      </h1>
      <EmptyState title="The server does not provide knowledge graph data">
        <Link href="/search" className="inline-block py-2 font-semibold text-[#4318FF] underline">
          Search your documents
        </Link>
      </EmptyState>
    </div>
  );
}

import { SuggestionData } from "@/lib/types";

type SuggestionCardProps = {
  suggestion: SuggestionData;
};

export function SuggestionCard({ suggestion }: SuggestionCardProps) {
  return (
    <article className="card-shell p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="pill-badge">{suggestion.category || suggestion.tag}</p>
        <span className="text-sm text-[color:var(--text-soft)]">{suggestion.timing}</span>
      </div>
      <h3 className="mt-4 text-lg font-semibold">{suggestion.title}</h3>
      <p className="mt-3 text-sm leading-7 text-[color:var(--text-soft)]">{suggestion.description}</p>
    </article>
  );
}

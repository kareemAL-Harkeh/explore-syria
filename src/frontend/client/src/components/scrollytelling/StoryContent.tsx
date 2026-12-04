// src/components/scrollytelling/StoryContent.tsx
import { useLanguage } from "@/lib/LanguageContext";
interface StoryContentProps {
  title: string;
  description: string;
  index: number;
}

export function StoryContent({ title, description, index }: StoryContentProps) {
  const { tr } = useLanguage();
  return (
    <>
      <span className="text-xs tracking-[0.25em] text-[#C79A3E] font-semibold uppercase mb-3 font-sans block">
        {tr("الفصل", "Chapter")} {String(index + 1).padStart(2, "0")}
      </span>
      <h3 className="text-3xl lg:text-4xl font-bold text-[#F1E7D5] mb-4 font-heading leading-tight">
        {title}
      </h3>
      <p className="text-[#F1E7D5]/70 leading-relaxed text-base max-w-md">{description}</p>
    </>
  );
}



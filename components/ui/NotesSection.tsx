import { FileText } from "lucide-react";

interface NotesSectionProps {
  title?: string;
  notes: string;
  className?: string;
}

export function NotesSection({
  title = "Additional Notes",
  notes,
  className = "",
}: NotesSectionProps) {
  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex items-center gap-2">
        <FileText className="h-5 w-5 text-primary" />
        <span className="text-lg font-semibold text-gray-900">{title}</span>
      </div>
      <div className="p-4 bg-orange-50 border border-orange-200 rounded-xl">
        <p className="text-orange-800">{notes}</p>
      </div>
    </div>
  );
}

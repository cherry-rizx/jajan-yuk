"use client";

interface CategoryChipProps {
  name: string;
  icon: string;
  isActive: boolean;
  onClick: () => void;
}

export default function CategoryChip({
  name,
  icon,
  isActive,
  onClick,
}: CategoryChipProps) {
  return (
    <button
      onClick={onClick}
      className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition-colors ${
        isActive
          ? "bg-primary text-white"
          : "bg-gray-100 text-secondary hover:bg-gray-200"
      }`}
    >
      <span>{icon}</span>
      {name}
    </button>
  );
}

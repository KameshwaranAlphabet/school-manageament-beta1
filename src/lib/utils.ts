
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const getUserInitials = (name: string) => {
  if (!name) return "";
  const nameParts = name.split(" ");
  if (nameParts.length > 1) {
    return `${nameParts[0].charAt(0)}${nameParts[nameParts.length - 1].charAt(0)}`.toUpperCase();
  }
  return name.charAt(0).toUpperCase();
};

export const getUserColor = (name: string, isSelected?: boolean) => {
    if (isSelected) return 'bg-primary-foreground text-primary';
    if (!name) return "pastel-bg-1";
    const charCodeSum = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const colorIndex = (charCodeSum % 10) + 1;
    return `pastel-bg-${colorIndex}`;
};

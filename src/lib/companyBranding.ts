const PALETTE = [
  { bg: '#4f46e5', text: '#ffffff' },
  { bg: '#7c3aed', text: '#ffffff' },
  { bg: '#e11d48', text: '#ffffff' },
  { bg: '#0f172a', text: '#ffffff' },
  { bg: '#ef4444', text: '#ffffff' },
  { bg: '#059669', text: '#ffffff' },
];

export function companyInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || 'CO';
}

export function resolveCompanyName(
  employer?: { companyName?: string; fullName?: string } | null,
  fallback = 'Company',
): string {
  return employer?.companyName?.trim() || employer?.fullName?.trim() || fallback;
}

export function getCompanyBranding(id: string, name: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash + id.charCodeAt(i)) % 9973;
  const palette = PALETTE[hash % PALETTE.length];
  return {
    char: companyInitials(name),
    backgroundColor: palette.bg,
    color: palette.text,
  };
}

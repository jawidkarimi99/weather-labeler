export const PRIMARY_LABELS = [
    "CLEAR",
    "RAIN",
    "SNOW",
    "FOG",
    "OTHER",
    "BAD_IMAGE",
  ] as const;

  export type PrimaryLabel = (typeof PRIMARY_LABELS)[number];

  export function isPrimaryLabel(x: string): x is PrimaryLabel {
    return (PRIMARY_LABELS as readonly string[]).includes(x);
  }

export const SECTION_IDS = [
  "m1-dinh-danh",
  "m2-hoc-van",
  "m3-nang-luc",
  "m4-du-an",
  "m5-chung-chi",
  "m6-hoat-dong",
  "m7-nhat-ky",
] as const;

export type SectionId = (typeof SECTION_IDS)[number];

export interface QrDialogState {
  open: boolean;
  title: string;
  verifyCode: string;
  payloadHash?: string;
}

export interface QuickNavItem {
  id: string;
  code: string;
  label: string;
}


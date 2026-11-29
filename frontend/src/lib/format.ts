/** จำนวนเงินทั้งหมดจาก API เป็นสตางค์ */
export const baht = (satang: number) =>
  (satang / 100).toLocaleString('th-TH', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + ' บาท';

export const dateTime = (iso: string) =>
  new Date(iso).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' });

export type Category = 'rank' | 'coin' | 'mmoitems' | 'cosmetic';

/** สีกรอบแบบระดับความหายากของไอเทม */
export const CATEGORY: Record<Category, { label: string; border: string; text: string }> = {
  rank: { label: 'VIP / Rank', border: 'border-gold', text: 'text-gold-soft' },
  coin: { label: 'Coin', border: 'border-azure', text: 'text-azure-soft' },
  mmoitems: { label: 'ไอเทม MMO', border: 'border-arcane', text: 'text-arcane-soft' },
  cosmetic: { label: 'Cosmetic', border: 'border-edge', text: 'text-bone' },
};

export const ORDER_STATUS: Record<string, string> = {
  delivering: 'กำลังส่งของ',
  completed: 'ส่งของแล้ว',
  delivery_failed: 'ส่งไม่สำเร็จ',
  refunded: 'คืนเงินแล้ว',
};

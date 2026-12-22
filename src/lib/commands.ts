// อนุญาตเฉพาะรูปแบบคำสั่งเหล่านี้
const allowed = [
  /^give \{player\} [a-z0-9_:]+( [1-9]\d{0,3})?$/,
  /^eco give \{player\} [1-9]\d{0,8}$/,
  /^lp user \{player\} parent add [a-z0-9_-]+$/,
  /^lp user \{player\} permission set [a-z0-9_-]+(\.[a-z0-9_-]+)+ true$/,
];
export const isAllowed = (template: string) => allowed.some((r) => r.test(template));

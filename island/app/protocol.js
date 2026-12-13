// Change protocol before publishing incompatible controls. Database format is separate.
export const protocol = 2;
export const clientVersion = '0.5.0';
export const founderCap = 1000;
export const darkStarter = 26;
export const shelfKey = (pool) => pool.map((p) => p.id).join('.');

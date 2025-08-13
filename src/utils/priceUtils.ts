export const calculatePriceWithoutMoms = (priceWithMoms: number): number => {
    const momsRate = 0.25; // 25% Moms
    return Math.round(priceWithMoms / (1 + momsRate));
};

export const calculateMomsAmount = (priceWithMoms: number): number => {
    const momsRate = 0.25; // 25% Moms
    return Math.round(priceWithMoms * momsRate / (1 + momsRate));
};

export const formatPrice = (price: number): string => {
    return `${price} kr`;
};

export const formatPriceWithMoms = (priceWithMoms: number): string => {
    return formatPrice(priceWithMoms);
};

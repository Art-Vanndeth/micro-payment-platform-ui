export function formatCurrency(amount: number, currency: 'KHR' | 'USD') {
  const locale = currency === 'USD' ? 'en-US' : 'km-KH';
  const style = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    currencyDisplay: 'symbol',
    maximumFractionDigits: currency === 'USD' ? 2 : 0
  });
  return style.format(amount);
}
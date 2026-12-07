import { getLocales } from 'expo-localization';

const locale = getLocales()[0].languageTag;

const dateFormatter = new Intl.DateTimeFormat(locale, {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
});

const decimalFormatter = new Intl.NumberFormat(locale, {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function formatDate(isoString) {
  return dateFormatter.format(new Date(isoString));
}

export function formatDecimal(number) {
  return decimalFormatter.format(number);
}

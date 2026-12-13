const monthNumberMap: Record<string, string> = {
  January: "01",
  February: "02",
  March: "03",
  April: "04",
  May: "05",
  June: "06",
  July: "07",
  August: "08",
  September: "09",
  October: "10",
  November: "11",
  December: "12",
};

const monthLabelFromNumber: Record<string, string> = {
  "01": "January",
  "02": "February",
  "03": "March",
  "04": "April",
  "05": "May",
  "06": "June",
  "07": "July",
  "08": "August",
  "09": "September",
  "10": "October",
  "11": "November",
  "12": "December",
};

export const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function buildPeriod(year: number, month: string) {
  return `${year}-${monthNumberMap[month]}`;
}

export function getMonthFromPeriod(period: string) {
  const parts = period.split("-");
  return monthLabelFromNumber[parts[1]] || "January";
}

export function getYearFromPeriod(period: string) {
  const parts = period.split("-");
  return Number(parts[0]) || new Date().getFullYear();
}

export function comparePeriods(
  a: string | null | undefined,
  b: string | null | undefined
) {
  const safeA = a || "";
  const safeB = b || "";
  return safeA.localeCompare(safeB);
}

export function getPreviousPeriod(period: string) {
  const year = getYearFromPeriod(period);
  const month = Number(period.split("-")[1]);

  if (month === 1) {
    return `${year - 1}-12`;
  }

  return `${year}-${String(month - 1).padStart(2, "0")}`;
}

export function getNextPeriod(period: string) {
  const year = getYearFromPeriod(period);
  const month = Number(period.split("-")[1]);

  if (month === 12) {
    return `${year + 1}-01`;
  }

  return `${year}-${String(month + 1).padStart(2, "0")}`;
}

export function getPreviousYearPeriod(period: string) {
  const year = getYearFromPeriod(period);
  const month = period.split("-")[1];
  return `${year - 1}-${month}`;
}

export function getLastNPeriods(period: string, n: number) {
  const result: string[] = [];
  let current = period;

  for (let i = 0; i < n; i += 1) {
    result.unshift(current);
    current = getPreviousPeriod(current);
  }

  return result;
}

export function sortPeriods(periods: string[]) {
  return [...periods].sort((a, b) => comparePeriods(a, b));
}

export function getPeriodLabel(period: string) {
  return `${getMonthFromPeriod(period)} ${getYearFromPeriod(period)}`;
}

export function getPeriodTypeLabel(period: string) {
  return `Monthly snapshot • ${getPeriodLabel(period)}`;
}

export function isValidPeriod(period: string) {
  if (!/^\d{4}-\d{2}$/.test(period)) return false;

  const [, month] = period.split("-");
  const monthNumber = Number(month);

  return monthNumber >= 1 && monthNumber <= 12;
}
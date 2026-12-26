/** Fixed monthly payment that clears a loan. */
export function monthlyPayment(principal: number, yearlyRate: number, months: number): number {
  const rate = yearlyRate / 1200;
  if (!rate) return principal / months;
  return (principal * rate) / (1 - (1 + rate) ** -months);
}

/** What regular monthly deposits, made at the start of each month, grow to. */
export function futureOfDeposits(monthly: number, yearlyRate: number, months: number): number {
  const rate = yearlyRate / 1200;
  return rate ? monthly * (((1 + rate) ** months - 1) / rate) * (1 + rate) : monthly * months;
}

export const compound = (principal: number, yearlyRate: number, years: number, perYear: number) => principal * (1 + yearlyRate / 100 / perYear) ** (perYear * years);

export function schedule(principal: number, yearlyRate: number, months: number, extra = 0) {
  const payment = monthlyPayment(principal, yearlyRate, months);
  const years: { year: number; principal: number; interest: number; balance: number }[] = [];
  let balance = principal;
  let month = 0;
  let interestTotal = 0;
  while (balance > 0.005 && month < 1200) {
    if (month % 12 === 0) years.push({ year: years.length + 1, principal: 0, interest: 0, balance: 0 });
    const interest = (balance * yearlyRate) / 1200;
    const paid = Math.min(balance, payment + extra - interest);
    balance -= paid;
    interestTotal += interest;
    const row = years[years.length - 1];
    row.interest += interest;
    row.principal += paid;
    row.balance = Math.max(0, balance);
    month++;
  }
  return { payment, years, months: month, interest: interestTotal };
}

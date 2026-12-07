import React, { useState } from 'react';
import {
  ShieldCheck,
  ArrowDownLeft,
  ArrowUpRight,
  CalendarClock,
  CreditCard,
  ShieldAlert,
  ReceiptText,
  Landmark,
} from 'lucide-react';
import {
  createCashflowBook,
  BANKS,
  CENTRAL_BANK,
  EARLY_PAYOFF_FEE_RATE,
  getBank,
  getEarlyPayoffQuote,
  getOpenCreditLines,
  getWorkingCapitalRate,
  getBackToBackDiscount,
  getDepositoBreakPenalty,
  getDepositoPayout,
  getDepositoRate,
  getFmDepositoBonus,
  getFmFundBonus,
  getFundAnnualReturn,
  getInvestedTotal,
  getPphStatus,
  MIN_INVESTMENT_IDR,
  isBankUnlocked,
  nextRateReviewDay,
  calculateFleetAnnualTax,
  calculateAnnualTax,
  getCatalogItem, getCityOrNeutral, getCurrentDay, getTaxDue } from '../engine/simulation';
import {
  DEPOSITO_EARLY_BREAK_PENALTY,
  DEPOSITO_FINAL_TAX_RATE,
  getActivePemutihan,
  getPemutihanDaysLeft,
  getPowertrainType,
  INVESTMENT_TIERS,
  PT_BACK_TO_BACK_LOAN_DISCOUNT,
  PT_QUARTERLY_PPH_BADAN_RATE,
  PT_UMKM_REVENUE_THRESHOLD_IDR,
} from '../data/legalConfig';
import type { ReksadanaFundType } from '../types/game';
import { useT } from '../i18n/useT';
import { NoTranslate } from './NoTranslate';
import { CashflowFlow } from './CashflowFlow';
import { getTimeframeDays, type Timeframe } from './timeframes';
import { PowertrainBadge, PowertrainPerks } from './PowertrainBadge';
import { showToast } from '../utils/toast';
import { formatGameDay, formatUnit } from '../utils/time';
import { FINANCIAL_MANAGERS } from '../data/legalConfig';
import { useBudget } from '../store/useBudget';
import { useGameStore } from '../store/useGameStore';

const formatIDR = (amount: number): string =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);

export const FinanceLedgerView: React.FC = () => {
  const loans = useGameStore((s) => s.loans);
  const cashLoans = useGameStore((s) => s.cashLoans);
  const centralBankRate = useGameStore((s) => s.centralBankRate);
  const reputation = useGameStore((s) => s.reputation);
  const takeWorkingCapitalLoan = useGameStore((s) => s.takeWorkingCapitalLoan);
  const payoffSingleLoan = useGameStore((s) => s.payoffSingleLoan);
  const payoffAllLoans = useGameStore((s) => s.payoffAllLoans);
  const [wcTenor, setWcTenor] = useState<12 | 24 | 36>(24);
  const [confirmAll, setConfirmAll] = useState(false);
  const ledger = useGameStore((s) => s.ledger);
  const fleet = useGameStore((s) => s.fleet);
  const totalHoursElapsed = useGameStore((s) => s.totalHoursElapsed);
  const t = useT();
  const cash = useBudget();
  const hqCityId = useGameStore((s) => s.hqCityId);
  const legalEntity = useGameStore((s) => s.legalEntity);
  const depositos = useGameStore((s) => s.depositos) ?? [];
  const holdings = useGameStore((s) => s.reksadanaHoldings) ?? [];
  const financialManager = useGameStore((s) => s.financialManager);
  const financeOfficeLevel = useGameStore((s) => s.financeOfficeLevel);
  const autoInvest = useGameStore((s) => s.financialManagerAutoInvest);
  const financeDaily = useGameStore((s) => s.financeDaily);
  const ptUpgradedDay = useGameStore((s) => s.ptUpgradedDay);
  const openDeposito = useGameStore((s) => s.openDeposito);
  const breakDeposito = useGameStore((s) => s.breakDepositoEarly);
  const buyReksadana = useGameStore((s) => s.buyReksadana);
  const redeemReksadana = useGameStore((s) => s.requestRedeemReksadana);
  const [depoBank, setDepoBank] = useState(BANKS[0]?.id ?? '');
  const [depoAmount, setDepoAmount] = useState(10_000_000);
  const [depoTenor, setDepoTenor] = useState(30);
  const [fundBank, setFundBank] = useState(BANKS[0]?.id ?? '');
  const [fundType, setFundType] = useState<ReksadanaFundType>('money_market');
  const [fundAmount, setFundAmount] = useState(10_000_000);
  const autoPayTaxes = useGameStore((s) => s.autoPayTaxes);
  const setAutoPayTaxes = useGameStore((s) => s.setAutoPayTaxes);
  const payVehicleTax = useGameStore((s) => s.payVehicleTax);
  const setTaxMessage = (m: { ok: boolean; text: string }) => showToast(m.ok ? 'ok' : 'err', m.text);

  const currentDay = getCurrentDay(totalHoursElapsed);

  const cashflow = useGameStore((s) => s.cashflow) ?? createCashflowBook();
  const { totalIncome, totalExpense } = cashflow;
  const totalNet = totalIncome - totalExpense;
  const [timeframe, setTimeframe] = useState<Timeframe>('month');
  const [ledgerScope, setLedgerScope] = useState<'all' | 'period'>('all');
  const periodStart = currentDay - getTimeframeDays(timeframe) + 1;
  const shownLedger = ledgerScope === 'period' ? ledger.filter((e) => e.day >= periodStart && e.day <= currentDay) : ledger;
  // The ledger keeps only the latest lines, which may not reach back to the start of the period
  const tableFallsShort = ledgerScope === 'period' && ledger.length >= 150 && ledger[ledger.length - 1].day >= periodStart;

  const monthlyDebtCommitment =
    loans.reduce((sum, l) => sum + l.monthlyInstallment, 0) + cashLoans.reduce((sum, l) => sum + l.monthlyInstallment, 0);
  const payoffAllTotal = [...loans, ...cashLoans].reduce((sum, l) => sum + getEarlyPayoffQuote(l).total, 0);
  const openLines = getOpenCreditLines(reputation, cashLoans).length;
  const report = (r: { ok: boolean; error?: string }, okText: string) => showToast(r.ok ? 'ok' : 'err', r.ok ? okText : (r.error ?? ''));

  // Vehicle tax: who is overdue and what it would cost to clear it today
  const overdue = fleet
    .map((v, index) => ({ v, index, due: getTaxDue(v, index, hqCityId, legalEntity, currentDay) }))
    .filter((x) => x.v.taxOverdueSinceDay !== undefined);
  const overdueTotal = overdue.reduce((sum, x) => sum + x.due.total, 0);
  const pemutihanNow = getActivePemutihan(currentDay);
  const pemutihanDaysLeft = pemutihanNow ? getPemutihanDaysLeft(currentDay, pemutihanNow) : 0;
  const annualTaxBill = calculateFleetAnnualTax(fleet, hqCityId, legalEntity);
  const police = getCityOrNeutral(hqCityId).policeEnforcementDailyChance;

  return (
    <div className="space-y-6">
      {financialManager && (financeOfficeLevel ?? 0) >= 1 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-teal-500/30 bg-teal-500/10 px-4 py-3 text-xs text-teal-100">
          <ShieldCheck className="h-4 w-4 shrink-0 text-teal-300" />
          <strong>{t('Auto-Tax & Treasury Active')}</strong>
          <span className="text-teal-200/80">
            <NoTranslate>{financialManager.name}</NoTranslate> · {t(FINANCIAL_MANAGERS[financialManager.archetype].label)}
            {(financeOfficeLevel ?? 0) >= 2 && <> · {autoInvest !== false ? t('Auto-Invest ON') : t('Auto-Invest OFF')}</>}
          </span>
        </div>
      )}

      {/* Treasury & Investments */}
      {(() => {
        const tier = INVESTMENT_TIERS[legalEntity];
        const invested = getInvestedTotal(depositos, holdings);
        const limit = tier.maxTotalInvestedIdr;
        const unlimited = !Number.isFinite(limit);
        const depoRate = getDepositoRate(legalEntity, centralBankRate) + getFmDepositoBonus(financialManager);
        const depoTenorValid = tier.allowedTenorsDays.includes(depoTenor) ? depoTenor : tier.allowedTenorsDays[0];
        const preview = getDepositoPayout(depoAmount, depoRate, depoTenorValid);
        const pph = getPphStatus(financeDaily, currentDay, ptUpgradedDay);
        const partnerBanks = legalEntity === 'pt' ? BANKS.filter((b) => depositos.some((d) => d.bankId === b.id)) : [];
        const fieldClass = 'rounded-md border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none';
        return (
          <section className="rounded-xl border border-slate-800 bg-slate-900/90 p-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-100">
              <Landmark className="h-4 w-4 text-emerald-400" />
              {t('Treasury & Investments')}
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              {t('Park spare cash in a time deposit or a mutual fund. Investments cannot be spent until they mature or are redeemed.')}
            </p>

            <dl className="mt-3 grid gap-2 text-xs sm:grid-cols-3">
              <div className="rounded-lg bg-slate-950/60 p-2.5">
                <dt className="text-slate-400">{t('Investment limit')}</dt>
                <dd className="font-bold text-slate-100">
                  <NoTranslate>{formatIDR(invested)}</NoTranslate> / {unlimited ? t('No limit') : <NoTranslate>{formatIDR(limit)}</NoTranslate>}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-950/60 p-2.5">
                <dt className="text-slate-400">{t('Deposito rate')}</dt>
                <dd className="font-bold text-emerald-300">
                  <NoTranslate>{(depoRate * 100).toFixed(2)}%</NoTranslate>
                  <span className="ml-1 font-normal text-slate-500">
                    (<NoTranslate>{CENTRAL_BANK.name}</NoTranslate> {tier.depositoRateOffset >= 0 ? '+' : '−'}
                    <NoTranslate>{(Math.abs(tier.depositoRateOffset) * 100).toFixed(2)}%</NoTranslate>)
                  </span>
                </dd>
              </div>
              <div className="rounded-lg bg-slate-950/60 p-2.5">
                <dt className="text-slate-400">{t('Interest tax')}</dt>
                <dd className="font-bold text-slate-100">
                  <NoTranslate>{Math.round(DEPOSITO_FINAL_TAX_RATE * 100)}%</NoTranslate> {t('final tax on Deposito interest. Funds are tax-exempt.')}
                </dd>
              </div>
            </dl>

            {legalEntity === 'pt' && (
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                {partnerBanks.length === 0 ? (
                  <span className="text-slate-500">
                    {t('Open a time deposit at a bank to borrow from it')} <NoTranslate>{(PT_BACK_TO_BACK_LOAN_DISCOUNT * 100).toFixed(1)}%</NoTranslate> {t('cheaper (back-to-back).')}
                  </span>
                ) : (
                  partnerBanks.map((b) => (
                    <span key={b.id} className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 font-semibold text-emerald-300">
                      <NoTranslate>−{(PT_BACK_TO_BACK_LOAN_DISCOUNT * 100).toFixed(1)}%</NoTranslate> {t('Back-to-Back Loan Discount Active')} · <NoTranslate>{b.name}</NoTranslate>
                    </span>
                  ))
                )}
              </div>
            )}

            {/* Deposito */}
            <div className="mt-4 rounded-lg border border-slate-800 bg-slate-950/40 p-3">
              <p className="text-xs font-semibold text-slate-200">{t('Time Deposit (Deposito Berjangka)')}</p>
              <div className="mt-2 flex flex-wrap items-end gap-2 text-xs">
                <label className="flex flex-col gap-1 text-slate-400">
                  {t('Bank')}
                  <select value={depoBank} onChange={(e) => setDepoBank(e.target.value)} className={fieldClass}>
                    {BANKS.map((b) => (
                      <option key={b.id} value={b.id} disabled={!isBankUnlocked(b, reputation)}>
                        {b.name}{isBankUnlocked(b, reputation) ? '' : ` (${b.minReputation}%+)`}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-slate-400">
                  {t('Amount (Rp)')}
                  <input
                    type="number"
                    min={MIN_INVESTMENT_IDR}
                    step={1_000_000}
                    value={depoAmount}
                    onChange={(e) => setDepoAmount(Math.max(0, Number(e.target.value) || 0))}
                    className={`${fieldClass} w-36`}
                  />
                </label>
                <label className="flex flex-col gap-1 text-slate-400">
                  {t('Tenor')}
                  <select value={depoTenorValid} onChange={(e) => setDepoTenor(Number(e.target.value))} className={fieldClass}>
                    {tier.allowedTenorsDays.map((d) => (
                      <option key={d} value={d}>{d} {t('days')}</option>
                    ))}
                  </select>
                </label>
                <button
                  onClick={() => report(openDeposito(depoBank, depoAmount, depoTenorValid), t('Deposito opened.'))}
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-500"
                >
                  {t('Open Deposito')}
                </button>
              </div>
              <p className="mt-2 text-[11px] text-slate-400">
                {t('At maturity you receive')} <NoTranslate className="font-semibold text-emerald-300">{formatIDR(depoAmount + preview.net)}</NoTranslate>{' '}
                ({t('interest')} <NoTranslate>{formatIDR(preview.gross)}</NoTranslate> − {t('tax')} <NoTranslate>{formatIDR(preview.tax)}</NoTranslate> = <NoTranslate>{formatIDR(preview.net)}</NoTranslate> {t('net')}).
              </p>

              {depositos.length > 0 && (
                <ul className="mt-3 divide-y divide-slate-800 rounded-lg border border-slate-800">
                  {depositos.map((d) => {
                    const left = Math.max(0, d.maturityDay - currentDay);
                    return (
                      <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs">
                        <div>
                          <p className="font-semibold text-slate-100">
                            <NoTranslate>{getBank(d.bankId)?.name}</NoTranslate> · <NoTranslate>{formatIDR(d.principal)}</NoTranslate> · <NoTranslate>{(d.annualRate * 100).toFixed(2)}%</NoTranslate>
                          </p>
                          <p className="text-slate-400">
                            {d.tenorDays} {t('days')} · {left === 0 ? t('matures today') : <>{t('matures in')} <NoTranslate>{left}</NoTranslate> {t('days')}</>}
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            if (window.confirm(t('Break this Deposito early? You lose all interest and pay a 1% penalty on the principal.'))) {
                              report(breakDeposito(d.id), t('Deposito broken.'));
                            }
                          }}
                          className="rounded-lg border border-rose-500/50 bg-rose-500/10 px-3 py-1.5 font-semibold text-rose-200 hover:bg-rose-500/20"
                          title={`${t('Penalty')}: ${formatIDR(getDepositoBreakPenalty(d.principal))}`}
                        >
                          {t('Break Early')} (<NoTranslate>−{Math.round(DEPOSITO_EARLY_BREAK_PENALTY * 100)}%</NoTranslate> {t('Fee')})
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Reksadana */}
            <div className="mt-3 rounded-lg border border-slate-800 bg-slate-950/40 p-3">
              <p className="text-xs font-semibold text-slate-200">{t('Reksadana (mutual funds)')}</p>
              <div className="mt-2 flex flex-wrap items-end gap-2 text-xs">
                <label className="flex flex-col gap-1 text-slate-400">
                  {t('Bank')}
                  <select value={fundBank} onChange={(e) => setFundBank(e.target.value)} className={fieldClass}>
                    {BANKS.map((b) => (
                      <option key={b.id} value={b.id} disabled={!isBankUnlocked(b, reputation)}>
                        {b.name}{isBankUnlocked(b, reputation) ? '' : ` (${b.minReputation}%+)`}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-slate-400">
                  {t('Fund')}
                  <select value={fundType} onChange={(e) => setFundType(e.target.value as ReksadanaFundType)} className={fieldClass}>
                    <option value="money_market">{t('Money Market Fund (Reksadana Pasar Uang)')}</option>
                    <option value="fixed_income" disabled={!tier.allowFixedIncomeFund}>
                      {t('Fixed Income Fund (Reksadana Pendapatan Tetap)')}{tier.allowFixedIncomeFund ? '' : ` (${t('CV or PT')})`}
                    </option>
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-slate-400">
                  {t('Amount (Rp)')}
                  <input
                    type="number"
                    min={MIN_INVESTMENT_IDR}
                    step={1_000_000}
                    value={fundAmount}
                    onChange={(e) => setFundAmount(Math.max(0, Number(e.target.value) || 0))}
                    className={`${fieldClass} w-36`}
                  />
                </label>
                <button
                  onClick={() => report(buyReksadana(fundBank, fundType, fundAmount), t('Fund units bought.'))}
                  className="rounded-lg bg-sky-600 px-3 py-1.5 font-semibold text-white hover:bg-sky-500"
                >
                  {t('Buy')}
                </button>
              </div>
              <p className="mt-2 text-[11px] text-slate-400">
                {t('Expected growth')}: {t('Pasar Uang')} ~<NoTranslate>{((getFundAnnualReturn('money_market', centralBankRate) + getFmFundBonus(financialManager)) * 100).toFixed(2)}%</NoTranslate> {t('a year, steady')}
                {tier.allowFixedIncomeFund && <> · {t('Pendapatan Tetap')} ~<NoTranslate>{((getFundAnnualReturn('fixed_income', centralBankRate) + getFmFundBonus(financialManager)) * 100).toFixed(2)}%</NoTranslate> {t('with ups and downs; dips a little when the base rate rises')}</>}. {t('Redemption settles T+1 (next day).')}
              </p>

              {holdings.length > 0 && (
                <ul className="mt-3 divide-y divide-slate-800 rounded-lg border border-slate-800">
                  {holdings.map((h) => {
                    const gain = h.currentValue - h.investedPrincipal;
                    return (
                      <li key={h.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs">
                        <div>
                          <p className="font-semibold text-slate-100">
                            {h.fundType === 'money_market' ? t('Money Market Fund (Reksadana Pasar Uang)') : t('Fixed Income Fund (Reksadana Pendapatan Tetap)')} · <NoTranslate>{getBank(h.bankId)?.name}</NoTranslate>
                          </p>
                          <p className="text-slate-400">
                            <NoTranslate>{formatIDR(h.currentValue)}</NoTranslate>{' '}
                            <NoTranslate className={gain >= 0 ? 'text-emerald-300' : 'text-rose-300'}>({gain >= 0 ? '+' : '−'}{formatIDR(Math.abs(gain))})</NoTranslate>
                          </p>
                        </div>
                        {h.pendingRedemptionDay !== undefined ? (
                          <span className="rounded-full bg-amber-500/15 px-2.5 py-1 font-semibold text-amber-300">
                            {t('T+1: settles day')} <NoTranslate>{h.pendingRedemptionDay}</NoTranslate>
                          </span>
                        ) : (
                          <button
                            onClick={() => report(redeemReksadana(h.id), t('Redemption requested: cash arrives tomorrow.'))}
                            className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-1.5 font-semibold text-slate-200 hover:bg-slate-700"
                          >
                            {t('Redeem (T+1)')}
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {legalEntity === 'pt' && (
              <p className="mt-3 text-[11px] text-slate-400">
                {t('PT obligations: monthly staff and pool overhead, yearly all-risk insurance (repair bills halved), and PPh Badan')} (<NoTranslate>{Math.round(PT_QUARTERLY_PPH_BADAN_RATE * 100)}%</NoTranslate> {t('of quarterly net profit')}) {pph.graduated ? t('is being charged now.') : <>{t('starts once yearly revenue reaches')} <NoTranslate>{formatIDR(PT_UMKM_REVENUE_THRESHOLD_IDR)}</NoTranslate> {t('or after 3 years as a PT.')} ({t('Revenue so far')}: <NoTranslate>{formatIDR(pph.revenue360)}</NoTranslate>)</>}
              </p>
            )}
          </section>
        );
      })()}

      {/* Vehicle taxes */}
      <section className={`rounded-xl border p-4 ${overdue.length > 0 ? 'border-rose-500/40 bg-rose-500/5' : 'border-slate-800 bg-slate-900/90'}`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-100">
              <ShieldAlert className={`h-4 w-4 ${overdue.length > 0 ? 'text-rose-400' : 'text-slate-400'}`} />
              {t('Vehicle taxes')}
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              {t('Annual tax for your whole fleet')}: <NoTranslate className="font-semibold text-slate-200">{formatIDR(annualTaxBill)}</NoTranslate>{' '}
              {t('a year, plus a plate renewal every 5 years.')}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold text-slate-100">{t('Auto-Pay Vehicle Taxes')}</p>
              <p className="text-[11px] text-slate-400">{autoPayTaxes ? t('Paid when due, if you have the cash') : t('You pay each one yourself')}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={autoPayTaxes}
              aria-label={t('Auto-Pay Vehicle Taxes')}
              onClick={() => setAutoPayTaxes(!autoPayTaxes)}
              className={`relative h-6 w-11 shrink-0 rounded-full transition ${autoPayTaxes ? 'bg-sky-600' : 'bg-slate-700'}`}
            >
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${autoPayTaxes ? 'left-[22px]' : 'left-0.5'}`} />
            </button>
          </div>
        </div>


        {pemutihanNow && (
          <div className="mt-3 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-100">
            <p className="font-semibold">
              {t('Tax Amnesty (Pemutihan Pajak)')}: {t(pemutihanNow.name)}
            </p>
            <p className="mt-0.5">
              {t('Late tax penalties and re-plating (mutasi) fees are waived today for idle cars with overdue tax, so you pay only the principal. Each car then waits 12 hours in the Samsat (vehicle registry office) queue.')}{' '}
              {pemutihanDaysLeft === 0 ? t('Ends today.') : <>{t('Ends in')} <NoTranslate>{pemutihanDaysLeft}</NoTranslate> {t('days.')}</>}
            </p>
          </div>
        )}

        {(() => {
          const electrified = fleet.flatMap((v, index) => {
            const spec = getCatalogItem(v.catalogId);
            return spec && getPowertrainType(spec) !== 'ice' ? [{ v, index, spec }] : [];
          });
          if (electrified.length === 0) return null;
          return (
            <div className="mt-3">
              <p className="text-xs font-semibold text-slate-300">{t('Hybrid & electric tax relief')}</p>
              <ul className="mt-1.5 max-h-56 divide-y divide-slate-800 overflow-y-auto rounded-lg border border-slate-800">
                {electrified.map(({ v, index, spec }) => (
                  <li key={v.uid} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs">
                    <p className="flex flex-wrap items-center gap-1.5 font-semibold text-slate-100">
                      <NoTranslate>{`${spec.brand} ${spec.model}`}</NoTranslate>
                      <PowertrainBadge spec={spec} />
                      <NoTranslate className="font-mono text-amber-300">{v.plateNumber}</NoTranslate>
                    </p>
                    <p className="text-slate-400">
                      {t('annual tax')} <NoTranslate className="font-semibold text-slate-200">{formatIDR(calculateAnnualTax(v, index, hqCityId, legalEntity))}</NoTranslate>
                    </p>
                    <PowertrainPerks spec={spec} className="w-full" />
                  </li>
                ))}
              </ul>
            </div>
          );
        })()}

        {overdue.length === 0 ? (
          <p className="mt-3 text-xs text-slate-500">{t('No vehicle tax is overdue.')}</p>
        ) : (
          <div className="mt-3 space-y-2">
            <p className="text-xs text-rose-200">
              {overdue.length} {overdue.length === 1 ? t('car has') : t('cars have')} {t('overdue tax')} (<NoTranslate>{formatIDR(overdueTotal)}</NoTranslate> {t('in total')}).{' '}
              {t('Police may stop these cars on a trip')} (~{Math.round(police * 100)}% {t('a day in your city')}): {t('a fine and −3 to −5 reputation. The late penalty grows 2% every 30 days, up to 24%.')}
            </p>
            <ul className="divide-y divide-slate-800 rounded-lg border border-slate-800">
              {overdue.map(({ v, due }) => {
                const spec = getCatalogItem(v.catalogId);
                return (
                  <li key={v.uid} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                    <div className="min-w-0 text-xs">
                      <p className="font-semibold text-slate-100">
                        <NoTranslate>{spec ? `${spec.brand} ${spec.model}` : ''}</NoTranslate>{' '}
                        {spec && <PowertrainBadge spec={spec} />}{' '}
                        <NoTranslate className="font-mono text-amber-300">{v.plateNumber}</NoTranslate>
                      </p>
                      <p className="text-slate-400">
                        {due.overdueDays} {t('days overdue')}
                        {due.annualDue && <> · {t('annual tax')} <NoTranslate>{formatIDR(due.annual)}</NoTranslate></>}
                        {due.plateDue && <> · {t('plate renewal')} <NoTranslate>{formatIDR(due.plate + due.mutasi)}</NoTranslate></>}
                        {due.amnesty && <> · <span className="font-semibold text-emerald-300">{t('Amnesty: penalty & re-plate fee waived')}</span></>}
                        {due.penalty > 0 && <> · {t('late penalty')} <NoTranslate>{formatIDR(due.penalty)}</NoTranslate> ({Math.round(due.penaltyPct * 100)}%)</>}
                        {v.status === 'rented' && <> · {t('on a trip')}</>}
                        {v.status === 'rented' && pemutihanNow && <> · {t('The amnesty needs the car idle')}</>}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        const res = payVehicleTax(v.uid);
                        setTaxMessage({
                          ok: res.ok,
                          text: res.ok ? `${t('Tax paid for')} ${v.plateNumber}: ${formatIDR(res.total ?? 0)}.` : (res.error ?? t('Could not pay the tax.')),
                        });
                      }}
                      disabled={cash < due.total}
                      className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
                    >
                      {t('Pay')} <NoTranslate>{formatIDR(due.total)}</NoTranslate>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>

      {/* Top Financial KPI Summary */}
      <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-100">
        <ReceiptText className="h-5 w-5 text-sky-400" />
        {t('Income & Outcome Flow')}
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="stub-card rounded-xl border border-slate-800 bg-slate-900/90 p-4">
          <p className="stub-head text-xs text-slate-400">{t('All-Time Total Income')}</p>
          <p className="stub-mono mt-1 text-xl font-bold text-emerald-400"><NoTranslate>{formatIDR(totalIncome)}</NoTranslate></p>
        </div>

        <div className="stub-card rounded-xl border border-slate-800 bg-slate-900/90 p-4">
          <p className="stub-head text-xs text-slate-400">{t('All-Time Total Expenses')}</p>
          <p className="stub-mono mt-1 text-xl font-bold text-rose-400"><NoTranslate>{formatIDR(totalExpense)}</NoTranslate></p>
        </div>

        <div className="stub-card rounded-xl border border-slate-800 bg-slate-900/90 p-4">
          <p className="stub-head text-xs text-slate-400">{t('All-Time Net')}</p>
          <p className={`stub-mono mt-1 text-xl font-bold ${totalNet >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            <NoTranslate>{totalNet > 0 ? '+' : ''}{formatIDR(totalNet)}</NoTranslate>
          </p>
        </div>

        <div className="stub-card rounded-xl border border-slate-800 bg-slate-900/90 p-4">
          <p className="stub-head text-xs text-slate-400">{t('Monthly Installment Obligation')}</p>
          <p className="stub-mono mt-1 text-xl font-bold text-amber-300">
            <NoTranslate>{formatIDR(monthlyDebtCommitment)}</NoTranslate>{' '}
            <span className="text-xs font-normal text-slate-400">/ 30d</span>
          </p>
        </div>
      </div>

      <CashflowFlow book={cashflow} currentDay={currentDay} timeframe={timeframe} onChange={setTimeframe} />

      {/* Bank Nusantara rate + working-capital credit lines */}
      <section data-tour="credit-lines" className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-100">
            <Landmark className="h-5 w-5 text-sky-400" />
            {t('Working-Capital Credit Lines')}
          </h2>
          <p className="text-xs text-slate-400">
            <NoTranslate>{CENTRAL_BANK.name}</NoTranslate> {t('base rate')}:{' '}
            <NoTranslate className="font-bold text-sky-300">{(centralBankRate * 100).toFixed(2)}%</NoTranslate> ·{' '}
            {t('next review on day')} <NoTranslate>{nextRateReviewDay(currentDay)}</NoTranslate>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
          {t('Tenor')}:
          {([12, 24, 36] as const).map((m) => (
            <button
              key={m}
              onClick={() => setWcTenor(m)}
              aria-pressed={wcTenor === m}
              className={`rounded-lg px-3 py-1 font-semibold ${wcTenor === m ? 'bg-sky-600 text-white' : 'border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
            >
              {m} {t('mo')}
            </button>
          ))}
          <span className="text-slate-500">
            {openLines} {t('credit lines open')}
          </span>
        </div>
        <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
          {BANKS.map((b) => {
            const unlocked = isBankUnlocked(b, reputation);
            const taken = cashLoans.some((l) => l.bankId === b.id);
            const rate = getWorkingCapitalRate(b, centralBankRate, getBackToBackDiscount(legalEntity, depositos, b.id));
            const monthly = Math.round(
              (b.maxCashLoan * (rate / 12)) / (1 - Math.pow(1 + rate / 12, -wcTenor))
            );
            return (
              <div key={b.id} className={`rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-xs ${unlocked ? '' : 'opacity-50'}`}>
                <div className="flex items-center justify-between">
                  <NoTranslate className="font-semibold text-slate-100">{b.name}</NoTranslate>
                  <NoTranslate className="font-bold text-sky-300">{(rate * 100).toFixed(2)}%</NoTranslate>
                </div>
                <p className="mt-0.5 text-slate-400">
                  {t('Limit')} <NoTranslate className="text-slate-200">{formatIDR(b.maxCashLoan)}</NoTranslate> · ~
                  <NoTranslate className="text-rose-300">{formatIDR(monthly)}</NoTranslate>/{t('mo')}
                </p>
                <button
                  disabled={!unlocked || taken}
                  onClick={() => report(takeWorkingCapitalLoan(b.id, wcTenor), t('Working-capital loan received.'))}
                  className="mt-2 w-full rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
                >
                  {taken
                    ? t('Already borrowed')
                    : unlocked
                      ? t('Borrow')
                      : `${t('Locked: needs reputation')} ${b.minReputation}%`}
                </button>
              </div>
            );
          })}
        </div>
        {loans.length + cashLoans.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-800 pt-3 text-xs">
            {confirmAll ? (
              <>
                <span className="text-amber-200">
                  {t('Settle every loan for')} <NoTranslate className="font-semibold">{formatIDR(payoffAllTotal)}</NoTranslate> (
                  {Math.round(EARLY_PAYOFF_FEE_RATE * 100)}% {t('fee included')})?
                </span>
                <button
                  onClick={() => {
                    report(payoffAllLoans(), t('All loans paid off.'));
                    setConfirmAll(false);
                  }}
                  className="rounded-lg bg-amber-500 px-3 py-1.5 font-semibold text-slate-950 hover:bg-amber-400"
                >
                  {t('Confirm')}
                </button>
                <button onClick={() => setConfirmAll(false)} className="rounded-lg border border-slate-600 px-3 py-1.5 text-slate-200 hover:bg-slate-800">
                  {t('Cancel')}
                </button>
              </>
            ) : (
              <button
                onClick={() => setConfirmAll(true)}
                disabled={cash < payoffAllTotal}
                className="rounded-lg border border-amber-500/50 bg-amber-500/10 px-3 py-1.5 font-semibold text-amber-200 hover:bg-amber-500/20 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {t('Pay Off All Loans')} · <NoTranslate>{formatIDR(payoffAllTotal)}</NoTranslate>
              </button>
            )}
          </div>
        )}
      </section>

      {/* Main Split: Active Loans & Transaction Ledger */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* ACTIVE VEHICLE LOANS */}
        <section className="space-y-3 lg:col-span-5">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-100">
            <CreditCard className="h-5 w-5 text-amber-400" />
            {t('Active Leasing Contracts (')}{loans.length})
          </h2>

          {loans.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 bg-slate-900/50 p-6 text-center text-xs text-slate-400">
              {t('No active installment loans. Financed vehicles from the Dealership will appear here.')}
            </div>
          ) : (
            <div className="space-y-3">
              {loans.map((loan) => {
                const vehicle = fleet.find((v) => v.uid === loan.vehicleUid);
                const spec = vehicle ? getCatalogItem(vehicle.catalogId) : undefined;
                const paidMonths = loan.tenorMonths - loan.monthsRemaining;
                const daysUntilDue = Math.max(0, loan.nextDueDay - currentDay);

                return (
                  <div
                    key={loan.id}
                    className="stub-card rounded-xl border border-slate-800 bg-slate-900/90 p-4 text-xs"
                  >
                    <div className="stub-head flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-slate-100">
                          <NoTranslate>{spec ? `${spec.brand} ${spec.model}` : loan.vehicleUid}</NoTranslate>
                        </p>
                        {vehicle && (
                          <span className="mt-0.5 inline-block rounded bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-amber-300">
                            {vehicle.plateNumber}
                          </span>
                        )}
                      </div>
                      <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 font-semibold text-amber-300">
                        {paidMonths}/{loan.tenorMonths}{' '}{t('mo paid')}
                      </span>
                    </div>

                    <div className="mt-3 space-y-1.5 border-t border-slate-800 pt-2.5">
                      <div className="flex justify-between">
                        <span className="text-slate-400">{t('Monthly Installment')}</span>
                        <span className="font-bold text-rose-300">
                          <NoTranslate>{formatIDR(loan.monthlyInstallment)}</NoTranslate>
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">{t('Remaining Tenor')}</span>
                        <span className="text-slate-200">{loan.monthsRemaining}{' '}{t('months')}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-400">
                        <span className="flex items-center gap-1">
                          <CalendarClock className="h-3.5 w-3.5 text-sky-400" />
                          {t('Next Auto-Debit')}
                        </span>
                        <span className="text-slate-200">
                          {formatGameDay(loan.nextDueDay)} ({t('in')} {formatUnit(daysUntilDue, 'd')})
                        </span>
                      </div>
                      {loan.bankId && (
                        <div className="flex justify-between">
                          <span className="text-slate-400">{t('Bank')}</span>
                          <NoTranslate className="text-slate-200">
                            {getBank(loan.bankId)?.name} · {(loan.annualInterestRate * 100).toFixed(2)}%
                          </NoTranslate>
                        </div>
                      )}
                    </div>
                    <PayoffButton loan={loan} cash={cash} t={t} onPay={() => report(payoffSingleLoan(loan.id, 'vehicle'), t('Loan paid off.'))} />
                  </div>
                );
              })}
            </div>
          )}

          {cashLoans.length > 0 && (
            <>
              <h3 className="pt-2 text-sm font-semibold text-slate-200">
                {t('Working-capital loans')} ({cashLoans.length})
              </h3>
              {cashLoans.map((loan) => (
                <div key={loan.id} className="stub-card rounded-xl border border-slate-800 bg-slate-900/90 p-4 text-xs">
                  <div className="stub-head flex items-center justify-between">
                    <NoTranslate className="text-sm font-bold text-slate-100">{getBank(loan.bankId)?.name}</NoTranslate>
                    <NoTranslate className="font-semibold text-sky-300">{(loan.annualInterestRate * 100).toFixed(2)}%</NoTranslate>
                  </div>
                  <div className="stub-mono mt-2 space-y-1.5 border-t border-slate-800 pt-2.5">
                    <div className="flex justify-between">
                      <span className="text-slate-400">{t('Monthly Installment')}</span>
                      <NoTranslate className="font-bold text-rose-300">{formatIDR(loan.monthlyInstallment)}</NoTranslate>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">{t('Still owed')}</span>
                      <NoTranslate className="text-slate-200">{formatIDR(loan.remainingPrincipal)}</NoTranslate>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">{t('Remaining Tenor')}</span>
                      <span className="text-slate-200">
                        {loan.monthsRemaining} {t('months')}
                      </span>
                    </div>
                  </div>
                  <PayoffButton loan={loan} cash={cash} t={t} onPay={() => report(payoffSingleLoan(loan.id, 'cash'), t('Loan paid off.'))} />
                </div>
              ))}
            </>
          )}
        </section>

        {/* TRANSACTION LEDGER */}
        <section className="space-y-3 lg:col-span-7">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-100">
            <ReceiptText className="h-5 w-5 text-sky-400" />
            {t('Cashflow Ledger (')}{shownLedger.length})
          </h2>
          <div role="group" aria-label={t('Ledger range')} className="inline-flex gap-1 rounded-lg bg-slate-950 p-1">
            {(['all', 'period'] as const).map((scope) => (
              <button
                key={scope}
                type="button"
                aria-pressed={ledgerScope === scope}
                onClick={() => setLedgerScope(scope)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold ${ledgerScope === scope ? 'bg-sky-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
              >
                {t(scope === 'all' ? 'All History' : 'Selected Period')}
              </button>
            ))}
          </div>
          {tableFallsShort && (
            <p className="text-[11px] text-slate-500">{t('The table keeps only the latest transactions. The period totals above include the older ones too.')}</p>
          )}

          {shownLedger.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 bg-slate-900/50 p-6 text-center text-xs text-slate-400">
              {ledger.length === 0 ? t('No financial transactions recorded yet.') : t('No transactions in this period.')}
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/90">
              <div className="max-h-[460px] overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-slate-950 text-[11px] uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-4 py-2.5">{t('Date')}</th>
                      <th className="px-4 py-2.5">{t('Category')}</th>
                      <th className="px-4 py-2.5">{t('Description')}</th>
                      <th className="px-4 py-2.5 text-right">{t('Amount')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {shownLedger.map((entry) => (
                      <tr key={entry.id} className="hover:bg-slate-800/40">
                        <td className="whitespace-nowrap px-4 py-2.5 font-mono text-slate-400">
                          {formatGameDay(entry.day)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5">
                          <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] font-medium uppercase text-slate-300">
                            {t(entry.category.replace('_', ' '))}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-slate-200">{t(entry.description)}</td>
                        <td
                          className={`whitespace-nowrap px-4 py-2.5 text-right font-semibold ${
                            entry.type === 'income' ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          <span className="inline-flex items-center gap-1">
                            {entry.type === 'income' ? (
                              <ArrowDownLeft className="h-3.5 w-3.5" />
                            ) : (
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            )}
                            {entry.type === 'income' ? '+' : '-'}
                            {formatIDR(entry.amount)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

interface PayoffButtonProps {
  loan: Parameters<typeof getEarlyPayoffQuote>[0];
  cash: number;
  t: (s: string) => string;
  onPay: () => void;
}

/** "Early Payoff" with the exact bill (owed + 2% fee) on it */
const PayoffButton: React.FC<PayoffButtonProps> = ({ loan, cash, t, onPay }) => {
  const q = getEarlyPayoffQuote(loan);
  return (
    <button
      onClick={onPay}
      disabled={cash < q.total}
      title={`${t('Still owed')} ${formatIDR(q.remaining)} + ${Math.round(EARLY_PAYOFF_FEE_RATE * 100)}% ${t('fee')} ${formatIDR(q.fee)}`}
      className="mt-3 w-full rounded-lg border border-amber-500/50 bg-amber-500/10 px-3 py-1.5 font-semibold text-amber-200 hover:bg-amber-500/20 disabled:cursor-not-allowed disabled:opacity-40"
    >
      {t('Early Payoff')} · <NoTranslate>{formatIDR(q.total)}</NoTranslate>
    </button>
  );
};

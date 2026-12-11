import React, { useState, useMemo, useEffect } from 'react';
import { Landmark, ChevronDown, ChevronUp, Calculator, CheckCircle2 } from 'lucide-react';
import { calculateLoanBreakdown } from '../data/solarData';

interface LoanEmiSectionProps {
  projectCost: number;
  subsidyAmount: number;
  systemSizeKw: number;
  monthlySavingsRs: number;
  defaultOpen?: boolean;
}

export default function LoanEmiSection({
  projectCost,
  subsidyAmount,
  systemSizeKw,
  monthlySavingsRs,
  defaultOpen = false
}: LoanEmiSectionProps) {
  const [isOpen, setIsOpen] = useState<boolean>(defaultOpen);
  const [marginPercent, setMarginPercent] = useState<number>(10);
  const [tenureYears, setTenureYears] = useState<number>(5);
  const [showSchedule, setShowSchedule] = useState<boolean>(defaultOpen);

  // SBI Surya Ghar default slab: 6.00% up to ₹2L loan (~<=3kW), 8.15% above ₹2L
  const recommendedRate = useMemo(() => {
    const tentativeLoan = projectCost * (1 - marginPercent / 100);
    return tentativeLoan <= 200000 ? 6.0 : 8.15;
  }, [projectCost, marginPercent]);

  const [interestRate, setInterestRate] = useState<number>(recommendedRate);
  const [rateManuallyEdited, setRateManuallyEdited] = useState<boolean>(false);

  useEffect(() => {
    if (!rateManuallyEdited) {
      setInterestRate(recommendedRate);
    }
  }, [recommendedRate, rateManuallyEdited]);

  const loan = useMemo(
    () => calculateLoanBreakdown(projectCost, subsidyAmount, interestRate, tenureYears, marginPercent),
    [projectCost, subsidyAmount, interestRate, tenureYears, marginPercent]
  );

  const monthlySurplus = monthlySavingsRs - loan.postSubsidyMonthlyEmi;

  if (!isOpen) {
    return (
      <div className="mt-4">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="w-full py-3 px-4 rounded-xl bg-blue-50 hover:bg-blue-100/80 border border-blue-200 text-blue-900 font-semibold text-xs sm:text-sm flex items-center justify-between transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Landmark className="w-4 h-4 text-blue-700 shrink-0" />
            <span>Customize SBI Surya Ghar Loan EMI, Tenure (3–10 Yrs) &amp; Amortization Schedule</span>
          </span>
          <ChevronDown className="w-4 h-4 text-blue-700 shrink-0" />
        </button>
      </div>
    );
  }

  return (
    <div className="mt-6 bg-blue-50/50 rounded-2xl p-4 sm:p-6 border border-blue-200/80">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5 pb-3 border-b border-blue-200/60">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-blue-100 text-blue-700 rounded-xl shrink-0">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              SBI Surya Ghar Solar Loan &amp; EMI Planner ({systemSizeKw} kW)
            </h3>
            <p className="text-xs text-slate-600">
              Collateral-free loan up to 10 years with zero prepayment penalty on DBT subsidy adjustment.
            </p>
          </div>
        </div>
        {!defaultOpen && (
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="text-xs text-blue-700 hover:text-blue-900 font-semibold flex items-center gap-1 self-start sm:self-center cursor-pointer"
          >
            <span>Hide</span>
            <ChevronUp className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Controls Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {/* Margin Money / Down Payment */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/80">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold text-slate-700 uppercase">Margin Money</span>
            <span className="text-sm font-extrabold text-blue-800">{marginPercent}% (₹{loan.marginMoney.toLocaleString('en-IN')})</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {[0, 10, 20].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMarginPercent(m)}
                className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  marginPercent === m
                    ? 'bg-blue-700 text-white border-blue-700 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {m}%{m === 10 ? ' SBI' : ''}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-slate-500 mt-2">
            SBI finances 90% cost (min 10% homeowner margin).
          </p>
        </div>

        {/* Interest Rate */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/80">
          <div className="flex justify-between items-center mb-2">
            <label htmlFor="loan-rate-slider" className="text-xs font-bold text-slate-700 uppercase">
              Interest Rate
            </label>
            <span className="text-sm font-extrabold text-blue-800">{interestRate.toFixed(2)}% p.a.</span>
          </div>
          <input
            id="loan-rate-slider"
            type="range"
            min="5.5"
            max="12.0"
            step="0.05"
            value={interestRate}
            onChange={(e) => {
              setRateManuallyEdited(true);
              setInterestRate(Number(e.target.value));
            }}
            className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-700 touch-pan-y mb-2"
          />
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: '6.00% (≤₹2L)', val: 6.0 },
              { label: '7.00% PSU', val: 7.0 },
              { label: '8.15% (>₹2L)', val: 8.15 }
            ].map((preset) => (
              <button
                key={preset.val}
                type="button"
                onClick={() => {
                  setRateManuallyEdited(preset.val !== recommendedRate);
                  setInterestRate(preset.val);
                }}
                className={`text-[11px] px-2 py-1 rounded-md border font-medium cursor-pointer ${
                  Math.abs(interestRate - preset.val) < 0.01
                    ? 'bg-blue-50 border-blue-500 text-blue-800 font-bold'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Loan Tenure */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/80">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold text-slate-700 uppercase">Repayment Tenure</span>
            <span className="text-sm font-extrabold text-blue-800">{tenureYears} Years ({tenureYears * 12} mo)</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {[3, 5, 7, 10].map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => setTenureYears(yr)}
                className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  tenureYears === yr
                    ? 'bg-blue-700 text-white border-blue-700 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {yr} Yr
              </button>
            ))}
          </div>
          <p className="text-[11px] text-slate-500 mt-2">
            Includes up to 6-month initial moratorium period.
          </p>
        </div>
      </div>

      {/* Loan Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <div className="bg-white p-3.5 rounded-xl border border-slate-200">
          <span className="text-[11px] text-slate-500 block">Bank Loan (90% LTV)</span>
          <span className="text-lg font-extrabold text-slate-900">₹{loan.loanAmount.toLocaleString('en-IN')}</span>
          <span className="text-[11px] text-slate-500 block mt-0.5">Initial EMI: ₹{loan.initialMonthlyEmi.toLocaleString('en-IN')}/mo</span>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-emerald-200">
          <span className="text-[11px] text-emerald-700 font-semibold block">Net Loan (After Subsidy)</span>
          <span className="text-lg font-extrabold text-emerald-700">₹{loan.netLoanAfterSubsidy.toLocaleString('en-IN')}</span>
          <span className="text-[11px] text-slate-500 block mt-0.5">DBT Subsidy: -₹{subsidyAmount.toLocaleString('en-IN')}</span>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-blue-200">
          <span className="text-[11px] text-blue-800 font-semibold block">Post-Subsidy Monthly EMI</span>
          <span className="text-lg font-extrabold text-blue-900">₹{loan.postSubsidyMonthlyEmi.toLocaleString('en-IN')}/mo</span>
          <span className="text-[11px] text-slate-500 block mt-0.5">Interest: ₹{loan.totalInterestPayable.toLocaleString('en-IN')}</span>
        </div>

        <div className={`p-3.5 rounded-xl border ${monthlySurplus >= 0 ? 'bg-emerald-50 border-emerald-300' : 'bg-amber-50 border-amber-200'}`}>
          <span className="text-[11px] font-semibold text-slate-700 block">Bill Savings vs EMI</span>
          <span className={`text-lg font-extrabold ${monthlySurplus >= 0 ? 'text-emerald-700' : 'text-amber-700'}`}>
            {monthlySurplus >= 0 ? `+₹${monthlySurplus.toLocaleString('en-IN')}/mo` : `-₹${Math.abs(monthlySurplus).toLocaleString('en-IN')}/mo`}
          </span>
          <span className="text-[11px] text-slate-600 block mt-0.5">
            {monthlySurplus >= 0 ? 'Net cash profit every month!' : 'Lower EMI via longer tenure'}
          </span>
        </div>
      </div>

      {/* Zero Prepayment & Schedule Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
        <div className="flex items-center gap-1.5 text-emerald-800 font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Nil Processing Fee &amp; Zero Prepayment Penalty on SBI JanSamarth portal</span>
        </div>

        <button
          type="button"
          onClick={() => setShowSchedule(!showSchedule)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-blue-200 text-blue-800 font-semibold hover:bg-blue-50 cursor-pointer self-start sm:self-center"
        >
          <Calculator className="w-3.5 h-3.5" />
          <span>{showSchedule ? 'Hide Repayment Schedule' : 'View Year-by-Year Repayment Schedule'}</span>
        </button>
      </div>

      {/* Yearly Amortization Schedule Table */}
      {showSchedule && loan.yearlySchedule.length > 0 && (
        <div className="mt-4 bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800">
              Yearly Repayment Schedule (Post-Subsidy Principal: ₹{loan.netLoanAfterSubsidy.toLocaleString('en-IN')} @ {interestRate.toFixed(2)}%)
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <th className="py-2 px-3 font-semibold">Year</th>
                  <th className="py-2 px-3 font-semibold">Opening Balance</th>
                  <th className="py-2 px-3 font-semibold">Principal Paid</th>
                  <th className="py-2 px-3 font-semibold">Interest Paid</th>
                  <th className="py-2 px-3 font-semibold">Closing Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {loan.yearlySchedule.map((row) => (
                  <tr key={row.year} className="hover:bg-slate-50">
                    <td className="py-2 px-3 font-bold text-slate-900">Year {row.year}</td>
                    <td className="py-2 px-3">₹{row.openingBalance.toLocaleString('en-IN')}</td>
                    <td className="py-2 px-3 text-emerald-700 font-medium">₹{row.principalPaid.toLocaleString('en-IN')}</td>
                    <td className="py-2 px-3 text-amber-700">₹{row.interestPaid.toLocaleString('en-IN')}</td>
                    <td className="py-2 px-3 font-semibold text-slate-900">₹{row.closingBalance.toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

import Decimal from 'decimal.js';

/**
 * Financial Engine module for processing user inputs and generating 60-month projections.
 * 
 * Rules:
 * - Uses pure deterministic math (Decimal.js for float precision).
 * - All percentages should be provided as decimals (e.g., 5% = 0.05).
 */

class FinancialEngine {
  /**
   * Generates a 60-month financial projection.
   *
   * @param {Object} inputs 
   * @param {number} inputs.startingMonthlyRevenue
   * @param {number} inputs.monthlyGrowthRate (e.g., 0.05 for 5%)
   * @param {number} inputs.netProfitMargin (e.g., 0.20 for 20%)
   * @param {number} inputs.fixedAssets
   * @param {number} inputs.fundRaise
   * @param {number} [inputs.forecastingPeriod=60] Default 60 months
   * @returns {Object} { monthlyData, metrics }
   */
  static generateProjection(inputs) {
    const period = inputs.forecastingPeriod || 60;
    
    // Core inputs as Decimal
    const initialRevenue = new Decimal(inputs.startingMonthlyRevenue);
    const growthRate = new Decimal(inputs.monthlyGrowthRate);
    const profitMargin = new Decimal(inputs.netProfitMargin);
    const fixedAssets = new Decimal(inputs.fixedAssets);
    const fundRaise = new Decimal(inputs.fundRaise);

    const monthlyData = [];
    
    let currentRevenue = initialRevenue;
    let cumulativeCash = fundRaise.minus(fixedAssets); // Starting cash position M0 equivalent
    let cumulativeNetProfit = new Decimal(0);
    let breakEvenMonth = null;
    let cumulativeRevenue = new Decimal(0);

    for (let month = 1; month <= period; month++) {
      // 1. Compounding Revenue
      if (month > 1) {
        currentRevenue = currentRevenue.times(new Decimal(1).plus(growthRate));
      }
      
      // 2. Income Statement Generation
      // For simplicity in this model: Net Income = Revenue * Net Profit Margin
      // COGS + Operating Expenses = Revenue - Net Income
      // Let's assume a split or just calculate Net Income and derive expenses
      const netIncome = currentRevenue.times(profitMargin);
      const totalExpenses = currentRevenue.minus(netIncome);
      
      // Let's arbitrarily split expenses 40% COGS, 60% Opex for realistic look when exporting. (Or derived from industry, but hardcoded for now)
      const cogs = totalExpenses.times(0.4);
      const operatingExpenses = totalExpenses.times(0.6);

      // 3. Cash Flow
      // Operating Cash Flow approx equals Net Income in simple models without working capital changes
      const operatingCashFlow = netIncome; 
      
      cumulativeCash = cumulativeCash.plus(operatingCashFlow);
      cumulativeNetProfit = cumulativeNetProfit.plus(netIncome);
      cumulativeRevenue = cumulativeRevenue.plus(currentRevenue);

      // Check break-even (when cumulative net profit > fixedAssets, or just when cash is positive if funding wasn't enough)
      // Standard Break-even time usually refers to when cumulative operating profit pays off initial investment
      if (breakEvenMonth === null && cumulativeNetProfit.greaterThanOrEqualTo(fixedAssets)) {
        breakEvenMonth = month;
      }

      monthlyData.push({
        month,
        revenue: currentRevenue.toNumber(),
        cogs: cogs.toNumber(),
        operatingExpenses: operatingExpenses.toNumber(),
        netIncome: netIncome.toNumber(),
        operatingCashFlow: operatingCashFlow.toNumber(),
        cumulativeCash: cumulativeCash.toNumber(),
      });
    }

    // 4. Calculate Final Metrics
    // 5-Year (or end of period) ROI = (Cumulative Net Profit / Initial Investment) * 100
    // Initial Investment = Fixed Assets (CapEx) + Any initial cash burn (simplifying here)
    let fiveYearROI = 0;
    if (fixedAssets.greaterThan(0)) {
      fiveYearROI = cumulativeNetProfit.dividedBy(fixedAssets).times(100).toNumber();
    } else if (fundRaise.greaterThan(0)){
       fiveYearROI = cumulativeNetProfit.dividedBy(fundRaise).times(100).toNumber();
    } else {
       // Infinite ROI if no investment
       fiveYearROI = cumulativeNetProfit.greaterThan(0) ? 9999 : 0; 
    }

    return {
      monthlyData,
      metrics: {
        breakEvenMonth: breakEvenMonth, // Can be null if never breaks even
        fiveYearROI: Number(fiveYearROI.toFixed(2)),
        cumulativeNetProfit: Number(cumulativeNetProfit.toFixed(2))
      }
    };
  }
}

export default FinancialEngine;

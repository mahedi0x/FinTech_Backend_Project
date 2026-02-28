import mongoose from 'mongoose';

const projectionSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  // The 7 Core Inputs
  inputs: {
    industry: { type: String, required: true },
    forecastingPeriod: { type: Number, required: true, default: 60 }, // Months
    startingMonthlyRevenue: { type: Number, required: true },
    monthlyGrowthRate: { type: Number, required: true }, // Percentage (e.g., 0.05 for 5%)
    netProfitMargin: { type: Number, required: true }, // Percentage
    fixedAssets: { type: Number, required: true, default: 0 },
    fundRaise: { type: Number, required: true, default: 0 },
  },
  // The 60-month calculated array
  monthlyData: [{
    month: { type: Number },
    revenue: { type: Number },
    cogs: { type: Number },
    operatingExpenses: { type: Number },
    netIncome: { type: Number },
    operatingCashFlow: { type: Number },
    cumulativeCash: { type: Number },
  }],
  // Summary Metrics
  metrics: {
    breakEvenMonth: { type: Number },
    fiveYearROI: { type: Number },
    cumulativeNetProfit: { type: Number }
  },
  aiInsights: {
    type: String,
    default: null
  }
}, { timestamps: true });

export const Projection = mongoose.model('Projection', projectionSchema);

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const APP_CONFIG = {
  DEFAULT_PROCUREMENT_DAYS: 7,
  CURRENCY: 'USD',
  CATEGORIES: [
    'Engine',
    'Brakes',
    'Suspension',
    'Electrical',
    'Transmission',
    'Body',
    'Tires',
    'Other'
  ]
};

export const JIT_FORMULA = {
  calculateThreshold: (avgWeeklySales: number, procurementDays: number) => {
    // Threshold = (Avg. Weekly Sales) * (Procurement Days / 7)
    // Adjusted from days because formula implies it's relative to sales frequency
    return Math.ceil(avgWeeklySales * (procurementDays / 7));
  }
};

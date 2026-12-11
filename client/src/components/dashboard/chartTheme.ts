// Shared chart styling. Single-series charts use one brand hue; text, grid
// and axes stay in neutral tones so the data is what stands out.
export const chartColors = {
  series: '#4f46e5', // indigo-600, the app's brand colour
  grid: '#e2e8f0', // slate-200
  axisText: '#64748b', // slate-500
  cursor: '#f1f5f9', // slate-100
};

export const axisTick = { fill: chartColors.axisText, fontSize: 12 };

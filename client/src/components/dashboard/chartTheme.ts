// Chart colours come from the CSS theme tokens in index.css, so charts
// switch to their dark-mode steps automatically with the rest of the app.
// Single-series charts use one brand hue; text, grid and axes stay neutral.
export const chartColors = {
  series: 'var(--chart-series)',
  grid: 'var(--chart-grid)',
  axisText: 'var(--fg-subtle)',
  label: 'var(--fg-muted)',
  cursor: 'var(--chart-cursor)',
};

export const axisTick = { fill: chartColors.axisText, fontSize: 12 };

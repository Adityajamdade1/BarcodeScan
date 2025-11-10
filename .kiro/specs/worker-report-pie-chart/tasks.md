# Implementation Plan

- [ ] 1. Add pie chart visualization to DailyReport component
  - Define color palette array with 10 distinct colors
  - Transform productBreakdown data to recharts format (name, value, quantity)
  - Limit data to top 10 products by revenue if more than 10 exist
  - Add chart section with title "Sales Distribution" above product breakdown table
  - Render PieChart with ResponsiveContainer (height 400px)
  - Configure Pie component with inner radius 60, outer radius 80, padding angle 2
  - Map colors to pie slices using Cell components
  - Add conditional rendering to show chart only when productBreakdown has data
  - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.2, 2.3, 2.5_

- [ ] 2. Implement custom tooltip for pie chart
  - Create CustomTooltip component function
  - Display product name as tooltip label
  - Show quantity sold with "units" suffix
  - Show revenue with ₹ symbol and 2 decimal places
  - Add tooltip to Pie component with content={<CustomTooltip />}
  - _Requirements: 1.5_

- [ ] 3. Add legend with percentage calculation
  - Create custom renderLegend function
  - Calculate total revenue from all chart data
  - Calculate percentage for each product (value/total * 100)
  - Format legend items as "Product Name (XX.X%)"
  - Add Legend component to PieChart with content={renderLegend}
  - Position legend on right side
  - _Requirements: 1.4, 2.1_

- [ ] 4. Add CSS styling for chart section
  - Add .chart-section class with white background, border radius, padding, box shadow
  - Add .chart-title class for section heading
  - Add .custom-tooltip class with dark background, white text, border radius
  - Add .tooltip-label and .tooltip-value classes for tooltip content
  - Add .pie-legend class for legend list styling
  - Add mobile responsive styles for screens ≤ 768px (smaller fonts, adjusted padding)
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

- [ ] 5. Test pie chart functionality
  - Test with date that has sales data (verify chart displays)
  - Test with date that has no sales (verify chart is hidden)
  - Test with single product (verify 100% slice)
  - Test with multiple products (verify distinct colors and percentages)
  - Test with more than 10 products (verify only top 10 shown)
  - Test tooltip hover interaction (verify product details display)
  - Test on desktop, tablet, and mobile screen sizes
  - _Requirements: 1.1, 2.3, 2.4, 2.5, 3.1, 3.4_

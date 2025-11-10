# Design Document: Worker Report Pie Chart

## Overview

This design adds a pie chart visualization to the daily report page for workers. The chart will display product sales breakdown using the existing recharts library that's already imported in the component. The implementation will be minimal and focused on enhancing the visual representation of sales data.

## Architecture

### Current State
- DailyReport component already imports recharts components (PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip)
- Report data includes `productBreakdown` array with product names, quantities, and revenue
- Product breakdown is currently displayed only as a table

### New State
- Add pie chart visualization above the product breakdown table
- Use existing recharts components to render the chart
- Display chart only when sales data exists
- Maintain existing table view for detailed information

## Components and Interfaces

### 1. DailyReport Component Updates

**Location:** `client/src/components/Reports/DailyReport.jsx`

**Changes:**
- Add pie chart rendering section between summary and product breakdown table
- Create color palette for pie slices
- Format data for recharts consumption
- Add conditional rendering based on data availability

**Data Transformation:**
```javascript
// Transform productBreakdown to recharts format
const chartData = report.productBreakdown.map(item => ({
  name: item.productName,
  value: item.revenue,
  quantity: item.quantitySold
}));
```

**Color Palette:**
```javascript
const COLORS = [
  '#0088FE', '#00C49F', '#FFBB28', '#FF8042', 
  '#8884D8', '#82CA9D', '#FFC658', '#FF6B9D',
  '#C084FC', '#34D399'
];
```

### 2. Chart Configuration

**Chart Properties:**
- Width: 100% (responsive)
- Height: 400px
- Inner radius: 60 (donut style for better readability)
- Outer radius: 80
- Padding angle: 2 (small gap between slices)

**Tooltip Configuration:**
- Display product name
- Show quantity sold
- Show revenue amount
- Format currency with ₹ symbol

**Legend Configuration:**
- Position: right (desktop), bottom (mobile)
- Format: product name with percentage
- Icon type: circle

### 3. Responsive Design

**Desktop (> 768px):**
- Chart and legend side by side
- Chart takes 70% width, legend 30%
- Height: 400px

**Mobile (≤ 768px):**
- Chart full width
- Legend below chart
- Height: 300px
- Smaller font sizes

## Data Models

### Chart Data Format

```javascript
[
  {
    name: "Product Name",
    value: 1500.00,      // Revenue (used for slice size)
    quantity: 25         // Quantity sold (shown in tooltip)
  },
  // ... more products
]
```

### Tooltip Data Format

```javascript
{
  name: "Product Name",
  value: 1500.00,
  quantity: 25,
  payload: {
    name: "Product Name",
    value: 1500.00,
    quantity: 25
  }
}
```

## Error Handling

### No Data Scenarios
- **No sales for date:** Hide pie chart, show existing "No sales" message
- **Empty product breakdown:** Hide pie chart section entirely
- **Single product:** Still show pie chart (will be 100% one color)

### Chart Rendering Errors
- Wrap chart in error boundary (optional)
- If chart fails to render, table still displays
- Log errors to console for debugging

## UI/UX Design

### Chart Section Layout

```
┌─────────────────────────────────────────────┐
│  Summary for 11/09/2025                     │
├─────────────────────────────────────────────┤
│  [Total Sales] [Total Revenue] [Products]   │
├─────────────────────────────────────────────┤
│                                             │
│  Sales Distribution                         │
│  ┌──────────────────┬──────────────────┐   │
│  │                  │  Legend:         │   │
│  │   Pie Chart      │  ● Product 1 40% │   │
│  │                  │  ● Product 2 35% │   │
│  │                  │  ● Product 3 25% │   │
│  └──────────────────┴──────────────────┘   │
│                                             │
├─────────────────────────────────────────────┤
│  Product Breakdown (Table)                  │
│  [Existing table remains unchanged]         │
└─────────────────────────────────────────────┘
```

### Visual Styling

**Chart Container:**
- Background: white
- Border radius: 8px
- Padding: 20px
- Box shadow: subtle
- Margin bottom: 20px

**Chart Title:**
- Font size: 18px
- Font weight: 600
- Color: #333
- Margin bottom: 15px

**Tooltip:**
- Background: rgba(0, 0, 0, 0.8)
- Color: white
- Border radius: 4px
- Padding: 10px
- Font size: 14px

## Implementation Details

### Custom Tooltip Component

```javascript
const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className="custom-tooltip">
        <p className="tooltip-label">{data.name}</p>
        <p className="tooltip-value">Quantity: {data.payload.quantity} units</p>
        <p className="tooltip-value">Revenue: ₹{data.value.toFixed(2)}</p>
      </div>
    );
  }
  return null;
};
```

### Percentage Calculation for Legend

```javascript
const total = chartData.reduce((sum, item) => sum + item.value, 0);
const renderLegend = (props) => {
  const { payload } = props;
  return (
    <ul className="pie-legend">
      {payload.map((entry, index) => {
        const percentage = ((entry.payload.value / total) * 100).toFixed(1);
        return (
          <li key={`item-${index}`}>
            <span style={{ color: entry.color }}>●</span>
            {entry.value} ({percentage}%)
          </li>
        );
      })}
    </ul>
  );
};
```

### Limiting to Top 10 Products

```javascript
// If more than 10 products, show only top 10 by revenue
const topProducts = report.productBreakdown
  .sort((a, b) => b.revenue - a.revenue)
  .slice(0, 10);

const chartData = topProducts.map(item => ({
  name: item.productName,
  value: item.revenue,
  quantity: item.quantitySold
}));
```

## CSS Styling

### New CSS Classes

**Location:** `client/src/components/Reports/Reports.css`

```css
.chart-section {
  background: white;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.chart-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 15px;
}

.custom-tooltip {
  background: rgba(0, 0, 0, 0.8);
  color: white;
  border-radius: 4px;
  padding: 10px;
  font-size: 14px;
}

.tooltip-label {
  font-weight: 600;
  margin-bottom: 5px;
}

.tooltip-value {
  margin: 3px 0;
  font-size: 13px;
}

.pie-legend {
  list-style: none;
  padding: 0;
  margin: 0;
}

.pie-legend li {
  margin: 8px 0;
  font-size: 14px;
}

.pie-legend span {
  margin-right: 8px;
  font-size: 18px;
}

/* Mobile responsive */
@media (max-width: 768px) {
  .chart-section {
    padding: 15px;
  }
  
  .chart-title {
    font-size: 16px;
  }
  
  .pie-legend li {
    font-size: 12px;
  }
}
```

## Testing Strategy

### Manual Testing
1. **With Sales Data:**
   - Login as worker
   - Navigate to daily report
   - Select date with sales
   - Verify pie chart displays correctly
   - Hover over slices to check tooltips
   - Check legend shows percentages

2. **Without Sales Data:**
   - Select date with no sales
   - Verify pie chart is hidden
   - Verify "No sales" message displays

3. **Multiple Products:**
   - Select date with 5+ products
   - Verify all products show in chart
   - Verify colors are distinct
   - Verify percentages add up to 100%

4. **Single Product:**
   - Select date with only 1 product sold
   - Verify chart shows single slice
   - Verify 100% in legend

5. **Responsive Design:**
   - Test on desktop (1920x1080)
   - Test on tablet (768x1024)
   - Test on mobile (375x667)
   - Verify chart adapts to screen size

### Browser Testing
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Performance Considerations

- Recharts library already loaded (no additional bundle size)
- Chart renders only when data exists
- Limit to top 10 products prevents overcrowding
- Use React.memo if re-rendering becomes an issue
- Tooltip renders on demand (hover)

## Accessibility

- Chart has semantic HTML structure
- Legend provides text alternative to visual data
- Table view remains for screen readers
- Color contrast meets WCAG AA standards
- Tooltip information available via keyboard navigation

## Browser Compatibility

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Recharts supports IE11+ (if needed)
- SVG-based rendering (widely supported)
- Responsive design works on all screen sizes

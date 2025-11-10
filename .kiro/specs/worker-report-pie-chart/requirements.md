# Requirements Document

## Introduction

This feature adds a visual pie chart to the worker's daily report page to display product sales breakdown. The pie chart will help workers quickly understand which products they sold the most during the selected date.

## Glossary

- **System**: The inventory management application
- **Worker**: A user with the 'worker' role who can create sales and view their own reports
- **Daily Report Page**: The page at `/reports/daily` that shows sales data for a selected date
- **Pie Chart**: A circular statistical graphic divided into slices to illustrate numerical proportion
- **Product Breakdown**: The distribution of sales across different products showing quantity and revenue per product

## Requirements

### Requirement 1

**User Story:** As a worker, I want to see a pie chart on my daily report page, so that I can quickly visualize which products I sold the most.

#### Acceptance Criteria

1. WHEN a worker views the daily report page, THE System SHALL display a pie chart showing product sales breakdown
2. THE System SHALL render the pie chart using the existing product breakdown data from the report
3. THE System SHALL display each product as a colored slice in the pie chart
4. THE System SHALL show the product name and percentage in the pie chart legend
5. WHEN hovering over a pie slice, THE System SHALL display a tooltip with product name, quantity sold, and revenue

### Requirement 2

**User Story:** As a worker, I want the pie chart to show meaningful data, so that I can understand my sales distribution at a glance.

#### Acceptance Criteria

1. THE System SHALL calculate the percentage of each product based on total revenue
2. THE System SHALL use distinct colors for each product slice
3. THE System SHALL display the pie chart only when there are sales for the selected date
4. WHEN there are no sales, THE System SHALL hide the pie chart and show the "No sales" message
5. THE System SHALL limit the pie chart to show the top 10 products if more than 10 products were sold

### Requirement 3

**User Story:** As a worker, I want the pie chart to be responsive and visually appealing, so that I can view it on different devices.

#### Acceptance Criteria

1. THE System SHALL render the pie chart in a responsive container that adapts to screen size
2. THE System SHALL position the pie chart above the product breakdown table
3. THE System SHALL use a color palette that is visually distinct and accessible
4. THE System SHALL display the legend on the right side of the pie chart on desktop and below on mobile
5. THE System SHALL ensure the pie chart loads smoothly without blocking other page content

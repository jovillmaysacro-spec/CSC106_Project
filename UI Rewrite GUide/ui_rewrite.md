# BoardEase UI Rewrite Guide

## Recommended Approach

Use a frontend-only rewrite:

- Change shared styles in `css/style.css`.
- Change reusable sidebar/topbar markup in `js/ui-helpers.js`.
- Change page structure in the relevant HTML files.
- Change dynamic HTML rendering in page controllers such as `js/admin-tenants.js`.
- Leave `js/data-service.js` unchanged.

The project already separates presentation from browser-side data access. Every page uses `window.DataService`, while rendering is handled through HTML and JavaScript.

## 1. Extract the Figma Design System

Record the mock-up values for:

- Sidebar width
- Header height
- Content padding
- Page background
- Card and border radius
- Main and secondary colors
- Typography
- Button sizes and states
- Table row height
- Status colors
- Desktop and mobile layouts
- Modal and dropdown designs

Add the values to CSS variables:

```css
:root {
  --be-sidebar-width: 248px;
  --be-primary: #2563eb;
  --be-primary-hover: #1d4ed8;
  --be-bg: #f7f8fa;
  --be-surface: #ffffff;
  --be-border: #e5e7eb;
  --be-text: #172033;
  --be-muted: #6b7280;
  --be-radius-sm: 8px;
  --be-radius-md: 12px;
  --be-shadow:
    0 1px 2px rgba(15, 23, 42, 0.04),
    0 4px 12px rgba(15, 23, 42, 0.04);
}
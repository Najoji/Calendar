# Interactive Wall Calendar Component

A polished, responsive wall-calendar inspired frontend component built for internship submission.

## Highlights

- Wall calendar visual style with hero image area and hanging ring-strip detail
- Interactive month grid with previous/next navigation
- Date range selection with clear start/end/in-between visual states
- Integrated notes system:
  - Day notes (specific date)
  - Month notes (month-wide planning)
  - Local persistence via browser localStorage
- Fully responsive behavior for desktop and mobile layouts
- Extra standout features:
  - Theme switching (Ocean, Sunset, Forest)
  - Keyboard navigation with arrow keys
  - Flip animation on month changes
  - Saved notes quick-jump list

## Tech Stack

- HTML5
- CSS3 (custom properties, animations, responsive media queries)
- Vanilla JavaScript (no external framework)

## Run Locally

Because this project is static, no build step is required.

1. Open `index.html` directly in a browser.
2. Optional: use VS Code Live Server for hot reload.

## Functional Guide

- Previous/next month: header arrows
- Select date range:
  - First click sets start date
  - Second click sets end date
  - Third click starts a new range
- Add notes:
  - Select `Day Note` or `Month Note`
  - Write note text
  - Click `Save Note`
## Accessibility and UX Notes

- Semantic structure with labeled sections
- Keyboard interactions for day movement
- Focus-visible styles for clear keyboard focus indication
- Responsive layout keeps both calendar and notes usable on small screens

## Submission Checklist

1. Source code: push this folder to your GitHub repository
2. Video demo (required): record 2-4 minutes showing:
   - Month navigation
   - Date range selection states
   - Day and month notes creation and persistence
   - Mobile responsive behavior
   - Theme switch and ICS export (extra features)
3. Live demo (optional): deploy on GitHub Pages, Netlify, or Vercel

## Suggested Demo Script

- Introduce the wall-calendar aesthetic and layout
- Show selecting a 5-7 day range
- Save a day-specific note, refresh, and show persistence
- Save a month note and open it from Saved Entries
- Toggle themes and export an ICS event
- Toggle themes and quick-jump between saved entries
- Resize to mobile viewport and confirm usability

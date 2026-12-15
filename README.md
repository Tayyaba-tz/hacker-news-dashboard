# Hacker News Dashboard

Responsive dashboard in HTML5, CSS3 and vanilla JavaScript using the official **Hacker News API** (`https://hacker-news.firebaseio.com/v0/`). Free, read-only, no API key.

## Features
- Overview: KPI cards (top story score, live items/min, average comments, active categories, items loaded), top-10 points vs comments bar chart, category donut chart
- Feeds: Top, New, Best, Ask HN, Show HN, Jobs; load 20, 30 or 50 stories
- Stories table: search by title/author/domain, sort by any column, pagination, N/A for missing fields
- Live Activity: Server-Sent Events stream of `maxitem.json` showing new posts and comments and an items-per-minute rate
- Loading, empty and error states with Retry; request cancellation; 60 s item cache; light/dark theme; collapsible sidebar and mobile drawer

## Run
Open `index.html` (internet required for the API and the Chart.js CDN). If the browser blocks anything, serve the folder: `python -m http.server 8000`.

## Notes
- Feed endpoints return only IDs; items are fetched concurrently with `Promise.all`.
- Deleted, dead or `null` items are skipped.
- Search and sorting are client-side on the loaded stories only (the API has no search).
- Categories are derived: job/poll by `type`, Ask HN/Show HN by title prefix, otherwise story.
- Structure: `index.html`, `css/`, `js/` (utils, api, filters, charts, dashboard, table, live, main).

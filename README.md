# CampusHub - Campus Events

A React, TypeScript, and React Router frontend prototype for campus events, organizer workflows, and admin requests. Demo events and requests persist in the current browser using `localStorage`.

## Styling

The interface uses semantic class names in TSX and organized CSS modules under `src/styles/`. The design tokens in `tokens.css` follow the CampusHub palette and are shared across public, organizer, and admin screens.

## Run locally

```bash
npm install
npm run dev
```

## Module routes

- `/organizer` — My Events
- `/organizer/events/create` — Create Event
- `/organizer/events/:eventId/edit` — Edit Event
- `/organizer/events/:eventId/attendees` — Event Attendees
- `/admin` — Administration Overview
- `/admin/requests` — Requests Management
- `/admin/requests/create` — Create Request
- `/admin/requests/:requestId` — Request Details

## Checks

```bash
npm run typecheck
npm run build
```

## Demo limitations

There is no backend, database, or authentication service. The demo uses one fixed organizer and admin identity, so route visibility and ownership checks are frontend behavior only. Selected files are previewed as local browser data and are not uploaded to a server. Clear the `campushub-demo-data-v2` key from browser local storage to reset the sample data.

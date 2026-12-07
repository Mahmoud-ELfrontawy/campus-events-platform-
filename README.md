# CampusHub - Campus Events

A React, TypeScript, and React Router frontend prototype for campus events, student registrations, organizer workflows, and admin requests. Events, registrations, demo accounts, requests, and the active demo session persist in one browser `localStorage` record.

## Styling

The interface uses semantic class names in TSX and organized CSS modules under `src/styles/`. The design tokens in `tokens.css` follow the CampusHub palette and are shared across public, organizer, and admin screens.

## Run locally

```bash
npm install
npm run dev
```

## Module routes

- `/login` — Demo account sign in
- `/register` — Create a student demo account
- `/student/dashboard` — Student dashboard
- `/student/events` — Browse published events
- `/student/events/:eventId` — Student event details and registration
- `/student/registrations` — Student registrations and cancellation
- `/student/profile` — Student profile
- `/student/settings` — Student settings
- `/organizer` — My Events
- `/organizer/events/create` — Create Event
- `/organizer/events/:eventId/edit` — Edit Event
- `/organizer/events/:eventId/attendees` — Event Attendees
- `/admin` — Administration Overview
- `/admin/requests` — Requests Management
- `/admin/requests/create` — Create Request
- `/admin/requests/:requestId` — Request Details
- `/admin/events` — Events Management
- `/admin/profile` — Admin Profile

## Checks

```bash
npm run typecheck
npm run build
```

## Demo limitations

There is no backend or database. Frontend role checks are demo behavior, not security. Registered student passwords are stored as salted hashes in browser storage; demo accounts and browser storage are public to anyone with access to the browser and must not use real credentials.

Demo accounts:

| Role | Email | Password |
| --- | --- | --- |
| Student | `student@campus.test` | `student123` |
| Organizer | `organizer@campus.test` | `organizer123` |
| Admin | `admin@campus.test` | `admin123` |

Public registration creates Student accounts only. Logging out clears the active session and keeps accounts, events, and registrations. The storage loader migrates legacy event-embedded registrations into the shared registration list. Clear the `campushub-demo-data-v2` key from browser local storage to reset the sample data. Selected files are previewed as browser data and are not uploaded to a server.

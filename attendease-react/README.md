# AttendEase React application

AttendEase is a role-based attendance management application built with React and Vite. The React entry point and application UI live in `src/`; Vite serves the repository root so the existing app URL and dashboard bookmarks open the React application.

## Technologies

- React 19 and React DOM
- Vite 8 and React Router 7
- jsPDF and jsPDF-AutoTable for PDF report exports
- Oxlint
- Browser `localStorage` for demo data, student profiles, notifications, and theme persistence
- JavaScript Notification API for opt-in browser attendance alerts

Use Node.js 20.19 or later in the 20.x line, or 22.12 or later in the 22.x line, with npm.

## Run locally

From the repository root, install dependencies and start Vite:

```powershell
npm.cmd --prefix attendease-react install
npm.cmd --prefix attendease-react run dev
```

## Available scripts

- `npm.cmd --prefix attendease-react run dev` — start the development server
- `npm.cmd --prefix attendease-react run build` — create a production build in `dist/`
- `npm.cmd --prefix attendease-react run preview` — serve the production build locally
- `npm.cmd --prefix attendease-react run lint` — lint React source files
- `npm.cmd --prefix attendease-react test` — run student profile data tests

On macOS or Linux, use `npm` instead of `npm.cmd`.

React Router provides role-scoped routes such as `/admin/dashboard`, `/faculty/mark`, and `/student/attendance`. Attendance percentages use unique saved sessions for subjects assigned to the student's class; sessions that have not been recorded are not counted. The minimum attendance requirement is 75%.

Student dashboards show subject-level shortage calculations and alerts. Faculty dashboards highlight students below the requirement in their assigned subjects, and the admin dashboard counts students who need attendance attention. Alerts recalculate from saved attendance records.

Students can view and edit their profile details; profile fields are saved with the demo data in browser storage. Profile pictures and subject cards use local image arrays, and students can upload one PNG, JPEG, or WebP profile picture up to 1 MB. After saving an uploaded picture, the upload control is locked against replacements. Admin search is debounced across name, user ID, email, and department. The admin dashboard also includes a sortable, filterable class-performance table.

Student, faculty, and admin attendance history pages support subject, date range, month, status, and text-search filters. Each view updates its attended/missed totals and attendance percentage with the filtered records.

Students can submit correction requests for existing attendance records and follow their status. Requests are stored with the demo data; assigned faculty members must explicitly select Present or Absent before approval, while admins can review request history and pending counts.

Student, faculty, and admin attendance history pages can export the current filtered records as CSV or PDF. Reports include a generation timestamp and role-specific subject, student, class, and shortage summaries where applicable.

Admin, faculty, and student dashboards include Context-backed authentication and a light/dark theme toggle. The theme preference and attendance notifications are saved in browser storage and synchronized across tabs.

Students can opt in to browser notifications from the notification bell. Attendance warnings trigger when their percentage enters the 75% to under 80% range, and low-attendance alerts trigger below 75%. Notification permission is requested only after the student chooses to enable alerts. Per-student, per-subject alert states are saved in `localStorage` to prevent repeated notifications while a status remains unchanged. Browser alerts require Notification API support and permission; the in-app attendance dashboard remains available without them.

See the repository [README](../README.md) for the full feature list, demo accounts, and data behavior. No backend or separate API deployment is required; this remains a browser-local demo and does not provide server-side authentication.

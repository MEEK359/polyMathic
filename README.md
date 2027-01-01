# PolyMath — Learning & Progress Portal

A responsive front-end prototype for a coaching institute, designed for GitHub Pages.

## Preview
Open `index.html` in a browser, or publish this repository with GitHub Pages.

## Demo features
- Three preview roles: Institute Admin, Parent and Student (use the role selector in the top bar).
- Student registration and directory search/filter.
- Academic progress and attendance overview.
- Individual parent message composer and demo message history.
- Fee status register and reminder workflow.
- Sample institute announcements.

## GitHub Pages deployment
This repository includes a GitHub Actions workflow that publishes the static site from the repository root. After the workflow completes, the site should be available at:
https://meek359.github.io/polyMathic/

If Pages is not yet enabled for GitHub Actions, open **Settings → Pages** and select **GitHub Actions** as the Build and deployment source.

## Important prototype limitation
This is a browser-only demonstration. Data is sample data and changes are held in page memory; refreshing resets them. The role selector is for interface preview only, not secure authentication. Messages are not actually delivered, and fees cannot be paid through this prototype.

A real institute portal needs a backend and database, secure student/parent accounts, verified parent–student linking, role-based access control, encrypted transport, audit logs, backups, and a trusted payment gateway if online payments are added. Never publish real student or parent information in this static GitHub Pages prototype.

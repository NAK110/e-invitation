# Next.js without a separate Express server

The app is one invitation page, one response form and one host page for a few dozen guests. Next.js server actions and route handlers write to Postgres directly, so a separate Express API would add a second server to host, deploy and keep in sync with no benefit. Revisit this only if a second client, such as a mobile app, needs the same API.

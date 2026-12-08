# Khushboo Yadav — Portfolio

An accessible, responsive portfolio website with a small Node.js contact endpoint. It has no third-party runtime dependencies and requires Node.js 18 or newer.

## Run locally

```sh
npm start
```

Then open [http://localhost:3000](http://localhost:3000). The contact form posts to `/api/contact`; accepted messages are appended to `data/messages.jsonl` on the server. Keep that private file out of public backups and repositories. The endpoint does not send email notifications. On a hosted deployment, connect this endpoint to an email provider or private inbox if email delivery is required.

## Before publishing

- Add a canonical URL and sitemap using the real domain once one is available.
- Configure HTTPS and persistent private storage for `data/messages.jsonl` on the hosting provider.
- Use a deployment that can run Node.js for the contact form, or connect the form to a hosted form endpoint.

## Contact records

Each valid submission is stored as one JSON object per line with a receive timestamp. The server validates fields, applies a small per-IP rate limit, uses a honeypot field, and returns a status the page announces to assistive technology.

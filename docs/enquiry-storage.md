# Enquiry receipt and operation

The custom quote action validates and limits every request before receipt. A successful receipt means a configured webhook accepted the lead or a private file was written and synced successfully. An unsent WhatsApp draft is never called a submission.

## Local development

Without a webhook, the Vite development server saves validated enquiries under `.data/enquiries/`. This directory is gitignored, ignored by the watcher and explicitly denied by Vite’s file server, including `/@fs/` URLs. There is no public enquiry-list endpoint. File publication uses a synced temporary file and atomic non-overwriting hard link; retry keys survive process restarts. OS account/file permissions still apply, especially on Windows.

Use synthetic details when testing. To privately export received enquiries:

```sh
node scripts/export-enquiries.mjs .data/enquiries-export.csv
```

The export refuses to overwrite an existing file and escapes spreadsheet formula prefixes. It contains contact details; keep it outside public assets and source control. An operator must review saved enquiries; saving does not send an email notification.

## Production

Production has no default filesystem storage. Configure one of:

- `LEAD_WEBHOOK_URL` and optional server-only `LEAD_WEBHOOK_TOKEN`, pointing at an approved durable CRM/database receiver. The webhook takes priority.
- `LEAD_STORAGE_DIR` on an explicitly provisioned private persistent server volume. Within the project only the `.data/` tree is permitted. Outside the project the operator must ensure the path is private and persistent, with backups and a data-retention process.

AWS Amplify/serverless local files are not a durable enquiry database. Use the webhook option for the current Amplify adapter; do not point storage at an ephemeral temporary directory. Configure a shared rate limiter for multiple server instances. No production receiver, email notification service, database account or deployment has been created by this change.

Until a production receiver or persistent directory is configured, production keeps the existing Tally/WhatsApp path and correctly disables custom direct receipt. Logo upload is deliberately absent because secure object storage, access control and file validation have not been provisioned. Artwork can be shared through the team’s existing contact process.

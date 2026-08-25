# Database Schema & Entity Relationships

The relational database is designed for PostgreSQL / Supabase PostgreSQL.

## Entity Relationship Summary

- `users`: Core identity table storing user details, passwords, roles (`USER`, `REPAIR_PARTNER`, `RECYCLING_AGENT`, `ADMIN`), and geo-coordinates.
- `products`: Items uploaded for assessment by users.
- `product_images`: Uploaded evidence photos.
- `ai_analyses`: AI vision outputs, confidence scores, and raw JSON payloads.
- `recommendations`: Decision engine output (`REPAIR`, `REUSE`, `RECYCLE`) with explainable rationale.
- `partners`: Verified repair centers and recycling hubs with service categories and rating.
- `service_requests`: Service booking lifecycle records.
- `request_events`: Audit log of request state changes.
- `verifications`: Hashed OTP/QR completion codes with attempt limits and expiration timestamps.
- `eco_transactions`: Immutable reward transaction ledger (preventing double claims).
- `rewards`: Redeemable voucher catalog.
- `redemptions`: User point redemption records.
- `notifications`: User alert notifications.
- `admin_audit_logs`: Audit records of admin actions.

# REST API Documentation

Base Endpoint: `/api/v1`

## Endpoints Summary

### Auth & Users
- `POST /auth/register` - Create user account
- `POST /auth/login` - Authenticate and get JWT token
- `GET /users/me` - Fetch profile

### Products & AI Analysis
- `POST /products` - Register product
- `GET /products` - List user products
- `POST /products/{id}/images` - Upload product photo
- `POST /analysis` - Trigger AI Assessment pipeline
- `GET /recommendations/{product_id}` - Fetch recommendation rationale

### Partners & Services
- `GET /partners/nearby` - Discover nearby service options
- `POST /requests` - Create service request
- `PATCH /requests/{id}/status` - Update status

### Verification & Eco Rewards
- `POST /verification/send` - Generate OTP / QR code
- `POST /verification/confirm` - Validate code & award Eco-Points
- `GET /rewards/balance` - Fetch points balance
- `GET /rewards/catalog` - List available rewards
- `POST /rewards/redeem` - Redeem voucher

### Admin
- `GET /admin/dashboard` - Platform statistics
- `PATCH /admin/partners/{id}` - Approve partner

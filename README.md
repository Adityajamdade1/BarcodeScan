# Product Barcode System

A comprehensive inventory management system with barcode functionality and role-based access control.

## Features

### Admin Features
- ✅ Add/Edit/Delete Products
- ✅ View All Products
- ✅ Process Sales
- ✅ View All Reports (Daily/Monthly/Overall)
- ✅ Download PDF Reports
- ✅ Add/Manage Workers
- ✅ View Sales History
- ✅ Manage Inventory
- ✅ Generate Barcodes
- ✅ Access Dashboard

### Worker Features
- ✅ View Products (Read-only)
- ✅ Process Sales
- ✅ View Daily Sales Report (Own sales only)
- ✅ Scan Barcodes

## Tech Stack

### Frontend
- React 18.x
- React Router v6
- Firebase Authentication
- html5-qrcode (barcode scanning)
- react-barcode (barcode generation)
- Internal CSS

### Backend
- Node.js
- Express.js
- Firebase Admin SDK
- Cloud Firestore
- bwip-js (barcode generation)
- pdfkit (PDF generation)

## Project Structure

```
inventory-barcode-system/
├── client/                 # React Frontend
│   ├── public/
│   └── src/
│       ├── components/
│       │   ├── Auth/
│       │   ├── Dashboard/
│       │   ├── Products/
│       │   ├── Users/
│       │   ├── Barcode/
│       │   ├── Sales/
│       │   ├── Reports/
│       │   └── Common/
│       ├── contexts/
│       ├── hooks/
│       ├── services/
│       └── utils/
│
└── server/                 # Node.js Backend
    ├── config/
    ├── controllers/
    ├── models/
    ├── middleware/
    ├── routes/
    ├── services/
    └── utils/
```

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Firebase account

### Firebase Setup

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Firebase Authentication with Email/Password provider
3. Create a Firestore database
4. Generate Firebase Admin SDK credentials:
   - Go to Project Settings > Service Accounts
   - Click "Generate New Private Key"
   - Save the JSON file as `server/config/firebase-service-account.json`
5. Get Firebase web configuration:
   - Go to Project Settings > General
   - Scroll to "Your apps" section
   - Copy the Firebase configuration

### Backend Setup

1. Navigate to server directory:
   ```bash
   cd server
   ```

2. Install dependencies (already done):
   ```bash
   npm install
   ```

3. Configure environment variables:
   - Copy `.env.example` to `.env`
   - Update the values with your Firebase credentials
   - Or place your `firebase-service-account.json` in `config/` folder

4. Start the server:
   ```bash
   npm run dev
   ```

   Server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to client directory:
   ```bash
   cd client
   ```

2. Install dependencies (already done):
   ```bash
   npm install
   ```

3. Configure environment variables:
   - Copy `.env.example` to `.env`
   - Update with your Firebase web configuration

4. Start the development server:
   ```bash
   npm start
   ```

   App will run on `http://localhost:3000`

## Usage

### First Time Setup

1. Register the first Admin account
2. Admin can then add Worker accounts
3. Configure products and start selling

### Product Management

**Adding a Product (Admin only):**
- Product Name
- Product Category
- Initial Quantity (e.g., 100 units)
- Price Per Unit (e.g., ₹50)
- System automatically calculates Total Price and generates unique barcode

**Selling a Product:**
- Scan barcode or select product
- Enter quantity
- System automatically updates inventory
- Generates customer invoice

### Stock Management

**Stock Levels:**
- **In Stock**: Quantity > 0
- **Low Stock**: Quantity < 10% of initial (triggers alert)
- **Sold Out**: Quantity = 0

### Reports

**Daily Report:**
- Today's sales
- Total revenue
- Product-wise breakdown

**Monthly Report (Admin only):**
- Month's total sales
- Best selling products
- Revenue analysis

**Product Report (Admin only):**
- Product sales history
- Total sales and revenue
- Current stock status

**Overall Report (Admin only):**
- All-time sales data
- Complete inventory status
- Business trends

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create product (Admin only)
- `PUT /api/products/:id` - Update product (Admin only)
- `DELETE /api/products/:id` - Delete product (Admin only)
- `GET /api/products/barcode/:code` - Get product by barcode

### Sales
- `POST /api/sales` - Create sale
- `GET /api/sales` - Get all sales (role-filtered)
- `GET /api/sales/:id` - Get sale by ID
- `GET /api/sales/my-daily` - Get worker's daily sales

### Reports
- `GET /api/reports/daily` - Daily report
- `GET /api/reports/monthly` - Monthly report (Admin only)
- `GET /api/reports/product/:id` - Product report (Admin only)
- `GET /api/reports/overall` - Overall report (Admin only)
- `GET /api/reports/dashboard` - Dashboard stats
- `POST /api/reports/pdf` - Generate PDF (Admin only)

### Users
- `GET /api/users` - Get all users (Admin only)
- `POST /api/users/worker` - Create worker (Admin only)
- `DELETE /api/users/:id` - Delete user (Admin only)

### Barcode
- `POST /api/barcode/generate` - Generate barcode
- `GET /api/barcode/validate/:code` - Validate barcode

## Development

### Running Tests
```bash
# Backend tests
cd server
npm test

# Frontend tests
cd client
npm test
```

### Building for Production

**Frontend:**
```bash
cd client
npm run build
```

**Backend:**
```bash
cd server
npm start
```

## Security

- Firebase Authentication for secure user management
- Role-based access control (RBAC)
- JWT token validation
- Server-side input validation
- Firestore security rules
- HTTPS in production

## License

ISC

## Support

For issues and questions, please create an issue in the repository.

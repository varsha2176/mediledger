# MediLedger - Blockchain-Integrated Medical Supply Chain

A comprehensive blockchain-based pharmaceutical supply chain management system that ensures transparency, authenticity, and efficiency from manufacturer to consumer.

## 🚀 Features

### For Manufacturers
- Create unique QR codes for each product
- Record comprehensive product details on blockchain
- Track products throughout the supply chain
- Manage product inventory

### For Distributors
- Real-time transit status updates
- Monitor temperature and humidity conditions
- Track current location
- Maintain transparency during transportation

### For Pharmacies
- Verify product authenticity
- Receive expiry alerts (30 days before expiration)
- Ensure only genuine medicines reach shelves
- Blockchain-based verification

### For Consumers
- Scan QR codes to view complete product journey
- Verify product authenticity
- Access detailed information about:
  - Composition and ingredients
  - Manufacturing and expiry dates
  - Dosage instructions
  - Side effects and precautions
  - Complete supply chain history

## 🛠️ Technology Stack

### Backend
- **Node.js** with Express.js
- **SQLite** for relational data
- **Custom Blockchain** implementation
- **JWT** for authentication
- **QR Code** generation

### Frontend
- **React.js** 18
- **React Router** for navigation
- **Axios** for API calls
- **React Icons** for UI
- **CSS3** with modern design

## 📁 Project Structure

```
mediledger/
├── backend/
│   ├── server.js           # Main Express server
│   ├── database.js         # SQLite configuration
│   ├── blockchain.js       # Blockchain implementation
│   ├── package.json        # Backend dependencies
│   ├── mediledger.db       # SQLite database (auto-generated)
│   └── qrcodes/            # Generated QR codes (auto-created)
│
└── frontend/
    ├── package.json        # Frontend dependencies
    ├── public/
    │   └── index.html
    └── src/
        ├── index.js
        ├── App.js
        ├── pages/
        │   ├── Home.js
        │   ├── Login.js
        │   ├── Register.js
        │   ├── ManufacturerDashboard.js
        │   ├── DistributorDashboard.js
        │   ├── PharmacyDashboard.js
        │   ├── ConsumerDashboard.js
        │   └── TrackProduct.js
        ├── utils/
        │   └── api.js
        └── styles/
            ├── index.css
            ├── App.css
            ├── Home.css
            ├── Auth.css
            ├── Dashboard.css
            └── TrackProduct.css
```

## 🔧 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd mediledger/backend
```

2. Install dependencies:
```bash
npm install
```

3. Start the backend server:
```bash
npm start
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd mediledger/frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## 👥 User Roles & Access

### 1. Manufacturer
- Add new products with details
- Generate unique QR codes
- View all manufactured products
- Track product distribution

### 2. Distributor
- View all products
- Update tracking status
- Record transport conditions
- Update location and delivery dates

### 3. Pharmacy
- View all products
- Add products to inventory
- Receive expiry alerts
- Verify product authenticity

### 4. Consumer
- View all product QR codes
- Scan QR codes with mobile device
- View complete product journey
- Verify product authenticity

## 📱 How to Use

### For Consumers (Mobile Scanning)

1. **Login** as a consumer
2. **View QR Codes** on the dashboard
3. **Open your mobile camera** app
4. **Point at any QR code** displayed
5. **Tap the notification** that appears
6. **View complete product details**:
   - Product information
   - Manufacturing details
   - Distribution journey
   - Pharmacy receipt
   - Blockchain verification

### Adding a Product (Manufacturer)

1. Login as manufacturer
2. Navigate to "Add Product"
3. Fill in product details:
   - Name, Product ID
   - Medicine type and form
   - Manufacturing and expiry dates
   - Dosage and side effects
4. Submit to generate QR code
5. QR code is automatically created and stored

### Tracking Products (Distributor)

1. Login as distributor
2. View available products
3. Select a product to update
4. Add tracking information:
   - Status (In Transit, Delivered, etc.)
   - Current location
   - Temperature and humidity
   - Transport conditions
5. Updates are recorded on blockchain

### Receiving Products (Pharmacy)

1. Login as pharmacy
2. View available products
3. Add to inventory
4. Check expiry alerts
5. Verify authenticity via blockchain

## 🔐 Authentication

- Role-based access control
- JWT token authentication
- Secure password hashing with bcrypt
- Session management

## ⛓️ Blockchain Features

- **Immutable Records**: All transactions are permanently recorded
- **Hash Chaining**: Each block links to previous block
- **Proof of Work**: Mining difficulty of 2
- **Timestamp Verification**: Every transaction is timestamped
- **Product History**: Complete audit trail for each product
- **Chain Validation**: Ensures blockchain integrity

## 🗄️ Database Schema

### Users Table
- id, username, email, password (hashed), role, created_at

### Products Table
- id, name, batch_id, product_id, description
- medicine_type, medicine_form
- expiration_date, manufacturing_date
- dosage, side_effects
- manufacturer_id, qr_code_path, created_at

### Transport Tracking Table
- id, product_id, tracking_status, current_location
- temperature, humidity, transport_conditions
- expected_delivery_date, updated_by, updated_at

### Pharmacy Inventory Table
- id, product_id, batch_id, status, quantity
- received_at, updated_at, updated_by

## 🎨 UI/UX Features

- Modern, professional design
- Subtle gradient backgrounds
- Glassmorphism effects
- Responsive layout for all devices
- Smooth animations and transitions
- Mobile-first approach
- Intuitive navigation

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token-based authentication
- Role-based access control
- SQL injection prevention
- CORS configuration
- Blockchain immutability

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login

### Manufacturer
- `POST /api/manufacturer/products` - Add new product
- `GET /api/manufacturer/products` - Get all products

### Distributor
- `GET /api/distributor/products` - View all products
- `POST /api/distributor/tracking` - Update tracking

### Pharmacy
- `GET /api/pharmacy/products` - View all products
- `POST /api/pharmacy/inventory` - Add to inventory
- `GET /api/pharmacy/alerts` - Get expiry alerts

### Consumer
- `GET /api/consumer/products` - View all products

### Public
- `GET /api/track/:batch_id` - Track product by batch ID
- `GET /api/blockchain/chain` - Get blockchain data
- `GET /api/blockchain/verify/:batch_id` - Verify product

## 🚀 Deployment

### Backend Deployment
- Deploy to Heroku, Railway, or any Node.js hosting
- Set environment variables:
  - `PORT`
  - `JWT_SECRET`

### Frontend Deployment
- Build for production: `npm run build`
- Deploy to Netlify, Vercel, or GitHub Pages
- Update API base URL in `api.js`

## 📝 Future Enhancements

- SMS/Email notifications
- Advanced analytics dashboard
- Multi-language support
- Mobile app (React Native)
- Integration with IoT sensors
- Smart contract integration
- AI-based fraud detection

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Author

MediLedger Team

## 📞 Support

For support, email support@mediledger.com or open an issue in the repository.

---

**Note**: This is an educational project demonstrating blockchain integration in pharmaceutical supply chain management. For production use, additional security measures and compliance with healthcare regulations (HIPAA, GDPR, etc.) should be implemented.
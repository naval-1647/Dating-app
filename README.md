# Dating App Backend

A production-ready, scalable Dating App backend built with Node.js, Express, and MongoDB. Features include JWT authentication, real-time chat with Socket.io, swipe/match system, notifications, and comprehensive security measures.

## 🚀 Features

### Core Functionality
- ✅ **User Authentication** - JWT-based auth with email/phone login
- ✅ **User Profiles** - Complete profile management with photos (Cloudinary)
- ✅ **Swipe System** - Like/dislike/superlike with duplicate prevention
- ✅ **Matching Algorithm** - Location-based matching with preferences
- ✅ **Real-time Chat** - WebSocket-powered messaging with Socket.io
- ✅ **Notifications** - Real-time notifications for matches and messages
- ✅ **Image Upload** - Cloudinary integration for photo management

### Security & Performance
- 🔒 **Security** - Helmet, CORS, XSS protection, NoSQL injection prevention
- 🔒 **Rate Limiting** - Brute-force protection on auth endpoints
- 🔒 **Input Validation** - Joi schema validation
- ⚡ **Compression** - Gzip compression for faster responses
- ⚡ **Caching Ready** - Redis support via docker-compose

### Developer Experience
- 📚 **API Documentation** - OpenAPI/Swagger documentation
- 🐳 **Docker Support** - Docker & docker-compose for easy deployment
- 📝 **Logging** - Winston logger with file rotation
- 🛠️ **Error Handling** - Centralized error handling middleware

## 📁 Project Structure

```
dating-app-backend/
├── config/
│   ├── database.js          # MongoDB connection
│   ├── cloudinary.js        # Cloudinary configuration
│   └── socket.js            # Socket.io setup
├── controllers/
│   ├── auth.controller.js
│   ├── user.controller.js
│   ├── profile.controller.js
│   ├── swipe.controller.js
│   ├── match.controller.js
│   ├── chat.controller.js
│   └── notification.controller.js
├── models/
│   ├── User.js
│   ├── Profile.js
│   ├── Swipe.js
│   ├── Match.js
│   ├── Message.js
│   └── Notification.js
├── routes/
│   ├── index.js
│   ├── auth.routes.js
│   ├── user.routes.js
│   ├── profile.routes.js
│   ├── swipe.routes.js
│   ├── match.routes.js
│   ├── chat.routes.js
│   └── notification.routes.js
├── middleware/
│   ├── auth.middleware.js
│   ├── error.middleware.js
│   ├── validation.middleware.js
│   └── rateLimiter.middleware.js
├── utils/
│   ├── ApiError.js
│   ├── catchAsync.js
│   ├── emailService.js
│   ├── helpers.js
│   └── logger.js
├── validators/
│   ├── auth.validator.js
│   ├── user.validator.js
│   ├── profile.validator.js
│   └── swipe.validator.js
├── docs/
│   └── swagger.yaml
├── .env.example
├── .gitignore
├── docker-compose.yml
├── Dockerfile
├── package.json
├── server.js
└── README.md
```

## 🛠️ Tech Stack

- **Runtime:** Node.js 18+
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT (jsonwebtoken) + bcrypt
- **File Upload:** Cloudinary
- **Real-time:** Socket.io
- **Validation:** Joi
- **Documentation:** Swagger/OpenAPI
- **Security:** helmet, cors, express-rate-limit, mongo-sanitize, xss-clean
- **Deployment:** Docker-ready for Render/Railway/Heroku

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18.0.0
- MongoDB >= 5.0 (local or Atlas)
- Cloudinary account (for image uploads)
- Email service (Gmail, SendGrid, etc.)

### Installation

#### 1. Clone the repository

```bash
git clone https://github.com/yourusername/dating-app-backend.git
cd dating-app-backend
```

#### 2. Install dependencies

```bash
npm install
```

#### 3. Set up environment variables

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
# Server
NODE_ENV=development
PORT=5000

# Database
MONGODB_URI=mongodb://localhost:27017/dating-app

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_ACCESS_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d

# Cloudinary
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Email
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

#### 4. Run the application

**Development mode:**

```bash
npm run dev
```

**Production mode:**

```bash
npm start
```

Server will start on `http://localhost:5000`

### Using Docker

#### Build and run with docker-compose:

```bash
docker-compose up --build
```

This will start:
- MongoDB on port 27017
- API on port 5000
- Redis on port 6379 (optional)

## 📚 API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/refresh-token` | Refresh access token |
| POST | `/api/auth/logout` | Logout (protected) |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/reset-password` | Reset password |
| GET | `/api/auth/verify-email/:token` | Verify email |
| GET | `/api/auth/me` | Get current user (protected) |

### Profile

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/profile` | Create profile (protected) |
| PUT | `/api/profile` | Update profile (protected) |
| GET | `/api/profile/me` | Get my profile (protected) |
| GET | `/api/profile/:userId` | Get user profile (protected) |
| DELETE | `/api/profile` | Delete profile (protected) |
| POST | `/api/profile/upload` | Upload photos (protected) |
| PUT | `/api/profile/location` | Update location (protected) |

### Swipe

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/swipe/suggestions` | Get suggested profiles (protected) |
| POST | `/api/swipe/:userId` | Swipe on user (protected) |
| GET | `/api/swipe/history` | Get swipe history (protected) |

### Matches

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/matches` | Get all matches (protected) |
| GET | `/api/matches/:matchId` | Get specific match (protected) |
| PUT | `/api/matches/:matchId/block` | Block/unblock match (protected) |
| DELETE | `/api/matches/:matchId` | Delete match (protected) |
| GET | `/api/matches/count` | Get match count (protected) |

### Chat

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/chat/messages/:matchId` | Get messages (protected) |
| POST | `/api/chat/messages/:matchId` | Send message (protected) |
| DELETE | `/api/chat/messages/:messageId` | Delete message (protected) |
| PUT | `/api/chat/messages/:matchId/read` | Mark as read (protected) |
| GET | `/api/chat/search` | Search messages (protected) |

### Notifications

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications` | Get notifications (protected) |
| GET | `/api/notifications/unread-count` | Get unread count (protected) |
| PUT | `/api/notifications/:id/read` | Mark as read (protected) |
| PUT | `/api/notifications/read-all` | Mark all as read (protected) |
| DELETE | `/api/notifications/:id` | Delete notification (protected) |

## 🔌 Socket.io Events

### Client → Server

```javascript
// Join match room
socket.emit('join_match', matchId);

// Leave match room
socket.emit('leave_match', matchId);

// Typing indicator
socket.emit('typing', { matchId, isTyping });

// Message read receipt
socket.emit('message_read', { matchId, messageId });
```

### Server → Client

```javascript
// New match
socket.on('new_match', data);

// New message
socket.on('new_message', data);

// User online/offline
socket.on('user_online', { userId });
socket.on('user_offline', { userId });

// Typing indicator
socket.on('user_typing', { userId, isTyping });

// Messages read
socket.on('messages_read', { userId, messageId });
```

## 🧪 Testing

```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage
```

## 📖 API Documentation

Access interactive API documentation at:
- **Swagger UI:** `http://localhost:5000/api-docs` (after setting up swagger-ui-express)
- **OpenAPI Spec:** `/docs/swagger.yaml`

## 🚀 Deployment

### Deploy to Render

1. Create a new Web Service on [Render](https://render.com)
2. Connect your GitHub repository
3. Configure environment variables from `.env.example`
4. Add MongoDB connection string (MongoDB Atlas recommended)
5. Deploy!

### Deploy to Railway

1. Create a new project on [Railway](https://railway.app)
2. Deploy from GitHub
3. Add MongoDB plugin
4. Configure environment variables
5. Deploy!

### Manual Deployment

```bash
# Install production dependencies
npm ci --only=production

# Set NODE_ENV=production
# Configure all environment variables

# Start server
npm start
```

## 🔒 Security Features

- **Password Hashing:** bcrypt with 12 salt rounds
- **JWT Tokens:** Short-lived access tokens (15min) + refresh tokens (7 days)
- **Rate Limiting:** Prevents brute-force attacks
- **Input Validation:** All inputs validated with Joi
- **NoSQL Injection Prevention:** express-mongo-sanitize
- **XSS Protection:** xss-clean
- **Helmet:** Security headers
- **CORS:** Configured for specific origins
- **Parameter Pollution:** hpp middleware

## 📊 Database Schema

### Collections

- **users** - User authentication data
- **profiles** - User profile information
- **swipes** - Swipe interactions
- **matches** - Matched user pairs
- **messages** - Chat messages
- **notifications** - User notifications

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Support

For issues, questions, or contributions:
- **Email:** support@datingapp.com
- **GitHub Issues:** [Create an issue](https://github.com/yourusername/dating-app-backend/issues)

## 🙏 Acknowledgments

Built with modern web technologies and best practices for production-ready applications.

---

**Made with ❤️ using Node.js, Express, and MongoDB**

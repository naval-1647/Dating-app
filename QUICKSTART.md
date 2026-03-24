# Quick Start Guide - Dating App Backend

## 🚀 Get Started in 5 Minutes

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Set Up Environment Variables

Create a `.env` file in the root directory:

```bash
# Copy from .env.example
cp .env.example .env
```

**Minimum required variables for local development:**

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/dating-app
JWT_SECRET=your-local-dev-secret-key-change-this
CLOUDINARY_CLOUD_NAME=test
CLOUDINARY_API_KEY=test
CLOUDINARY_API_SECRET=test
FRONTEND_URL=http://localhost:3000
```

> **Note:** For email features, configure your email credentials. For image uploads, set up Cloudinary (free tier available).

### Step 3: Start MongoDB

**Option A: Local MongoDB**
```bash
mongod
```

**Option B: Docker (Recommended)**
```bash
docker-compose up mongodb
```

**Option C: MongoDB Atlas**
- Create free cluster at https://www.mongodb.com/cloud/atlas
- Update MONGODB_URI in .env

### Step 4: Run the Application

```bash
# Development mode with auto-restart
npm run dev

# Production mode
npm start
```

Server runs on: `http://localhost:5000`

### Step 5: Test the API

**Health Check:**
```bash
curl http://localhost:5000/api/health
```

**Register a User:**
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

## 📱 Example API Usage

### Complete Flow Example

#### 1. Register and Login
```javascript
// Signup
const signupResponse = await fetch('http://localhost:5000/api/auth/signup', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'password123'
  })
});

const { accessToken } = await signupResponse.json();

// Use access token for protected routes
const headers = {
  'Authorization': `Bearer ${accessToken}`,
  'Content-Type': 'application/json'
};
```

#### 2. Create Profile
```javascript
await fetch('http://localhost:5000/api/profile', {
  method: 'POST',
  headers,
  body: JSON.stringify({
    name: 'John Doe',
    age: 28,
    gender: 'male',
    lookingFor: 'female',
    bio: 'Love hiking and photography',
    interests: ['hiking', 'photography', 'travel']
  })
});
```

#### 3. Get Suggestions
```javascript
const suggestions = await fetch(
  'http://localhost:5000/api/swipe/suggestions?limit=10&distance=50',
  { headers }
);
```

#### 4. Swipe on Someone
```javascript
await fetch('http://localhost:5000/api/swipe/USER_ID', {
  method: 'POST',
  headers,
  body: JSON.stringify({
    action: 'like', // or 'dislike' or 'superlike'
    note: 'Hey there!'
  })
});
```

#### 5. Get Matches
```javascript
const matches = await fetch('http://localhost:5000/api/matches', { headers });
```

## 🐳 Using Docker (All-in-One)

```bash
# Build and start all services
docker-compose up --build

# Or run in background
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

Services will be available at:
- API: `http://localhost:5000`
- MongoDB: `localhost:27017`
- Redis: `localhost:6379` (optional)

## 🔧 Common Issues & Solutions

### Issue: MongoDB Connection Error
**Solution:** Ensure MongoDB is running:
```bash
# Check if MongoDB is running
ps aux | grep mongod

# Or start MongoDB service
sudo systemctl start mongod  # Linux
brew services start mongodb-community  # macOS
```

### Issue: Port Already in Use
**Solution:** Change the port in `.env`:
```env
PORT=5001
```

### Issue: JWT Token Errors
**Solution:** Ensure JWT_SECRET is set in `.env` and is at least 32 characters long.

### Issue: File Upload Errors
**Solution:** Configure Cloudinary credentials in `.env` or skip image upload for testing.

## 📊 API Documentation

Access Swagger UI (if configured):
```bash
# Install swagger-ui-express if not already installed
npm install swagger-ui-express yamljs

# Access at http://localhost:5000/api-docs
```

Or view the OpenAPI spec at `/docs/swagger.yaml`

## 🧪 Testing with Postman

1. Import the collection from `/docs/postman-collection.json` (create manually or use Swagger)
2. Set environment variable: `base_url = http://localhost:5000`
3. After login, save the `accessToken` as `token` in Postman environment
4. Use `{{base_url}}/api/...` for endpoints
5. Add header: `Authorization: Bearer {{token}}`

## 📝 Next Steps

1. **Customize Settings**: Update JWT expiry, rate limits, etc. in `.env`
2. **Configure Email**: Set up email service for verification/password reset
3. **Set Up Cloudinary**: Create account at https://cloudinary.com for image hosting
4. **Add Frontend**: Connect your React/Vue/Angular frontend
5. **Deploy**: Follow deployment guide for Render/Railway/Heroku

## 🎯 Key Endpoints Reference

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/auth/signup` | POST | No | Register user |
| `/auth/login` | POST | No | Login |
| `/profile` | POST/PUT | Yes | Create/Update profile |
| `/swipe/suggestions` | GET | Yes | Get profiles |
| `/swipe/:id` | POST | Yes | Swipe |
| `/matches` | GET | Yes | Get matches |
| `/chat/messages/:matchId` | GET/POST | Yes | Chat |
| `/notifications` | GET | Yes | Notifications |

## 💡 Tips

- Use **Postman** or **Insomnia** for API testing
- Enable **MongoDB query logging** for debugging
- Check **logs/** directory for application logs
- Use **nodemon** (already included) for auto-restart during development
- Set `NODE_ENV=production` for production-like behavior

## 🆘 Need Help?

- Check the main [README.md](README.md) for detailed documentation
- Review error logs in `logs/error.log`
- Check MongoDB connection: `mongoose.connection.readyState`
- Verify all dependencies are installed: `npm list`

---

**Happy Coding! 🎉**

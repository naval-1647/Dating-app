# 🎯 INSTALLATION GUIDE

## Complete step-by-step installation instructions for Dating App Backend

---

## 📋 Prerequisites

Before you begin, ensure you have:

1. **Node.js** (v18 or higher)
   - Download from: https://nodejs.org/
   - Verify: `node --version`

2. **MongoDB** (v5 or higher)
   - Option A: Local installation - https://www.mongodb.com/try/download/community
   - Option B: MongoDB Atlas (Cloud) - https://www.mongodb.com/cloud/atlas
   - Option C: Docker (see below)

3. **Git** (optional, for version control)
   - Download from: https://git-scm.com/

4. **Docker** (optional, for containerized deployment)
   - Download from: https://www.docker.com/products/docker-desktop

---

## 🚀 Installation Steps

### Step 1: Install Node.js Dependencies

Open terminal in the project directory and run:

```bash
npm install
```

This will install all required packages including:
- Express.js
- Mongoose
- Socket.io
- Cloudinary
- And 30+ other dependencies

**Expected output:** ~500 packages installed

---

### Step 2: Set Up Environment Variables

#### Option A: Copy Example File

```bash
# Windows Command Prompt
copy .env.example .env

# Windows PowerShell
Copy-Item .env.example .env

# macOS/Linux
cp .env.example .env
```

#### Option B: Create Manually

Create a new file named `.env` in the root directory and add:

```env
# Server Configuration
NODE_ENV=development
PORT=5000

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/dating-app

# JWT Secrets (CHANGE THESE IN PRODUCTION!)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-abc123xyz789
JWT_ACCESS_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d
JWT_RESET_PASSWORD_EXPIRE=1h

# Cloudinary Configuration
# Sign up at https://cloudinary.com for free API keys
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Email Configuration (Gmail example)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
AUTH_RATE_LIMIT_WINDOW_MS=60000
AUTH_RATE_LIMIT_MAX_REQUESTS=5

# Socket.io
SOCKET_CORS_ORIGIN=http://localhost:3000
```

---

### Step 3: Set Up MongoDB

Choose ONE of the following options:

#### Option A: Local MongoDB (Recommended for Development)

**Windows:**
1. Download MongoDB Community Server from https://www.mongodb.com/try/download/community
2. Run the installer and follow the wizard
3. MongoDB will start automatically as a Windows service

**macOS (using Homebrew):**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux (Ubuntu/Debian):**
```bash
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod
```

**Verify MongoDB is running:**
```bash
mongosh
# You should see MongoDB shell prompt
```

#### Option B: MongoDB Atlas (Cloud - Free Tier)

1. Go to https://www.mongodb.com/cloud/atlas/register
2. Create a free account
3. Create a new cluster (free tier M0)
4. Click "Connect" → "Connect your application"
5. Copy the connection string
6. Replace `<password>` with your database user password
7. Update `MONGODB_URI` in your `.env` file

Example:
```env
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/dating-app?retryWrites=true&w=majority
```

#### Option C: Docker (Easiest)

If you have Docker installed:

```bash
docker-compose up mongodb
```

Or just MongoDB:
```bash
docker run -d -p 27017:27017 --name dating-app-mongo mongo:7
```

Then set in `.env`:
```env
MONGODB_URI=mongodb://localhost:27017/dating-app
```

---

### Step 4: Set Up Cloudinary (For Image Uploads)

**Important:** This is required for profile photo uploads.

1. **Sign up for free** at https://cloudinary.com/users/register/free
2. **Get your credentials** from the dashboard:
   - Cloud Name
   - API Key
   - API Secret
3. **Add to `.env`**:
   ```env
   CLOUDINARY_CLOUD_NAME=your-cloud-name
   CLOUDINARY_API_KEY=your-api-key
   CLOUDINARY_API_SECRET=your-api-secret
   ```

**Note:** Without Cloudinary, image upload will fail, but the rest of the app will work fine.

---

### Step 5: Set Up Email Service (Optional but Recommended)

For email verification and password reset.

#### Using Gmail:

1. Enable 2-factor authentication on your Google account
2. Generate an App Password: https://myaccount.google.com/apppasswords
3. Add to `.env`:
   ```env
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-16-character-app-password
   ```

#### Alternative: Use Ethereal Email (For Testing Only)

1. Go to https://ethereal.email/
2. Create a test account
3. Use the SMTP credentials provided

---

### Step 6: Start the Application

#### Development Mode (with auto-restart):

```bash
npm run dev
```

You should see:
```
Server running in development mode on port 5000
MongoDB Connected: localhost
```

#### Production Mode:

```bash
npm start
```

---

### Step 7: Verify Installation

#### Test 1: Health Check

Open browser or use curl:
```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "success": true,
  "message": "Dating App API is running",
  "timestamp": "2024-..."
}
```

#### Test 2: Run Automated Tests

```bash
node test-api.js
```

You should see all tests passing ✅

#### Test 3: Manual API Testing

**Register a user:**
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"test@example.com\",\"password\":\"password123\"}"
```

---

## 🐳 Full Docker Installation (Alternative)

If you prefer using Docker for everything:

### Step 1: Create .env file

```bash
cp .env.example .env
```

Edit `.env` and set:
```env
MONGODB_URI=mongodb://admin:admin123@mongodb:27017/dating-app?authSource=admin
```

### Step 2: Build and Run

```bash
docker-compose up --build
```

All services will start:
- API on port 5000
- MongoDB on port 27017
- Redis on port 6379 (optional)

### Step 3: Verify

```bash
curl http://localhost:5000/api/health
```

---

## 🔧 Troubleshooting

### Issue: "Cannot find module" errors

**Solution:**
```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Issue: MongoDB connection error

**Solutions:**
1. Check if MongoDB is running:
   ```bash
   # Windows
   sc query MongoDB
   
   # macOS
   brew services list
   
   # Linux
   systemctl status mongod
   ```

2. Verify connection string in `.env`
3. Try connecting manually: `mongosh`

### Issue: Port 5000 already in use

**Solution:** Change port in `.env`:
```env
PORT=5001
```

### Issue: ECONNREFUSED errors

**Solution:** Make sure MongoDB is running before starting the app

### Issue: Cloudinary upload fails

**Solution:** 
1. Verify credentials in `.env`
2. Check Cloudinary dashboard for correct API keys
3. Ensure cloud name has no typos

---

## ✅ Verification Checklist

Before proceeding to development, verify:

- [ ] All dependencies installed (`node_modules` folder exists)
- [ ] `.env` file created with all variables
- [ ] MongoDB is running and accessible
- [ ] Server starts without errors
- [ ] Health check endpoint responds
- [ ] Can register a user via API
- [ ] Cloudinary credentials are valid (if testing image upload)

---

## 📚 Next Steps After Installation

1. **Read QUICKSTART.md** for quick API testing
2. **Review README.md** for complete documentation
3. **Check PROJECT_SUMMARY.md** for feature overview
4. **Test the API** using Postman or the test script
5. **Start building your frontend!**

---

## 🆘 Getting Help

If you encounter issues:

1. **Check logs** in `logs/error.log`
2. **Run diagnostic**: `node test-api.js`
3. **Verify environment**: All `.env` variables are set
4. **Review documentation**: README.md, QUICKSTART.md
5. **Check MongoDB connection**: Ensure it's running

---

## 🎉 Success Indicators

Your installation is successful when:

✅ `npm run dev` starts without errors  
✅ `http://localhost:5000/api/health` returns success  
✅ MongoDB connection message appears in console  
✅ `node test-api.js` passes all tests  
✅ Can register and login users  

---

**Congratulations! Your Dating App Backend is ready! 🚀**

Now you can:
- Build your frontend
- Test features with Postman
- Deploy to production
- Customize features

Happy coding! 💻❤️

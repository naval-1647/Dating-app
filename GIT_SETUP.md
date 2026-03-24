# Git Setup & GitHub Deployment

## 📁 What Will Be Pushed to GitHub

### ✅ Files & Folders to INCLUDE
```
controllers/          ← All API controllers
models/              ← Database models
routes/              ← API routes
middleware/          ← Express middleware
utils/               ← Helper utilities
validators/          ← Input validators
config/              ← Configuration files
docs/                ← API documentation

server.js            ← Main server file
package.json         ← Dependencies (MUST HAVE)
.env.example         ← Example env (NO SECRETS)
.gitignore           ← Git ignore rules
README.md            ← Project documentation
QUICKSTART.md        ← Setup guide
API_EXAMPLES.md      ← API usage examples
docker-compose.yml   ← Docker setup
Dockerfile           ← Docker image
```

### ❌ Files/Folders that Will be IGNORED
```
node_modules/        ← Installed packages (recreated via npm install)
.env                 ← NEVER push this (has secrets)
logs/                ← Log files
*.log                ← All log files
dist/                ← Build output
build/               ← Build output
uploads/             ← User uploads
.vscode/             ← IDE settings
.idea/               ← IDE settings
package-lock.json    ← Optional (recreated)
.DS_Store            ← macOS files
```

---

## 🚀 Step-by-Step Git Setup

### Step 1: Initialize Git Repository

```bash
cd "c:\Users\HP\Desktop\dating app"
git init
```

### Step 2: Add All Files to Staging

```bash
git add .
```

**Verify what will be pushed:**
```bash
git status
```

You should see all files EXCEPT those in `.gitignore`

### Step 3: Create Initial Commit

```bash
git commit -m "Initial commit: Dating app backend with authentication, profiles, swipes, matches, chat, and notifications"
```

### Step 4: Add GitHub Remote

Replace `YOUR_USERNAME` with your GitHub username:

```bash
git remote add origin https://github.com/YOUR_USERNAME/Dating-app.git
```

**Verify:**
```bash
git remote -v
```

### Step 5: Push to GitHub

```bash
git branch -M main
git push -u origin main
```

---

## 🔐 Important Security Notes

### ✅ DO THIS:
- ✅ Only push `.env.example` (without real credentials)
- ✅ Always use `.gitignore` to exclude `.env`
- ✅ Never commit sensitive files

### ❌ DON'T DO THIS:
- ❌ Never push `.env` file (contains JWT_SECRET, email passwords, API keys)
- ❌ Never push `node_modules/`
- ❌ Never push log files or build artifacts

---

## 📝 Example .env.example (Safe to Push)

This file is already created but check it:

```env
# Server Configuration
NODE_ENV=development
PORT=5000

# Database
MONGODB_URI=mongodb://localhost:27017/dating-app

# JWT Secrets (CHANGE IN PRODUCTION)
JWT_SECRET=your-secret-key-change-this
JWT_ACCESS_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d

# Email Configuration (CHANGE IF NEEDED)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Cloudinary
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Frontend
FRONTEND_URL=http://localhost:3000

# Socket.io
SOCKET_CORS_ORIGIN=http://localhost:3000
```

---

## 🔍 Verify Before Pushing

Run these commands to verify everything is correct:

```bash
# Show what will be pushed
git status

# Show detailed changes
git diff --cached

# Count files
git ls-files | wc -l

# List all files that will be pushed
git ls-files
```

---

## 📊 Expected File Count

You should have approximately **40-50 files** being pushed (excluding node_modules which has 1000+ files)

---

## 🐛 Troubleshooting

### If you accidentally pushed .env:

```bash
# Remove from git history
git rm --cached .env
git commit -m "Remove .env from tracking"
git push

# Prevent future commits
echo ".env" >> .gitignore
git add .gitignore
git commit -m "Update .gitignore"
git push
```

### If you need to change remote URL:

```bash
git remote set-url origin https://github.com/new-username/Dating-app.git
```

### If branch name is different:

```bash
# See current branch
git branch -a

# Rename local branch
git branch -m old-name new-name

# Push new branch
git push -u origin new-name
```

---

## ✨ After Push

1. Go to https://github.com/YOUR_USERNAME/Dating-app
2. Verify files are present (no node_modules, no .env)
3. Create a nice README
4. Add topics/tags to repository
5. Configure branch protection rules (optional)

---

## 📦 For Cloning Later

After pushing, anyone can clone and run:

```bash
git clone https://github.com/YOUR_USERNAME/Dating-app.git
cd Dating-app
npm install
cp .env.example .env
# Edit .env with your credentials
npm run dev
```

---

## 🎯 Quick Command Summary

```bash
# Complete workflow
cd "c:\Users\HP\Desktop\dating app"
git init
git add .
git commit -m "Initial commit: Dating app backend"
git remote add origin https://github.com/YOUR_USERNAME/Dating-app.git
git branch -M main
git push -u origin main

# Future commits
git add .
git commit -m "Your message"
git push
```

---

## Next Steps

1. **Replace YOUR_USERNAME** in remote URL
2. **Run all commands above** in terminal
3. **Verify on GitHub** that files are pushed correctly
4. **Add GitHub collaborators** if needed
5. **Set up CI/CD** workflows (optional)

Done! 🎉

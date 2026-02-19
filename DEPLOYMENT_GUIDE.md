# Optional Bookings App - Deployment Guide

## 🎯 Complete Independence - Run Anywhere

This guide will help you run your Optional Bookings app on your own computer or server, completely independent of any subscription.

---

## 📦 What's Included

```
optional-bookings/
├── app/                      # Next.js application
│   ├── api/                 # Backend API routes
│   ├── history/             # Submission history page
│   └── page.js              # Main booking form
├── lib/
│   └── db.js                # SQLite database setup
├── components/              # UI components (Shadcn)
├── data/
│   └── app.db              # SQLite database (created on first run)
├── package.json            # Dependencies
└── README.md               # Documentation
```

---

## 🚀 Quick Start (Local Computer)

### Prerequisites

1. **Install Node.js** (v18 or higher)
   - Download from: https://nodejs.org/
   - Check installation: `node --version`

2. **Install Yarn** (package manager)
   ```bash
   npm install -g yarn
   ```

### Installation Steps

1. **Extract the ZIP file** to your desired location

2. **Open Terminal/Command Prompt** in the extracted folder

3. **Install dependencies:**
   ```bash
   yarn install
   ```

4. **Start the application:**
   ```bash
   yarn dev
   ```

5. **Open your browser:**
   - Navigate to: `http://localhost:3000`
   - The app is now running! 🎉

### Stop the App
- Press `Ctrl + C` in the terminal

---

## 🌐 Deploy to Your Own Server

### Option 1: Deploy to Vercel (Free & Easy)

1. Create account at https://vercel.com
2. Install Vercel CLI:
   ```bash
   npm install -g vercel
   ```
3. In your project folder:
   ```bash
   vercel
   ```
4. Follow prompts - your app will be live in minutes!

### Option 2: Deploy to Any Server (VPS/Cloud)

**Requirements:**
- Linux server (Ubuntu recommended)
- Node.js 18+
- PM2 (process manager)

**Setup:**
```bash
# Install dependencies
yarn install

# Build for production
yarn build

# Install PM2
npm install -g pm2

# Start with PM2
pm2 start npm --name "optional-bookings" -- start

# Make it auto-start on reboot
pm2 startup
pm2 save
```

**Access:** `http://your-server-ip:3000`

### Option 3: Deploy with Docker

**Create Dockerfile:**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile
COPY . .
RUN yarn build
EXPOSE 3000
CMD ["yarn", "start"]
```

**Build & Run:**
```bash
docker build -t optional-bookings .
docker run -p 3000:3000 -v $(pwd)/data:/app/data optional-bookings
```

---

## 💾 Database Information

- **Type:** SQLite (single file database)
- **Location:** `./data/app.db`
- **Backup:** Simply copy the `app.db` file
- **Reset:** Delete `app.db` - it will be recreated with fresh data

**To backup your data:**
```bash
# Create backup
cp data/app.db data/app.db.backup

# Restore backup
cp data/app.db.backup data/app.db
```

---

## 🔧 Configuration

### Change Port
Edit `package.json`:
```json
"dev": "next dev --hostname 0.0.0.0 --port 3000"
```
Change `3000` to your desired port.

### Environment Variables
Create `.env.local` file:
```
NEXT_PUBLIC_BASE_URL=http://your-domain.com
```

---

## 📱 Access from Other Devices (Local Network)

1. Start the app: `yarn dev`
2. Find your computer's IP address:
   - **Windows:** `ipconfig` (look for IPv4)
   - **Mac/Linux:** `ifconfig` or `ip addr`
3. On other devices, navigate to: `http://YOUR_IP:3000`

**Example:** `http://192.168.1.100:3000`

---

## 🔒 Production Deployment Best Practices

### 1. Use Production Build
```bash
yarn build
yarn start
```

### 2. Setup HTTPS (SSL Certificate)
Use Nginx or Caddy as reverse proxy with Let's Encrypt SSL.

**Example Nginx config:**
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 3. Setup Firewall
```bash
# Ubuntu/Debian
sudo ufw allow 3000
sudo ufw enable
```

---

## 📊 Export Your Data

### Export to CSV
1. Go to: `http://localhost:3000/history`
2. Click "Export CSV" button
3. Save the file to your computer

### Direct Database Access
Use SQLite browser: https://sqlitebrowser.org/

1. Download and install
2. Open `data/app.db`
3. View/export all tables

---

## 🆘 Troubleshooting

### Port Already in Use
```bash
# Kill process on port 3000
# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux:
lsof -ti:3000 | xargs kill -9
```

### Dependencies Not Installing
```bash
# Clear cache and reinstall
rm -rf node_modules
rm yarn.lock
yarn install
```

### Database Issues
```bash
# Reset database
rm data/app.db
# Restart app - fresh database will be created
```

---

## 📞 System Requirements

**Minimum:**
- 1 GB RAM
- 500 MB disk space
- Node.js 18+

**Recommended:**
- 2 GB RAM
- 1 GB disk space
- Modern browser (Chrome, Firefox, Safari, Edge)

---

## 🔄 Updating the App

1. Keep your `data/app.db` file safe (backup)
2. Replace all other files with new version
3. Run `yarn install` again
4. Restart the app

---

## 📄 License

This is YOUR app - use it however you want:
- ✅ Run on unlimited devices
- ✅ Modify the code
- ✅ Deploy anywhere
- ✅ No subscription needed
- ✅ Completely independent

---

## 🎉 You're All Set!

Your app is now:
- ✅ Running independently
- ✅ Data stored locally in SQLite
- ✅ No external dependencies
- ✅ Works offline (after initial setup)
- ✅ Complete ownership

**Need help?** Check the README.md file for more details.

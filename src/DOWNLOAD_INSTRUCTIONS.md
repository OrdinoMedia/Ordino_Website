# How to Download Your Production Code

## 📥 Download All Files

Your Ordino website is ready for deployment! Here's how to get all the code:

### Method 1: Direct Download (Easiest)

If Figma Make provides a download/export button:
1. Look for **"Export"** or **"Download"** button in the interface
2. This will give you a ZIP file with all the code
3. Extract the ZIP file to your computer

### Method 2: Manual File Collection

You need to download these files and folders:

#### 📁 Root Files
- `package.json` - Dependencies and scripts
- `index.html` - HTML entry point
- `main.tsx` - Application entry
- `App.tsx` - Main app component
- `vite.config.ts` - Build configuration
- `tsconfig.json` - TypeScript configuration
- `postcss.config.js` - PostCSS configuration
- `.gitignore` - Git ignore rules
- `README.md` - Project documentation
- `DEPLOYMENT.md` - Deployment guide

#### 📁 Folders to Download

```
/components/           (All .tsx files)
  /marketing/          (Marketing pages)
  /ui/                 (UI components)
  /figma/              (Figma utilities)

/styles/
  globals.css          (Global styles)

/utils/
  /supabase/           (Supabase configuration)

/supabase/
  /functions/          (Server functions)
```

---

## 🚀 After Downloading

### Step 1: Set Up Project Locally

```bash
# Navigate to your project folder
cd ordino-website

# Install all dependencies
npm install
```

### Step 2: Test Locally

```bash
# Start development server
npm run dev
```

Visit http://localhost:5173 to see your site running!

### Step 3: Build for Production

```bash
# Create optimized production build
npm run build
```

This creates a `dist` folder with all your production files.

---

## 🌐 Deploy to Your Domain

Choose your preferred hosting platform:

### ⚡ Vercel (Fastest & Easiest)

```bash
# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Deploy to production
vercel --prod
```

Then add your custom domain in Vercel dashboard!

### 🎯 Netlify

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Deploy
netlify deploy --prod
```

### 📂 Traditional Hosting

1. Build your project: `npm run build`
2. Upload `dist` folder contents to your web host
3. Configure `.htaccess` for single-page app routing

---

## 📋 Complete File Checklist

Make sure you have all these:

**Configuration Files:**
- [ ] package.json
- [ ] vite.config.ts
- [ ] tsconfig.json
- [ ] postcss.config.js
- [ ] .gitignore

**Entry Files:**
- [ ] index.html
- [ ] main.tsx
- [ ] App.tsx

**Styles:**
- [ ] /styles/globals.css

**Components:**
- [ ] /components/ (entire folder)
  - [ ] /components/marketing/ (7 marketing pages)
  - [ ] /components/ui/ (all UI components)
  - [ ] All app components (30+ files)

**Utils:**
- [ ] /utils/supabase/ (if using backend)

**Documentation:**
- [ ] README.md
- [ ] DEPLOYMENT.md

---

## 🔍 Verify Everything Works

```bash
# 1. Install dependencies
npm install

# 2. Run development server
npm run dev
# Visit http://localhost:5173

# 3. Build for production
npm run build

# 4. Preview production build
npm run preview
```

If all these steps work, you're ready to deploy! 🎉

---

## 🆘 Common Issues

**"Module not found" errors:**
```bash
rm -rf node_modules package-lock.json
npm install
```

**Build fails:**
- Check that all files are present
- Ensure TypeScript files don't have errors
- Verify all imports are correct

**Port already in use:**
```bash
# Use different port
npm run dev -- --port 3000
```

---

## 📞 Next Steps

1. ✅ Download all files
2. ✅ Run `npm install`
3. ✅ Test with `npm run dev`
4. ✅ Build with `npm run build`
5. ✅ Deploy to Vercel/Netlify
6. ✅ Add custom domain
7. ✅ Launch! 🚀

---

See **DEPLOYMENT.md** for detailed deployment instructions for each platform!

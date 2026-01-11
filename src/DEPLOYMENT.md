# Ordino Website - Deployment Guide

This guide will help you deploy your Ordino website to a custom domain.

## 📦 What's Included

All production-ready code including:
- React components (App.tsx and all components)
- Styling (Tailwind CSS v4 with custom brand colors)
- Configuration files (package.json, vite.config.ts, etc.)
- Marketing pages (Home, Features, Benefits, Support, Resources, About, Legal)
- Authentication system
- Complete application functionality

## 🚀 Quick Deploy Options

### Option 1: Deploy to Vercel (Recommended - Easiest)

**Step 1:** Download all files to your local computer

**Step 2:** Install dependencies
```bash
npm install
```

**Step 3:** Test locally (optional)
```bash
npm run dev
```
Visit http://localhost:5173 to preview

**Step 4:** Deploy to Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
vercel

# For production deployment
vercel --prod
```

**Step 5:** Add your custom domain
- Go to your project in Vercel dashboard
- Settings → Domains
- Add your custom domain
- Follow DNS configuration instructions

**Vercel will provide:**
- Automatic HTTPS
- Global CDN
- Automatic deployments
- Free SSL certificate

---

### Option 2: Deploy to Netlify

**Step 1:** Build your project
```bash
npm install
npm run build
```

**Step 2:** Deploy to Netlify

**Via Netlify CLI:**
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Deploy
netlify deploy

# Production deploy
netlify deploy --prod
```

**Via Netlify Dashboard:**
1. Go to [netlify.com](https://netlify.com)
2. Drag and drop the `dist` folder
3. Or connect your Git repository

**Step 3:** Add custom domain
- Go to Site settings → Domain management
- Add custom domain
- Configure DNS records

---

### Option 3: Deploy to GitHub Pages

**Step 1:** Create GitHub repository
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin YOUR_REPO_URL
git push -u origin main
```

**Step 2:** Update `vite.config.ts`
```typescript
export default defineConfig({
  base: '/your-repo-name/', // Add this line
  // ... rest of config
});
```

**Step 3:** Install gh-pages
```bash
npm install --save-dev gh-pages
```

**Step 4:** Add deploy script to `package.json`
```json
{
  "scripts": {
    "deploy": "vite build && gh-pages -d dist"
  }
}
```

**Step 5:** Deploy
```bash
npm run deploy
```

**Step 6:** Configure custom domain
- Add `CNAME` file in `public/` folder with your domain
- Configure DNS at your domain registrar

---

### Option 4: Traditional Web Hosting (cPanel, etc.)

**Step 1:** Build the project
```bash
npm install
npm run build
```

**Step 2:** Upload to hosting
- Upload entire `dist` folder contents to your web hosting
- Typically to `public_html` or `www` directory

**Step 3:** Configure server
Create `.htaccess` file in root:
```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

---

## 🔧 Environment Variables

If you're using Supabase (for backend functionality):

**Step 1:** Create `.env` file
```env
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

**Step 2:** Add to your hosting platform
- **Vercel:** Project Settings → Environment Variables
- **Netlify:** Site Settings → Environment Variables
- **GitHub Pages:** Use GitHub Secrets

---

## 🌐 Custom Domain Setup

### DNS Configuration

**For Vercel:**
```
A Record: @ → 76.76.21.21
CNAME: www → cname.vercel-dns.com
```

**For Netlify:**
```
A Record: @ → 75.2.60.5
CNAME: www → your-site.netlify.app
```

**For GitHub Pages:**
```
A Records:
185.199.108.153
185.199.109.153
185.199.110.153
185.199.111.153

CNAME: www → your-username.github.io
```

### Popular Domain Registrars
- [Namecheap](https://namecheap.com)
- [Google Domains](https://domains.google)
- [GoDaddy](https://godaddy.com)
- [Cloudflare](https://cloudflare.com)

---

## 📋 Pre-Deployment Checklist

- [ ] All files downloaded
- [ ] `npm install` completed successfully
- [ ] Local test (`npm run dev`) works
- [ ] Build test (`npm run build`) successful
- [ ] Environment variables configured (if using Supabase)
- [ ] Domain purchased and ready
- [ ] Hosting platform account created

---

## 🛠 Build Commands Reference

```bash
# Install dependencies
npm install

# Development server
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

---

## 📞 Support Resources

- **Vercel Docs:** https://vercel.com/docs
- **Netlify Docs:** https://docs.netlify.com
- **Vite Docs:** https://vitejs.dev
- **React Docs:** https://react.dev

---

## ⚡ Performance Tips

1. **Enable Compression:** Most platforms enable this by default
2. **Use CDN:** Vercel and Netlify include CDN automatically
3. **Monitor Performance:** Use tools like Google PageSpeed Insights
4. **Keep Dependencies Updated:** Regularly update packages

---

## 🎯 Recommended: Vercel Deployment

For the easiest and fastest deployment with minimal configuration:

```bash
# One-time setup
npm install -g vercel
vercel login

# Every deployment
vercel --prod
```

Then add your custom domain in the Vercel dashboard!

---

Good luck with your deployment! 🚀

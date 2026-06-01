# AetherLynx Hosting & Custom Domain Setup Guide

This guide will show you how to host your new AetherLynx landing page and dashboard for **$0/month** (completely free hosting) and connect your custom domain without needing to pay for a Framer subscription.

---

## Option 1: Drag-and-Drop Deploy on Netlify (Easiest)

Netlify allows you to publish websites instantly by dragging and dropping a folder. No terminal commands, no Git repository, and no coding required.

### Step 1: Create a Netlify Account
1. Go to [netlify.com](https://www.netlify.com/) and sign up for a free account.

### Step 2: Upload Your Files
1. Open your file explorer and locate your `aetherlynx` project folder:
   `/Users/bhoomisahay/Library/Mobile Documents/com~apple~CloudDocs/Downloads/aetherlynx`
2. Open Netlify's web dashboard and go to the **Sites** tab.
3. Scroll to the bottom where you see the **"Drag and drop your site folder here"** box.
4. Drag your entire `aetherlynx` folder into that box.
5. In 5 seconds, your site will be live on a temporary URL (like `https://random-name.netlify.app`).

---

## Option 2: Deploy to Vercel (Recommended for Scale)

Vercel is the premier hosting platform for static websites. You can deploy it using the Vercel CLI directly from your terminal.

### Step 1: Install Vercel CLI
Open your terminal and run:
```bash
npm install -g vercel
```

### Step 2: Run Deploy Command
Navigate to your project directory (or let the terminal run it):
```bash
cd "/Users/bhoomisahay/Library/Mobile Documents/com~apple~CloudDocs/Downloads/aetherlynx"
vercel
```
1. It will prompt you to log in (or create an account).
2. Answer the prompts:
   - *Set up and deploy?* **Yes**
   - *Which scope?* **[Your Name/Account]**
   - *Link to existing project?* **No**
   - *What name?* **aetherlynx**
   - *In which directory is your code located?* **./**
   - *Want to modify settings?* **No**
3. Vercel will upload the files, and it will be live immediately on a free `.vercel.app` domain!
4. To release it to production, run:
   ```bash
   vercel --prod
   ```

---

## Pointing Your Custom Domain (Namecheap, GoDaddy, Cloudflare, etc.)

Once your site is deployed to Vercel or Netlify, you can connect your custom domain (e.g., `yourcompany.com`) for free.

### Step 1: Add the Domain in Your Hosting Dashboard
- **On Netlify**: Go to **Site Configuration** > **Domain management** > **Add custom domain**. Enter your domain (e.g., `yourcompany.com`).
- **On Vercel**: Go to **Project Settings** > **Domains**. Enter your domain and click **Add**.

### Step 2: Update DNS Records on Your Domain Registrar
Log into your domain registrar (GoDaddy, Namecheap, Cloudflare, Name.com, etc.), go to the **DNS Zone Editor** or **DNS Settings** for your domain, and add these two records:

#### 1. Apex Domain (e.g., `yourcompany.com`)
This points your base domain to the hosting provider's servers.

*   **Type**: `A`
*   **Name/Host**: `@` (or leave blank)
*   **Value/IP Address**:
    *   **Vercel**: `76.76.21.21`
    *   **Netlify**: `75.2.60.5`
*   **TTL**: Automatic or `3600`

#### 2. WWW Subdomain (e.g., `www.yourcompany.com`)
This redirects WWW visitors to your apex domain.

*   **Type**: `CNAME`
*   **Name/Host**: `www`
*   **Value/Target**:
    *   **Vercel**: `cname.vercel-dns.com`
    *   **Netlify**: `[your-netlify-site-name].netlify.app`
*   **TTL**: Automatic or `3600`

---

## 🔒 Free HTTPS / SSL
Once your DNS records propagate (typically takes between 5 minutes and a few hours):
- Vercel or Netlify will **automatically generate a free Let's Encrypt SSL Certificate** for you.
- Your website will immediately load securely under `https://yourcompany.com` with the green padlocked connection.
- You will pay **$0** for certificate renewals, hosting server resources, or bandwidth (within their generous free-tier limits, which easily cover millions of visitors).

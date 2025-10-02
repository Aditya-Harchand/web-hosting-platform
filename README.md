# Web Hosting Platform MVP 🚀

A drag-and-drop web hosting platform that allows users to deploy static websites easily.

## Features

- ✅ User authentication (register/login)
- ✅ Drag & drop file upload
- ✅ Automatic site deployment
- ✅ Subdomain generation
- ✅ User dashboard
- ✅ Site management

## Quick Start

1. **Install dependencies:**
   ```bash
   # Run the setup script
   setup.bat
   
   # Or manually:
   npm run install-all
   ```

2. **Start the platform:**
   ```bash
   npm run dev
   ```

3. **Access the platform:**
   - Frontend Dashboard: http://localhost:3000
   - Backend API: http://localhost:5000
   - Deployed Sites: http://localhost:3001/{subdomain}

## How to Deploy a Site

1. Create an account or login
2. Enter a site name
3. Upload a ZIP file containing your website (HTML, CSS, JS)
4. Your site will be available at `http://localhost:3001/{sitename}`

## Project Structure

```
web host/
├── backend/          # Node.js API server
├── frontend/         # Next.js dashboard
├── nginx/           # Nginx configuration
├── sites/           # Deployed websites
├── uploads/         # Temporary upload storage
└── package.json     # Root workspace config
```

## Tech Stack

- **Backend:** Node.js, Express, SQLite, JWT
- **Frontend:** Next.js, React, Tailwind CSS
- **File Handling:** Multer, extract-zip
- **Web Server:** Nginx (for serving sites)

## Next Steps for Full Platform

1. **Add Nginx Integration:** Configure Nginx to serve deployed sites
2. **Custom Domains:** Allow users to connect their own domains
3. **SSL Certificates:** Automatic HTTPS with Let's Encrypt
4. **Backend Hosting:** Support for Node.js/Python apps with Docker
5. **Website Builder:** Integrate drag-and-drop visual editor
6. **Scaling:** Add Kubernetes/Docker Swarm support
7. **Billing:** Integrate payment system (Stripe/Razorpay)

## Development

- Backend runs on port 5000
- Frontend runs on port 3000
- Sites are served on port 3001 (requires Nginx)

## Database

Uses SQLite for simplicity. Tables:
- `users` - User accounts
- `sites` - Deployed websites

## Security Notes

- Change JWT_SECRET in production
- Add rate limiting
- Implement file type validation
- Add CORS restrictions
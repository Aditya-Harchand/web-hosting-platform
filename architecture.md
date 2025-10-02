# 🏗️ Web Hosting Platform - System Architecture

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        USERS                                    │
│              (Upload / Drag & Drop Sites)                      │
└─────────────────────┬───────────────────────────────────────────┘
                      │ HTTPS/Dashboard
┌─────────────────────▼───────────────────────────────────────────┐
│                 FRONTEND LAYER                                  │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │   Dashboard     │  │  File Uploader  │  │ Website Builder │ │
│  │ (React/Next.js) │  │   (Drag&Drop)   │  │   (GrapesJS)    │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────┬───────────────────────────────────────────┘
                      │ API Calls
┌─────────────────────▼───────────────────────────────────────────┐
│                  BACKEND LAYER                                  │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │      Auth       │  │  File Upload    │  │   Deployment    │ │
│  │   (JWT/Auth)    │  │ (Multer/S3)     │  │    Service      │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────┬───────────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────────┐
│                 DATABASE LAYER                                  │
│  ┌─────────────────┐              ┌─────────────────────────────┐│
│  │   PostgreSQL    │              │        File Storage         ││
│  │ (Users/Sites)   │              │    (Local/S3/Sites)         ││
│  └─────────────────┘              └─────────────────────────────┘│
└─────────────────────┬───────────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────────────┐
│              HOSTING INFRASTRUCTURE                             │
│  ┌─────────────────┐              ┌─────────────────────────────┐│
│  │ Nginx Reverse   │              │     Docker Containers       ││
│  │ Proxy/Router    │◄────────────►│   (Static + Backend Apps)   ││
│  │                 │              │                             ││
│  │ Routes:         │              │ site1.host.com → Container1 ││
│  │ /{subdomain}    │              │ site2.host.com → Container2 ││
│  └─────────────────┘              └─────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
                      │
                      ▼
            site1.yourhost.com / customdomain.com
```

## 🚀 Data Flow

1. **User Registration/Login** → JWT token → Access dashboard
2. **File Upload** → Multer processes → Stored in uploads/
3. **Deployment** → Extract files → Deploy to sites/{subdomain}
4. **Nginx Routing** → Routes /{subdomain} → Serves static files
5. **Backend Apps** → Docker containers → Reverse proxy routing

## 🛠️ Technology Stack

### Frontend (Port 3000)
- **Framework:** Next.js + React
- **Styling:** Tailwind CSS
- **Builder:** GrapesJS (drag & drop)
- **HTTP Client:** Axios

### Backend (Port 5000)
- **Runtime:** Node.js + Express
- **Authentication:** JWT + bcrypt
- **File Upload:** Multer
- **Deployment:** extract-zip + fs-extra

### Database
- **Primary:** PostgreSQL (users, sites, billing)
- **Cache:** Redis (sessions, temp data)

### Infrastructure
- **Web Server:** Nginx (reverse proxy)
- **Containerization:** Docker + Docker Compose
- **File Storage:** Local filesystem / AWS S3
- **Orchestration:** Kubernetes (production)

## 📁 Directory Structure

```
web host/
├── backend/              # Node.js API server
│   ├── services/         # Business logic
│   ├── Dockerfile        # Container config
│   └── server.js         # Main server
├── frontend/             # Next.js dashboard
│   ├── components/       # React components
│   ├── pages/           # Next.js pages
│   └── Dockerfile       # Container config
├── nginx/               # Web server config
├── sites/               # Deployed websites
├── uploads/             # Temporary storage
└── docker-compose.yml   # Multi-container setup
```

## 🔧 Deployment Types

### Static Sites
- HTML/CSS/JS files
- Served directly by Nginx
- URL: `localhost:3001/{subdomain}`

### Backend Apps
- Node.js/Python applications
- Containerized with Docker
- Reverse proxy routing

## 🚀 Scaling Strategy

### Horizontal Scaling
- Load balancer (HAProxy/AWS ALB)
- Multiple backend instances
- Database clustering (PostgreSQL)

### Container Orchestration
- Kubernetes for production
- Auto-scaling based on traffic
- Health checks and monitoring

### CDN Integration
- Cloudflare for global delivery
- Static asset caching
- DDoS protection

## 🔒 Security Features

- JWT authentication
- File type validation
- Container isolation
- HTTPS/SSL certificates
- Rate limiting
- CORS protection
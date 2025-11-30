# Deployment Guide - CodeSync Live

## Prerequisites

- Node.js 18+
- npm or yarn
- Git (for version control)
- Docker (optional, for containerized deployment)
- Vercel account (recommended for frontend)
- AWS/Railway account (for backend services)

## Local Development Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create `.env.local`:

```bash
cp .env.example .env.local
```

Edit `.env.local` and add:

```
NEXT_PUBLIC_OPENAI_API_KEY=your_api_key_here
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

### 3. Run Development Server

```bash
npm run dev
```

Access at `http://localhost:3000`

## Production Deployment

### Option 1: Vercel Deployment (Recommended)

Vercel is optimized for Next.js applications.

#### Steps:

1. **Connect GitHub repository**
   ```bash
   git push origin main
   ```

2. **Go to vercel.com and sign in**

3. **Import project**
   - Click "New Project"
   - Select your GitHub repository
   - Click "Import"

4. **Configure environment variables**
   - Navigate to Settings → Environment Variables
   - Add:
     - `NEXT_PUBLIC_OPENAI_API_KEY=your_key`
     - `NEXT_PUBLIC_API_URL=your_api_url`

5. **Deploy**
   - Click "Deploy"
   - Wait for build to complete
   - Your app is live at `<project>.vercel.app`

#### With Vercel CLI:

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Production deployment
vercel --prod
```

### Option 2: Docker Deployment

Create a `Dockerfile` in the root directory:

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci --only=production

# Build application
COPY . .
RUN npm run build

# Expose port
EXPOSE 3000

# Start application
CMD ["npm", "start"]
```

Build and run:

```bash
# Build image
docker build -t codesync-live:latest .

# Run container
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_OPENAI_API_KEY=your_key \
  codesync-live:latest

# Or use docker-compose
docker-compose up -d
```

### Option 3: Railway.app Deployment

1. **Create Railway account** at railway.app

2. **Connect GitHub repository**

3. **Create new project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Select your repository

4. **Configure environment variables**
   - In Railway dashboard, add environment variables
   - `NEXT_PUBLIC_OPENAI_API_KEY`
   - `NEXT_PUBLIC_API_URL`

5. **Deploy**
   - Railway automatically deploys on push
   - Access at `<project>.up.railway.app`

### Option 4: AWS Deployment

#### Using EC2:

1. **Launch EC2 instance**
   - AMI: Ubuntu Server 22.04
   - Instance type: t3.micro or larger
   - Security group: Allow ports 22, 80, 443

2. **Connect and setup**
   ```bash
   ssh -i your-key.pem ubuntu@your-instance-ip
   
   # Update system
   sudo apt update && sudo apt upgrade -y
   
   # Install Node.js
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt install -y nodejs
   
   # Install Git
   sudo apt install -y git
   
   # Clone repository
   git clone <your-repo-url>
   cd codesync-live
   
   # Install dependencies
   npm install
   
   # Build
   npm run build
   
   # Start with PM2
   sudo npm install -g pm2
   pm2 start npm --name "codesync" -- start
   pm2 startup
   pm2 save
   ```

3. **Setup Nginx reverse proxy**
   ```bash
   sudo apt install -y nginx
   ```

   Create `/etc/nginx/sites-available/codesync`:

   ```nginx
   server {
       listen 80;
       server_name your-domain.com;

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

   Enable site:
   ```bash
   sudo ln -s /etc/nginx/sites-available/codesync /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

4. **Setup SSL with Let's Encrypt**
   ```bash
   sudo apt install -y certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

#### Using AWS Lambda + API Gateway:

1. **Package application**
   ```bash
   npm run build
   zip -r lambda-deployment.zip .next node_modules package.json
   ```

2. **Create Lambda function**
   - Runtime: Node.js 18
   - Upload deployment ZIP
   - Handler: `index.handler`

3. **Setup API Gateway**
   - Create REST API
   - Create proxy resource
   - Connect to Lambda function

## Monitoring & Maintenance

### Application Monitoring

1. **Monitor dashboard (Vercel)**
   - Visit dashboard.vercel.com
   - Check deployments and analytics
   - View error logs

2. **Application Logs**
   ```bash
   # Locally
   npm run dev 2>&1 | tee app.log
   
   # With PM2
   pm2 logs codesync
   ```

3. **Performance Monitoring**
   - Use Vercel Analytics
   - Monitor Web Vitals
   - Check API response times

### Scaling Considerations

- **Horizontal scaling**: Deploy multiple instances behind load balancer
- **CDN**: Use Cloudflare R2 for static assets
- **Database optimization**: Index frequently queried fields
- **Caching strategy**: Implement Redis caching for sessions

### Database Setup

For production, setup PostgreSQL:

```bash
# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Create database
sudo -u postgres createdb codesync_prod

# Create user
sudo -u postgres createuser codesync_user
sudo -u postgres psql -c "ALTER USER codesync_user WITH PASSWORD 'secure_password';"
```

Update connection string:
```
DATABASE_URL=postgresql://codesync_user:secure_password@localhost:5432/codesync_prod
```

## Security Checklist

- [ ] Environment variables configured
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] Input validation implemented
- [ ] XSS protection enabled
- [ ] CSRF tokens configured
- [ ] SSL/TLS certificates installed
- [ ] Database backups configured
- [ ] Regular security updates applied
- [ ] API authentication implemented

## Performance Optimization

### Before Deployment

1. **Run builds check**
   ```bash
   npm run build
   ```

2. **Check bundle size**
   ```bash
   npm run build -- --analyze
   ```

3. **Test locally**
   ```bash
   npm run build
   npm start
   ```

### After Deployment

1. **Monitor metrics**
   - Check page load times
   - Monitor API latencies
   - Track error rates

2. **Optimize images**
   - Use Next.js Image component
   - Compress static assets
   - Implement lazy loading

3. **Code splitting**
   - Analyze bundle usage
   - Remove unused dependencies
   - Implement dynamic imports

## Troubleshooting

### Build Fails
```bash
# Clear cache and rebuild
rm -rf .next node_modules
npm install
npm run build
```

### Out of Memory
```bash
# Increase Node memory
NODE_OPTIONS=--max_old_space_size=2048 npm run build
```

### Connection Issues
- Check environment variables
- Verify network connectivity
- Check firewall rules
- Review API endpoints

## Support

For deployment issues:
1. Check application logs
2. Review error messages
3. Consult deployment platform documentation
4. Open GitHub issue for bugs

---

**Last Updated**: December 2024

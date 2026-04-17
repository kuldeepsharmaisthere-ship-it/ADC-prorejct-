# Circuit Lab - Deployment & Configuration Guide

## Quick Deployment Checklist

### ✅ Pre-Deployment (Local Testing)

```bash
# 1. Install dependencies
npm install

# 2. Run development server
npm run dev

# 3. Test in browser
# Visit: http://localhost:3000/circuit-lab

# 4. Verify functionality
# - Load different circuits
# - Run simulation
# - Check performance (60+ FPS)
# - Test controls
# - Verify graphs update

# 5. Check build
npm run build

# 6. Preview production build (optional)
npm start
```

### ✅ Deployment Steps

```bash
# For Vercel (Recommended)
npm install -g vercel
vercel

# For Docker
docker build -t circuit-lab .
docker run -p 3000:3000 circuit-lab

# For Traditional Hosting
npm run build
# Upload .next/ folder and package.json
# Run: npm start
```

---

## Environment Configuration

### Optional Environment Variables

Create `.env.local`:
```env
# Circuit Lab Configuration (Optional)
NEXT_PUBLIC_APP_NAME=Circuit Lab
NEXT_PUBLIC_ENABLE_ANALYTICS=false
NEXT_PUBLIC_MAX_HISTORY_POINTS=10000

# API Endpoints (if connecting to backend)
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WEBSOCKET_URL=ws://localhost:3001

# Feature Flags
NEXT_PUBLIC_ENABLE_EXPORT=true
NEXT_PUBLIC_ENABLE_SHARING=false
NEXT_PUBLIC_ENABLE_CLOUD_SAVE=false
```

---

## Browser Compatibility

### Verified Support

| Browser | Status | Notes |
|---------|--------|-------|
| Chrome 90+ | ✅ Full | Best performance |
| Firefox 88+ | ✅ Full | Good performance |
| Edge 90+ | ✅ Full | Chromium-based |
| Safari 14+ | ⚠️ Partial | WebGL 2.0 required |
| Mobile Chrome | 🟡 Working | Responsive layout |
| Mobile Firefox | 🟡 Working | Touch input pending |

### Requirements

- WebGL 2.0 support
- ES2020+ JavaScript
- 4GB+ RAM
- Modern GPU recommended

---

## Performance Optimization

### Hosting Recommendations

**Optimal:**
- Vercel (Next.js optimized)
- Netlify (with Node.js functions)
- AWS Amplify

**Good:**
- Cloud Run
- Heroku
- DigitalOcean

**Configuration Tips:**

```javascript
// next.config.ts - Production Build
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enable compression
  compress: true,
  
  // Optimize images
  images: {
    unoptimized: true, // For static export if needed
  },
  
  // Custom webpack for optimization
  webpack: (config) => {
    config.optimization.splitChunks.cacheGroups = {
      ...config.optimization.splitChunks.cacheGroups,
      three: {
        test: /[\\/]node_modules[\\/]three[\\/]/,
        name: 'three-vendor',
        priority: 10,
      },
    };
    return config;
  },
};

export default nextConfig;
```

---

## Integration with Your ADC Platform

### Adding to Navigation

In your main navigation component:

```typescript
// components/layout/Navigation.tsx
const navItems = [
  { href: "/", label: "Dashboard", icon: Home },
  { href: "/notes", label: "Notes", icon: BookOpen },
  { href: "/practice", label: "Practice", icon: Code },
  { href: "/simulation", label: "Simulation", icon: Zap },
  { href: "/circuit-lab", label: "Circuit Lab", icon: Cpu },  // ← Add this
  { href: "/revision", label: "Revision", icon: RotateCw },
];
```

### Styling Integration

The Circuit Lab uses the same styling system:

```tsx
// Uses your existing Tailwind config
// Uses your existing Framer Motion setup
// Uses your existing icon library (Lucide)

// To customize colors, update:
// src/components/3d/CircuitLab.tsx - Search for color classes
// className="bg-slate-900" → your color preference
```

### Database Integration (Optional)

If you want to save circuits:

```typescript
// Example: Save circuit endpoint
app.post('/api/circuits', async (req, res) => {
  const { userId, circuit } = req.body;
  
  // Save to database
  const saved = await db.circuits.create({
    userId,
    circuit: JSON.stringify(circuit),
    createdAt: new Date(),
  });
  
  res.json(saved);
});

// In CircuitLab.tsx, add save functionality
const handleSaveCircuit = async () => {
  await fetch('/api/circuits', {
    method: 'POST',
    body: JSON.stringify({
      userId: currentUser.id,
      circuit: circuit,
    }),
  });
};
```

---

## Monitoring & Analytics

### Performance Monitoring

```typescript
// Add to CircuitLab.tsx
import { performance } from 'perf_hooks';

const measurePerformance = () => {
  const entries = performance.getEntriesByType('measure');
  console.log('Performance Metrics:', entries);
};

// Or use Web Vitals
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';

getCLS(console.log);
getFID(console.log);
getFCP(console.log);
getLCP(console.log);
getTTFB(console.log);
```

### Error Logging

```typescript
// Add error boundary in CircuitLab
import { useEffect } from 'react';

useEffect(() => {
  const handleError = (error: ErrorEvent) => {
    console.error('Circuit Lab Error:', error);
    // Send to error tracking service
    // Example: Sentry, LogRocket, etc.
  };
  
  window.addEventListener('error', handleError);
  return () => window.removeEventListener('error', handleError);
}, []);
```

---

## Database Schema (If Storing Circuits)

```typescript
// Prisma schema example
model Circuit {
  id          String    @id @default(cuid())
  userId      String
  name        String
  description String?
  components  Json      // Store component array
  wires       Json      // Store wire array
  parameters  Json      // Store parameters
  isPublic    Boolean   @default(false)
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  user        User      @relation(fields: [userId], references: [id])
  
  @@index([userId])
}

model SimulationHistory {
  id          String    @id @default(cuid())
  userId      String
  circuitId   String
  timeData    Json      // Array of time points
  componentData Json    // Record of component states
  createdAt   DateTime  @default(now())
  
  @@index([userId])
  @@index([circuitId])
}
```

---

## API Endpoints (Optional Backend)

```typescript
// GET /api/circuits
// List user's saved circuits

// GET /api/circuits/:id
// Get specific circuit

// POST /api/circuits
// Save new circuit
// Body: { name, description, components, wires, parameters }

// PUT /api/circuits/:id
// Update circuit
// Body: { name, description, components, wires, parameters }

// DELETE /api/circuits/:id
// Delete circuit

// POST /api/simulations/:circuitId
// Save simulation results
// Body: { timeData, componentData }

// GET /api/simulations/:circuitId
// Get simulation history
```

---

## Docker Deployment

```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source
COPY . .

# Build
RUN npm run build

# Expose port
EXPOSE 3000

# Start
CMD ["npm", "start"]
```

```bash
# Build and run
docker build -t circuit-lab .
docker run -p 3000:3000 circuit-lab
```

---

## SSL/HTTPS Configuration

For production:

```javascript
// next.config.ts
const nextConfig: NextConfig = {
  // Force HTTPS
  async redirects() {
    return [
      {
        source: '/:path*',
        destination: 'https://yourdomain.com/:path*',
        permanent: false,
      },
    ];
  },
};
```

---

## Rate Limiting (If Using API)

```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
});

app.post('/api/circuits', limiter, (req, res) => {
  // Handle circuit save
});
```

---

## Caching Strategy

```typescript
// next.config.ts
const nextConfig: NextConfig = {
  headers: async () => {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=3600, must-revalidate',
          },
        ],
      },
    ];
  },
};
```

---

## Backup & Recovery

### Regular Backups
```bash
# Backup circuit data
crontab -e
# Add: 0 2 * * * /backup/backup-circuits.sh

# Backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mongodump --out ./backups/backup_$DATE
tar -czf ./backups/backup_$DATE.tar.gz ./backups/backup_$DATE
```

---

## Zero-Downtime Deployment

```bash
# Using blue-green deployment
# 1. Deploy new version to staging
npm run build
npm run deploy:staging

# 2. Test thoroughly
npm run test:e2e

# 3. Switch traffic
npm run deploy:switch

# 4. Monitor
npm run monitor:health
```

---

## Health Checks

```typescript
// app/api/health/route.ts
export async function GET() {
  const health = {
    status: 'ok',
    timestamp: new Date(),
    circuits: await db.circuits.count(),
    uptime: process.uptime(),
  };
  
  return Response.json(health);
}

// Monitor with
// curl http://localhost:3000/api/health
```

---

## Rollback Strategy

If issues arise:

```bash
# Rollback to previous version
git revert HEAD
npm run build
npm run deploy

# Or use version control
npm version patch
git push origin main
```

---

## Security Checklist

- [ ] HTTPS/SSL enabled
- [ ] CORS properly configured
- [ ] Rate limiting implemented
- [ ] Input validation on all endpoints
- [ ] SQL injection prevention (if using DB)
- [ ] XSS protection
- [ ] CSRF protection
- [ ] Secure headers configured
- [ ] Environment variables secure
- [ ] Sensitive data not logged
- [ ] Access control implemented
- [ ] Regular security updates

---

## Production Build Optimization

```bash
# Build analysis
npm install --save-dev @next/bundle-analyzer

# next.config.ts
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});

module.exports = withBundleAnalyzer(nextConfig);

# Run with analysis
ANALYZE=true npm run build
```

---

## Monitoring Tools

Recommended

Integrations:
- **Sentry**: Error tracking
- **Vercel Analytics**: Performance monitoring
- **LogRocket**: Session replay
- **DataDog**: Infrastructure monitoring
- **New Relic**: Full-stack monitoring

---

## Troubleshooting Deployment Issues

### Build Fails
```bash
# Clear cache and rebuild
rm -rf .next
npm run build

# Check Node version
node --version  # Should be 18+
```

### Performance Issues
```bash
# Analyze bundle
ANALYZE=true npm run build

# Profile in production
NODE_OPTIONS='--prof' npm start
node --prof-process isolate-*.log > profile.txt
```

### Memory Leaks
```bash
# Monitor memory usage
node --inspect ./node_modules/.bin/next start
# Open chrome://inspect
```

---

## Hosting Platform Guides

### Vercel
```bash
vercel env add NEXT_PUBLIC_API_URL
vercel deploy
```

### Netlify
```toml
# netlify.toml
[build]
  command = "npm run build"
  functions = "netlify/functions"
  publish = ".next"
```

### AWS Amplify
```bash
amplify init
amplify publish
```

---

## Final Deployment Checklist

- [ ] All tests passing
- [ ] No console errors/warnings
- [ ] Performance acceptable (60+ FPS)
- [ ] Security headers configured
- [ ] Environment variables set
- [ ] Database/API connected
- [ ] Monitoring enabled
- [ ] Backups configured
- [ ] SSL certificate installed
- [ ] Rate limiting enabled
- [ ] CORS configured
- [ ] Error logging active
- [ ] Documentation updated
- [ ] Team notified
- [ ] Rollback plan ready

---

## Post-Deployment

### First 24 Hours
- Monitor error logs
- Check performance metrics
- Verify all features working
- Test on multiple browsers
- Gather user feedback

### Ongoing
- Weekly security updates
- Monthly performance reviews
- Quarterly feature releases
- Regular backups
- Continuous monitoring

---

## Support & Maintenance

For issues post-deployment:
1. Check error logs (Sentry, etc.)
2. Monitor performance (Web Vitals)
3. Review user feedback
4. Issue hotfixes if needed
5. Plan next release

---

**Circuit Lab is now ready for production deployment!**

Questions? Refer to other documentation files:
- CIRCUIT_LAB_README.md
- CIRCUIT_LAB_IMPLEMENTATION.md
- ARCHITECTURE.md

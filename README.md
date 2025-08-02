# CRM Application

A modern React CRM application built with TypeScript, Vite, and Tailwind CSS with API integration for client applications.

## Features

- User management with registration
- Ticket management system
- Client applications management
- Analytics dashboard
- API integration for external applications
- Modern UI with Tailwind CSS

## Project Structure

```
CRM/
├── src/                    # Frontend React application
│   ├── components/         # React components
│   ├── services/          # API services
│   ├── hooks/             # Custom React hooks
│   └── ...
├── server/                # Backend API server
│   ├── index.js          # Express server
│   └── package.json      # Server dependencies
├── examples/              # API integration examples
└── docs/                 # Documentation
```

## Development

### Frontend (React)

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Backend (API Server)

```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Start server
npm start

# Development mode with auto-restart
npm run dev
```

## API Integration

The CRM system provides a REST API for external applications to send client applications.

### Quick Start

1. Start the API server:
   ```bash
   cd server
   npm install
   npm start
   ```

2. Test the API:
   ```bash
   node examples/test-api.js
   ```

3. Integrate with your application using the provided examples.

### API Documentation

See `API_DOCUMENTATION.md` for complete API documentation.

## Deployment on Render

This project is configured for deployment on Render as a static site.

### Automatic Deployment

1. Push your code to GitHub
2. Connect your GitHub repository to Render
3. Render will automatically detect the static site configuration
4. The site will be deployed automatically on each push to the main branch

### Manual Deployment

1. Build the project: `npm run build`
2. Upload the `dist` folder to Render's static site service

## Environment Variables

### Frontend
No environment variables are required for the static application.

### Backend
- `PORT` - Server port (default: 3001)
- `NODE_ENV` - Environment (development/production)

## API Endpoints

### Applications
- `POST /api/applications` - Create new application
- `GET /api/applications` - Get applications list
- `PUT /api/applications/:id/status` - Update application status
- `GET /api/applications/stats` - Get applications statistics

### Users
- `GET /api/users` - Get users list
- `POST /api/users` - Create new user

### Health Check
- `GET /api/health` - Server health status

## Build Output

The build process creates a `dist` folder containing the static files ready for deployment. 
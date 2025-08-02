# CRM Application

A modern React CRM application built with TypeScript, Vite, and Tailwind CSS.

## Features

- User management
- Ticket management
- Analytics dashboard
- Modern UI with Tailwind CSS

## Development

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

No environment variables are required for this static application.

## Build Output

The build process creates a `dist` folder containing the static files ready for deployment. 
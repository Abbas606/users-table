# Use the same Node.js runtime for building and running the app.
FROM node:22-alpine3.22

# Keep the app and its workspace packages together in the container.
WORKDIR /app

# Copy manifests first so Docker can cache dependency installation between code changes.
COPY package.json package-lock.json ./
COPY backend/package.json backend/package.json
COPY frontend/package.json frontend/package.json
# Install the dependencies declared by all npm workspaces.
RUN npm ci

# Copy the app source and PostgreSQL schema into the image.
COPY backend backend
COPY frontend frontend
COPY db db

# Generate Prisma Client, then compile the backend and build the React frontend.
RUN npm run build

# Tell Node.js this container runs the built app, not development tooling.
ENV NODE_ENV=production

# Start Express; it serves both the API and the built frontend.
CMD ["npm", "start"]

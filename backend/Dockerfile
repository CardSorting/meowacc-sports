# Use Node.js 20 slim image
FROM node:20-slim

# Set working directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application code
COPY . .

# Build the TypeScript code
RUN npm run build

# Expose the port (GCP Cloud Run defaults to 8080, but we use PORT env var)
EXPOSE 3001

# Start the application
CMD ["npm", "start"]

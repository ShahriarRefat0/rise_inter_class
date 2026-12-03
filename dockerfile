# Use an official lightweight Node.js image
FROM node:22-alpine

# Set the working directory inside the container
WORKDIR /app
# Enable pnpm via corepack
RUN corepack enable

# Copy package files first (optimizes build caching)
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Install dependencies (Fixed typo: --frozen-lockfile)
RUN pnpm install --frozen-lockfile

# Copy the rest of your backend code
COPY . .

#prisma client generate
RUN pnpm exec prisma generate

# Expose the port your app runs on
EXPOSE 5000

# Command to start your backend
CMD ["pnpm", "dev"]
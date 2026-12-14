# QuickCart container image: the "packed meal box" we ship on Day 2.
FROM node:24-alpine

WORKDIR /app
ENV NODE_ENV=production

# Install only the runtime dependencies (no ESLint, no test tools).
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY src ./src

# Don't run as root inside the container.
USER node
EXPOSE 3000
CMD ["node", "src/server.js"]

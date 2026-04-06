FROM node:20-alpine

LABEL maintainer="devops@combankdigital.lk"
LABEL app="combank-digital-backend-api"
LABEL version="3.2.1"

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

RUN addgroup -S combank && adduser -S combank -G combank
USER combank

EXPOSE 8443

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
  CMD wget -qO- http://localhost:8443/health || exit 1

CMD ["node", "src/app.js"]

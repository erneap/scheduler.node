### Stage 1: Build ###
FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build -- --configuration=production

### Stage 2: Run ###
FROM nginx:1.31.1-alpine
ADD . /data/reports
COPY --from=build /app/dist/client/browser /usr/share/nginx/html/
COPY --from=build /app/scheduler.conf /etc/nginx/conf.d/scheduler.conf

RUN chown -R nginx:nginx /usr/share/nginx/html/

EXPOSE 7010
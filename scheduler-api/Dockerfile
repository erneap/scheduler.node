FROM node:24-alpine
RUN apk upgrade --no-cache
RUN mkdir -p /home/node/app/node_modules && chown -R node:node /home/node/app
WORKDIR /home/node/app
COPY package.json ./
USER node
RUN npm install
COPY --chown=node:node . .
RUN npm version patch
RUN npm run build
EXPOSE 7006
CMD [ "node", "dist/index.js"]
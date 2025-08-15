FROM node:18-alpine
WORKDIR /usr/src/app
# copy manifest files first to leverage Docker layer caching
COPY package.json package-lock.json* ./
# if you have no lockfile yet, this will still work
RUN npm install --omit=dev
COPY index.js ./
CMD ["node", "index.js"]

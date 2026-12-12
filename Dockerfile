# The data/ folder (fonts, images, words and data/load.ts) is private and not in git:
# it is mounted at runtime, so the TypeScript is compiled when the container starts.
FROM node:22-slim

ENV NODE_ENV=production

# canvas needs fontconfig to load the fonts of data/fonts
RUN apt-get update && apt-get install -y --no-install-recommends fontconfig && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json ./
RUN npm install && chown -R node:node /app

COPY --chown=node:node tsconfig.json ./
COPY --chown=node:node sources ./sources

ARG GIT_SHA=dev
ENV GIT_SHA=$GIT_SHA

USER node

CMD ["sh", "-c", "./node_modules/.bin/tsc && exec node build/sources/main.js"]

# compila Angular y sirve el resultado con nginx, que también pasa /api, /admin y /media a Django
FROM node:22-alpine AS build
WORKDIR /app
# sin esto el CLI se queda colgado al final enviando estadísticas de uso
ENV NG_CLI_ANALYTICS=false CI=true
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npx ng build --configuration production

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/frontend/browser /usr/share/nginx/html

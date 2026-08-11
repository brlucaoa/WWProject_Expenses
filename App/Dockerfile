FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build

FROM httpd:2.4-alpine

COPY --from=build /app/dist /usr/local/apache2/htdocs/

EXPOSE 80

CMD ["httpd-foreground"]


FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev

COPY . .

RUN mkdir -p uploads/categories uploads/products uploads/reviews

ENV NODE_ENV=development

EXPOSE 5000

CMD ["npm", "start"]

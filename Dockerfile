FROM node:22-alpine

WORKDIR /home/app

COPY package*.json ./
RUN npm install

COPY . .

ENV MONGO_URL="mongodb://admin:password@mongodb:27017/?authSource=admin"

EXPOSE 3000

CMD ["node","/home/app/server.js"]
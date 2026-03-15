FROM node:18

WORKDIR /app

COPY . .

RUN echo "Installing dependencies..."

EXPOSE 5000

CMD ["node", "-e", "console.log('CloudGuard AI container running')"]
# Sử dụng Node.js phiên bản 18 (hoặc 20) chuẩn Alpine cho nhẹ
FROM node:18-alpine

# Thư mục làm việc bên trong container
WORKDIR /usr/src/app

# Copy package.json và cài đặt thư viện
COPY package*.json ./
RUN npm install

# Copy toàn bộ mã nguồn vào container
COPY . .

# Mở port 5000
EXPOSE 5000

# Khởi chạy server ở chế độ dev (sử dụng nodemon)
CMD [ "npm", "run", "dev" ]
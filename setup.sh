#!/bin/bash
set -e

echo "Updating system packages..."
sudo apt-get update -y

echo "Installing Nginx..."
sudo apt-get install -y nginx

echo "Installing Node.js 20..."
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

echo "Installing global dependencies (PM2, Turbo)..."
sudo npm install -g pm2 turbo typescript

echo "Setting up project directory..."
mkdir -p ~/Rhinover
cd ~/Rhinover

echo "Extracting project..."
tar -xzf ~/deploy.tar.gz

echo "Installing project dependencies..."
npm install

echo "Building the project..."
npm run build

echo "Starting Backend with PM2..."
cd backend
pm2 start ecosystem.config.js
pm2 save
pm2 startup | grep -v "PM2" | sudo bash || true

echo "Setup Complete!"
pm2 status

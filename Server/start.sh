#!/bin/bash
cd /Users/taozeyu/Desktop/map/Server
lsof -ti :3000 | xargs kill 2>/dev/null
sleep 1
nohup node server.js > server.log 2>&1 &
echo "服务器已启动 PID:$!"

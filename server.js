const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// 游戏状态
const gameState = {
    players: new Map(),
    lightPoints: [],
    worldSize: { width: 3000, height: 3000 }
};

// 生成光点
function generateLightPoints() {
    const lightCount = 3000;
    for (let i = 0; i < lightCount; i++) {
        gameState.lightPoints.push({
            id: uuidv4(),
            x: Math.random() * gameState.worldSize.width - gameState.worldSize.width / 2,
            y: Math.random() * gameState.worldSize.height - gameState.worldSize.height / 2,
            size: Math.random() * 1.5 + 0.5,
            brightness: Math.random() * 0.6 + 0.4,
            twinkle: Math.random() * Math.PI * 2,
            alpha: 0,
            maxAlpha: Math.random() * 0.8 + 0.2,
            fadeInSpeed: Math.random() * 0.02 + 0.01
        });
    }
}

// 生成随机出生位置
function getRandomSpawnPosition() {
    const margin = 200;
    return {
        x: Math.random() * (gameState.worldSize.width - margin * 2) - gameState.worldSize.width / 2 + margin,
        y: Math.random() * (gameState.worldSize.height - margin * 2) - gameState.worldSize.height / 2 + margin
    };
}

// 检查玩家碰撞
function checkPlayerCollisions() {
    const players = Array.from(gameState.players.values());
    
    for (let i = 0; i < players.length; i++) {
        for (let j = i + 1; j < players.length; j++) {
            const player1 = players[i];
            const player2 = players[j];
            
            const distance = Math.sqrt(
                Math.pow(player1.x - player2.x, 2) + Math.pow(player1.y - player2.y, 2)
            );
            
            const collisionDistance = (player1.size + player2.size) * 0.8;
            
            if (distance < collisionDistance) {
                // 较大的玩家吞噬较小的玩家
                if (player1.size > player2.size) {
                    player1.size += player2.size * 0.5;
                    player1.energy += player2.energy * 0.8;
                    gameState.players.delete(player2.id);
                    io.to(player2.id).emit('playerEaten');
                    io.to(player1.id).emit('playerAte', { size: player2.size, energy: player2.energy });
                } else if (player2.size > player1.size) {
                    player2.size += player1.size * 0.5;
                    player2.energy += player1.energy * 0.8;
                    gameState.players.delete(player1.id);
                    io.to(player1.id).emit('playerEaten');
                    io.to(player2.id).emit('playerAte', { size: player1.size, energy: player1.energy });
                }
            }
        }
    }
}

// 检查光点收集
function checkLightPointCollection(player) {
    for (let i = gameState.lightPoints.length - 1; i >= 0; i--) {
        const light = gameState.lightPoints[i];
        const distance = Math.sqrt(
            Math.pow(light.x - player.x, 2) + Math.pow(light.y - player.y, 2)
        );
        
        if (distance < player.size + light.size) {
            // 收集光点
            player.energy += 20;
            player.size = 3 + Math.sqrt(player.energy) * 0.5;
            
            // 移除光点并生成新的
            gameState.lightPoints.splice(i, 1);
            const newLight = {
                id: uuidv4(),
                x: Math.random() * gameState.worldSize.width - gameState.worldSize.width / 2,
                y: Math.random() * gameState.worldSize.height - gameState.worldSize.height / 2,
                size: Math.random() * 1.5 + 0.5,
                brightness: Math.random() * 0.6 + 0.4,
                twinkle: Math.random() * Math.PI * 2,
                alpha: 0,
                maxAlpha: Math.random() * 0.8 + 0.2,
                fadeInSpeed: Math.random() * 0.02 + 0.01
            };
            gameState.lightPoints.push(newLight);
            
            return true;
        }
    }
    return false;
}

// 游戏循环
function gameLoop() {
    // 检查玩家碰撞
    checkPlayerCollisions();
    
    // 更新所有玩家
    gameState.players.forEach(player => {
        // 检查光点收集
        if (checkLightPointCollection(player)) {
            io.to(player.id).emit('lightCollected');
        }
        
        // 更新光点渐显效果
        gameState.lightPoints.forEach(light => {
            if (light.alpha < light.maxAlpha) {
                light.alpha = Math.min(light.maxAlpha, light.alpha + light.fadeInSpeed);
            }
            light.twinkle += 0.02;
        });
    });
    
    // 广播游戏状态
    io.emit('gameState', {
        players: Array.from(gameState.players.values()),
        lightPoints: gameState.lightPoints
    });
}

// Socket.io 连接处理
io.on('connection', (socket) => {
    console.log('玩家连接:', socket.id);
    
    // 创建新玩家
    const spawnPos = getRandomSpawnPosition();
    const player = {
        id: socket.id,
        x: spawnPos.x,
        y: spawnPos.y,
        vx: 0,
        vy: 0,
        size: 3,
        energy: 0,
        color: getRandomColor(),
        growthStage: 0,
        maxTrailLength: 20,
        lastUpdate: Date.now()
    };
    
    gameState.players.set(socket.id, player);
    
    // 发送初始游戏状态
    socket.emit('init', {
        playerId: socket.id,
        worldSize: gameState.worldSize,
        player: player
    });
    
    // 处理玩家移动
    socket.on('playerMove', (data) => {
        const player = gameState.players.get(socket.id);
        if (player) {
            player.x = data.x;
            player.y = data.y;
            player.vx = data.vx;
            player.vy = data.vy;
            player.lastUpdate = Date.now();
        }
    });
    
    // 处理玩家脉冲
    socket.on('playerPulse', () => {
        const player = gameState.players.get(socket.id);
        if (player) {
            // 脉冲收集光点
            checkLightPointCollection(player);
        }
    });
    
    // 处理断开连接
    socket.on('disconnect', () => {
        console.log('玩家断开连接:', socket.id);
        gameState.players.delete(socket.id);
    });
});

// 生成随机颜色
function getRandomColor() {
    const colors = [
        '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57',
        '#ff9ff3', '#54a0ff', '#5f27cd', '#00d2d3', '#ff9f43',
        '#ff6348', '#2ed573', '#1e90ff', '#ff4757', '#ffa502'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
}

// 静态文件服务
app.use(express.static(path.join(__dirname)));

// 启动服务器
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`服务器运行在端口 ${PORT}`);
    generateLightPoints();
    setInterval(gameLoop, 1000 / 60); // 60 FPS
});

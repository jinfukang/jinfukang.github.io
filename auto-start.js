const express = require('express');
const { spawn } = require('child_process');
const path = require('path');

const app = express();
const PORT = 8080;

// 静态文件服务
app.use(express.static(path.join(__dirname)));

// 检查游戏服务器是否运行
let gameServer = null;
let serverRunning = false;

function startGameServer() {
    if (serverRunning) return;
    
    console.log('正在启动游戏服务器...');
    gameServer = spawn('node', ['server.js'], {
        stdio: 'pipe',
        cwd: __dirname
    });
    
    gameServer.stdout.on('data', (data) => {
        console.log(`游戏服务器: ${data}`);
        if (data.toString().includes('服务器运行在端口')) {
            serverRunning = true;
            console.log('游戏服务器启动成功！');
        }
    });
    
    gameServer.stderr.on('data', (data) => {
        console.error(`游戏服务器错误: ${data}`);
    });
    
    gameServer.on('close', (code) => {
        console.log(`游戏服务器退出，代码: ${code}`);
        serverRunning = false;
        gameServer = null;
    });
    
    gameServer.on('error', (err) => {
        console.error('启动游戏服务器失败:', err);
        serverRunning = false;
    });
}

// 检查游戏服务器状态
function checkGameServer() {
    const http = require('http');
    const req = http.request({
        hostname: 'localhost',
        port: 3000,
        path: '/',
        method: 'HEAD'
    }, (res) => {
        if (!serverRunning) {
            serverRunning = true;
            console.log('检测到游戏服务器已运行');
        }
    });
    
    req.on('error', () => {
        if (serverRunning) {
            serverRunning = false;
            console.log('游戏服务器未运行，尝试启动...');
            startGameServer();
        }
    });
    
    req.end();
}

// 路由处理
app.get('/', (req, res) => {
    if (serverRunning) {
        res.redirect('/index.html');
    } else {
        res.send(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>暗宙成长 - 启动中</title>
                <meta charset="UTF-8">
                <style>
                    body { 
                        background: #000; 
                        color: #fff; 
                        font-family: Arial; 
                        text-align: center; 
                        padding: 50px;
                    }
                    .spinner {
                        border: 4px solid #333;
                        border-top: 4px solid #4a90e2;
                        border-radius: 50%;
                        width: 40px;
                        height: 40px;
                        animation: spin 1s linear infinite;
                        margin: 20px auto;
                    }
                    @keyframes spin {
                        0% { transform: rotate(0deg); }
                        100% { transform: rotate(360deg); }
                    }
                </style>
            </head>
            <body>
                <h1>暗宙成长</h1>
                <div class="spinner"></div>
                <p>正在启动游戏服务器...</p>
                <p>请稍候，页面将自动跳转</p>
                <script>
                    setTimeout(() => location.reload(), 2000);
                </script>
            </body>
            </html>
        `);
    }
});

app.get('/status', (req, res) => {
    res.json({ 
        gameServerRunning: serverRunning,
        timestamp: new Date().toISOString()
    });
});

// 启动启动器服务器
app.listen(PORT, () => {
    console.log(`启动器服务器运行在 http://localhost:${PORT}`);
    console.log('正在检查游戏服务器状态...');
    
    // 立即检查一次
    checkGameServer();
    
    // 每5秒检查一次
    setInterval(checkGameServer, 5000);
    
    // 尝试启动游戏服务器
    setTimeout(() => {
        if (!serverRunning) {
            startGameServer();
        }
    }, 1000);
});

// 优雅关闭
process.on('SIGINT', () => {
    console.log('\n正在关闭服务器...');
    if (gameServer) {
        gameServer.kill();
    }
    process.exit(0);
});

class MultiplayerManager {
    constructor() {
        this.socket = null;
        this.playerId = null;
        this.players = new Map();
        this.lightPoints = [];
        this.worldSize = { width: 3000, height: 3000 };
        this.connected = false;
    }
    
    connect() {
        this.socket = io();
        
        this.socket.on('connect', () => {
            console.log('已连接到服务器');
            this.connected = true;
        });
        
        this.socket.on('disconnect', () => {
            console.log('与服务器断开连接');
            this.connected = false;
        });
        
        this.socket.on('init', (data) => {
            this.playerId = data.playerId;
            this.worldSize = data.worldSize;
            console.log('玩家ID:', this.playerId);
        });
        
        this.socket.on('gameState', (data) => {
            this.updateGameState(data);
        });
        
        this.socket.on('playerEaten', () => {
            console.log('你被其他玩家吃掉了！');
            // 可以添加游戏结束逻辑
        });
        
        this.socket.on('playerAte', (data) => {
            console.log('你吃掉了其他玩家！获得大小:', data.size, '能量:', data.energy);
        });
        
        this.socket.on('lightCollected', () => {
            // 光点收集反馈
        });
    }
    
    updateGameState(data) {
        // 更新其他玩家
        this.players.clear();
        data.players.forEach(playerData => {
            if (playerData.id !== this.playerId) {
                this.players.set(playerData.id, playerData);
            }
        });
        
        // 更新光点
        this.lightPoints = data.lightPoints;
    }
    
    sendPlayerMove(x, y, vx, vy) {
        if (this.socket && this.connected) {
            this.socket.emit('playerMove', { x, y, vx, vy });
        }
    }
    
    sendPlayerPulse() {
        if (this.socket && this.connected) {
            this.socket.emit('playerPulse');
        }
    }
    
    getOtherPlayers() {
        return Array.from(this.players.values());
    }
    
    getLightPoints() {
        return this.lightPoints;
    }
    
    isConnected() {
        return this.connected;
    }
}

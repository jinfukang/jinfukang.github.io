class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.cosmos = new Cosmos(this.canvas);
        this.gravity = new GravitySystem();
        this.audio = new AudioSystem();
        this.multiplayer = new MultiplayerManager();
        
        // 角色在世界坐标中的初始位置
        this.player = new Particle(0, 0, 'player');
        this.otherPlayers = [];
        
        this.mouseX = this.canvas.width / 2;
        this.mouseY = this.canvas.height / 2;
        this.lastTime = 0;
        this.running = false;
        
        // 相机位置（锁定视角）
        this.cameraX = this.player.x - this.canvas.width / 2;
        this.cameraY = this.player.y - this.canvas.height / 2;
        
        this.setupEventListeners();
        this.init();
    }
    
    async init() {
        await this.audio.init();
        this.multiplayer.connect();
        this.start();
    }
    
    setupEventListeners() {
        // 鼠标移动
        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mouseX = e.clientX - rect.left;
            this.mouseY = e.clientY - rect.top;
        });
        
        // 触摸移动
        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            const rect = this.canvas.getBoundingClientRect();
            const touch = e.touches[0];
            this.mouseX = touch.clientX - rect.left;
            this.mouseY = touch.clientY - rect.top;
        });
        
        // 点击/触摸 - 能量脉冲
        this.canvas.addEventListener('click', (e) => {
            this.audio.resume();
            this.handlePulse();
        });
        
        this.canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.audio.resume();
            this.handlePulse();
        });
        
        // 键盘控制
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                this.handlePulse();
            }
        });
        
        // 窗口大小变化
        window.addEventListener('resize', () => {
            this.cosmos.resizeCanvas();
        });
    }
    
    handlePulse() {
        if (!this.gravity.canPulse()) return;
        
        const lightPoints = this.cosmos.getLightPoints();
        const consumedEnergies = this.gravity.pulse(this.player, lightPoints);
        
        consumedEnergies.forEach(energy => {
            this.player.addEnergy(energy.amount, energy.type);
            this.audio.playSound('energyCollect');
        });
        
        if (consumedEnergies.length > 0) {
            this.audio.playSound('pulse');
        }
        
        this.updateEnergyDisplay();
    }
    
    
    updateEnergyDisplay() {
        const energyFill = document.getElementById('energyFill');
        // 使用对数缩放显示能量，避免能量过高时进度条过满
        const energyRatio = Math.min(1, Math.log10(this.player.energy + 1) / 3);
        energyFill.style.width = `${energyRatio * 100}%`;
    }
    
    update(deltaTime) {
        // 将屏幕坐标转换为世界坐标
        const worldMouseX = this.mouseX + this.cameraX;
        const worldMouseY = this.mouseY + this.cameraY;
        
        this.player.update(deltaTime, worldMouseX, worldMouseY);
        
        // 发送玩家位置到服务器
        if (this.multiplayer.isConnected()) {
            this.multiplayer.sendPlayerMove(
                this.player.x, 
                this.player.y, 
                this.player.vx, 
                this.player.vy
            );
        }
        
        // 更新相机位置（锁定视角）
        this.cameraX = this.player.x - this.canvas.width / 2;
        this.cameraY = this.player.y - this.canvas.height / 2;
        
        // 更新其他玩家
        this.otherPlayers = this.multiplayer.getOtherPlayers();
        
        // 使用服务器端的光点数据
        const lightPoints = this.multiplayer.isConnected() ? 
            this.multiplayer.getLightPoints() : 
            this.cosmos.getLightPoints();
        
        this.gravity.update(deltaTime, this.player, lightPoints);
        
        // 检查光点收集（仅在单机模式下）
        if (!this.multiplayer.isConnected()) {
            const energyType = this.cosmos.consumeLightPoint(this.player.x, this.player.y, this.player.size + 10);
            if (energyType) {
                this.player.addEnergy(20, energyType);
                this.audio.playSound('energyCollect');
                this.updateEnergyDisplay();
            }
        }
    }
    
    render() {
        this.cosmos.render(this.cameraX, this.cameraY);
        
        // 渲染光点
        this.renderLightPoints();
        
        // 渲染其他玩家
        this.renderOtherPlayers();
        
        // 角色始终在屏幕中央渲染
        const screenX = this.canvas.width / 2;
        const screenY = this.canvas.height / 2;
        
        // 保存当前状态
        this.ctx.save();
        
        // 将角色渲染在屏幕中央
        this.ctx.translate(screenX - this.player.x, screenY - this.player.y);
        this.player.render(this.ctx);
        this.gravity.renderPulseEffect(this.ctx, this.player);
        
        // 恢复状态
        this.ctx.restore();
    }
    
    renderLightPoints() {
        const lightPoints = this.multiplayer.isConnected() ? 
            this.multiplayer.getLightPoints() : 
            this.cosmos.getLightPoints();
            
        lightPoints.forEach(light => {
            const screenX = light.x - this.cameraX;
            const screenY = light.y - this.cameraY;
            
            // 只渲染在屏幕范围内的光点
            if (screenX > -50 && screenX < this.canvas.width + 50 &&
                screenY > -50 && screenY < this.canvas.height + 50) {
                
                // 渐显效果
                if (light.alpha < light.maxAlpha) {
                    light.alpha = Math.min(light.maxAlpha, light.alpha + light.fadeInSpeed);
                }
                
                light.twinkle += 0.02;
                const twinkleFactor = Math.sin(light.twinkle) * 0.3 + 0.7;
                const alpha = light.brightness * twinkleFactor * light.alpha;
                
                this.ctx.fillStyle = `rgba(135, 206, 235, ${alpha})`;
                this.ctx.beginPath();
                this.ctx.arc(screenX, screenY, light.size, 0, Math.PI * 2);
                this.ctx.fill();
            }
        });
    }
    
    renderOtherPlayers() {
        this.otherPlayers.forEach(otherPlayer => {
            const screenX = otherPlayer.x - this.cameraX;
            const screenY = otherPlayer.y - this.cameraY;
            
            // 只渲染在屏幕范围内的其他玩家
            if (screenX > -100 && screenX < this.canvas.width + 100 &&
                screenY > -100 && screenY < this.canvas.height + 100) {
                
                // 渲染其他玩家
                this.ctx.fillStyle = otherPlayer.color;
                this.ctx.beginPath();
                this.ctx.arc(screenX, screenY, otherPlayer.size, 0, Math.PI * 2);
                this.ctx.fill();
                
                // 渲染玩家名称（可选）
                this.ctx.fillStyle = '#ffffff';
                this.ctx.font = '12px Arial';
                this.ctx.textAlign = 'center';
                this.ctx.fillText(`玩家 ${otherPlayer.id.substring(0, 6)}`, screenX, screenY - otherPlayer.size - 10);
            }
        });
    }
    
    gameLoop(currentTime) {
        if (!this.running) return;
        
        const deltaTime = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;
        
        this.update(deltaTime);
        this.render();
        
        requestAnimationFrame((time) => this.gameLoop(time));
    }
    
    start() {
        this.running = true;
        this.lastTime = performance.now();
        requestAnimationFrame((time) => this.gameLoop(time));
    }
    
    stop() {
        this.running = false;
    }
}

// 启动游戏
document.addEventListener('DOMContentLoaded', () => {
    new Game();
});

class Particle {
    constructor(x, y, type = 'player') {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.type = type;
        this.size = type === 'player' ? 3 : 2;
        this.energy = 0;
        this.maxEnergy = Infinity; // 无上限成长
        this.growthStage = 0;
        this.trail = [];
        this.maxTrailLength = 20;
        this.baseSize = 3; // 基础大小
        
        this.setupByType();
    }
    
    getRandomColor() {
        const colors = [
            '#ff6b6b', // 红色
            '#4ecdc4', // 青色
            '#45b7d1', // 蓝色
            '#96ceb4', // 绿色
            '#feca57', // 黄色
            '#ff9ff3', // 粉色
            '#54a0ff', // 亮蓝
            '#5f27cd', // 紫色
            '#00d2d3', // 青绿
            '#ff9f43', // 橙色
            '#ff6348', // 橙红
            '#2ed573', // 亮绿
            '#1e90ff', // 天蓝
            '#ff4757', // 深红
            '#ffa502'  // 金黄
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }
    
    setupByType() {
        switch (this.type) {
            case 'player':
                // 随机选择颜色，不会随体积变化
                this.color = this.getRandomColor();
                this.glowColor = this.color;
                console.log('角色初始颜色:', this.color); // 调试信息
                break;
            case 'stardust':
                this.color = '#4a90e2';
                this.glowColor = '#87ceeb';
                break;
            case 'core':
                this.color = '#ff6b6b';
                this.glowColor = '#ffa500';
                break;
            case 'quantum':
                this.color = '#7b68ee';
                this.glowColor = '#da70d6';
                break;
            case 'darkmatter':
                this.color = '#2c2c2c';
                this.glowColor = '#696969';
                break;
        }
    }
    
    update(deltaTime, mouseX, mouseY) {
        if (this.type === 'player') {
            this.updatePlayerMovement(mouseX, mouseY, deltaTime);
        }
        
        this.updateTrail();
        this.updateGrowth();
    }
    
    updatePlayerMovement(mouseX, mouseY, deltaTime) {
        const targetX = mouseX;
        const targetY = mouseY;
        
        const dx = targetX - this.x;
        const dy = targetY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 1) {
            const speed = 150; // 恒定速度
            this.vx = (dx / distance) * speed;
            this.vy = (dy / distance) * speed;
        } else {
            // 当接近目标时，逐渐减速
            this.vx *= 0.9;
            this.vy *= 0.9;
            
            // 如果速度很小，直接停止
            if (Math.abs(this.vx) < 0.1) this.vx = 0;
            if (Math.abs(this.vy) < 0.1) this.vy = 0;
        }
        
        this.x += this.vx * deltaTime;
        this.y += this.vy * deltaTime;
        
        // 角色永远在屏幕中央，不需要边界检查
    }
    
    updateTrail() {
        this.trail.push({ x: this.x, y: this.y, time: Date.now() });
        
        if (this.trail.length > this.maxTrailLength) {
            this.trail.shift();
        }
        
        // 清理过期的轨迹点
        const now = Date.now();
        this.trail = this.trail.filter(point => now - point.time < 1000);
    }
    
    updateGrowth() {
        if (this.type !== 'player') return;
        
        // 根据能量计算成长阶段
        if (this.energy >= 0 && this.growthStage < 1) {
            this.growthStage = 1; // 微小阶段
            this.maxTrailLength = 25;
        } else if (this.energy >= 50 && this.growthStage < 2) {
            this.growthStage = 2; // 小型阶段
            this.maxTrailLength = 35;
        } else if (this.energy >= 150 && this.growthStage < 3) {
            this.growthStage = 3; // 中型阶段
            this.maxTrailLength = 50;
        } else if (this.energy >= 300 && this.growthStage < 4) {
            this.growthStage = 4; // 大型阶段
            this.maxTrailLength = 70;
        } else if (this.energy >= 500 && this.growthStage < 5) {
            this.growthStage = 5; // 巨型阶段
            this.maxTrailLength = 100;
        }
        
        // 根据能量计算当前大小
        this.size = this.baseSize + Math.sqrt(this.energy) * 0.5;
        this.size = Math.max(this.baseSize, this.size);
    }
    
    addEnergy(amount, type) {
        if (this.type !== 'player') return;
        
        this.energy += amount; // 无上限成长
        // 颜色保持不变，不随成长变化
        console.log('角色颜色保持不变:', this.color); // 调试信息
    }
    
    render(ctx) {
        if (this.type === 'player') {
            this.renderPlayer(ctx);
        } else {
            this.renderEnergy(ctx);
        }
    }
    
    renderPlayer(ctx) {
        // 渲染轨迹
        this.renderTrail(ctx);
        
        // 渲染核心（取消外发光和光环效果）
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        
        // 调试信息（每100帧输出一次）
        if (Math.random() < 0.01) {
            console.log('渲染时角色颜色:', this.color, '能量:', this.energy);
        }
    }
    
    renderTrail(ctx) {
        for (let i = 0; i < this.trail.length - 1; i++) {
            const point = this.trail[i];
            const nextPoint = this.trail[i + 1];
            const alpha = (i / this.trail.length) * 0.5;
            
            ctx.strokeStyle = `${this.glowColor}${Math.floor(alpha * 255).toString(16).padStart(2, '0')}`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(point.x, point.y);
            ctx.lineTo(nextPoint.x, nextPoint.y);
            ctx.stroke();
        }
    }
    
    
    renderEnergy(ctx) {
        const glowRadius = this.size * 2;
        const gradient = ctx.createRadialGradient(
            this.x, this.y, 0,
            this.x, this.y, glowRadius
        );
        gradient.addColorStop(0, `${this.color}80`);
        gradient.addColorStop(1, `${this.color}00`);
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, glowRadius, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
    
    getEnergy() {
        return this.energy;
    }
    
    getGrowthStage() {
        return this.growthStage;
    }
}

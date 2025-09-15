class Cosmos {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.nebula = [];
        this.lightPoints = [];
        
        this.resizeCanvas();
        this.generateNebula();
        this.generateLightPoints();
        
        window.addEventListener('resize', () => this.resizeCanvas());
    }
    
    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    generateLightPoints() {
        const lightCount = 3000; // 密度增加20倍 (原来150个，现在3000个)
        for (let i = 0; i < lightCount; i++) {
            this.lightPoints.push({
                x: Math.random() * this.canvas.width * 3 - this.canvas.width, // 扩展到3倍区域
                y: Math.random() * this.canvas.height * 3 - this.canvas.height,
                size: Math.random() * 1.5 + 0.5,
                brightness: Math.random() * 0.6 + 0.4,
                twinkle: Math.random() * Math.PI * 2,
                alpha: 0, // 渐显效果
                maxAlpha: Math.random() * 0.8 + 0.2,
                fadeInSpeed: Math.random() * 0.02 + 0.01
            });
        }
    }
    
    generateNebula() {
        const nebulaCount = 3;
        for (let i = 0; i < nebulaCount; i++) {
            this.nebula.push({
                x: Math.random() * this.canvas.width * 3 - this.canvas.width,
                y: Math.random() * this.canvas.height * 3 - this.canvas.height,
                radius: Math.random() * 150 + 100,
                opacity: Math.random() * 0.05 + 0.02,
                color: this.getRandomNebulaColor()
            });
        }
    }
    
    
    getRandomNebulaColor() {
        const colors = [
            { r: 138, g: 43, b: 226 }, // 紫色
            { r: 75, g: 0, b: 130 },   // 靛蓝
            { r: 25, g: 25, b: 112 },  // 午夜蓝
            { r: 72, g: 61, b: 139 }   // 暗紫罗兰
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }
    
    
    render(cameraX, cameraY) {
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.renderNebula(cameraX, cameraY);
        this.renderLightPoints(cameraX, cameraY);
    }
    
    renderNebula(cameraX, cameraY) {
        this.nebula.forEach(nebula => {
            const screenX = nebula.x - cameraX;
            const screenY = nebula.y - cameraY;
            
            // 只渲染在屏幕范围内的星云
            if (screenX > -nebula.radius && screenX < this.canvas.width + nebula.radius &&
                screenY > -nebula.radius && screenY < this.canvas.height + nebula.radius) {
                
                const gradient = this.ctx.createRadialGradient(
                    screenX, screenY, 0,
                    screenX, screenY, nebula.radius
                );
                gradient.addColorStop(0, `rgba(${nebula.color.r}, ${nebula.color.g}, ${nebula.color.b}, ${nebula.opacity})`);
                gradient.addColorStop(1, `rgba(${nebula.color.r}, ${nebula.color.g}, ${nebula.color.b}, 0)`);
                
                this.ctx.fillStyle = gradient;
                this.ctx.beginPath();
                this.ctx.arc(screenX, screenY, nebula.radius, 0, Math.PI * 2);
                this.ctx.fill();
            }
        });
    }
    
    renderLightPoints(cameraX, cameraY) {
        this.lightPoints.forEach(light => {
            const screenX = light.x - cameraX;
            const screenY = light.y - cameraY;
            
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
    
    getLightPoints() {
        return this.lightPoints;
    }
    
    consumeLightPoint(x, y, radius) {
        for (let i = 0; i < this.lightPoints.length; i++) {
            const light = this.lightPoints[i];
            const distance = Math.sqrt(
                Math.pow(light.x - x, 2) + Math.pow(light.y - y, 2)
            );
            
            if (distance < radius + light.size) {
                // 移除被吃掉的光点
                this.lightPoints.splice(i, 1);
                
                // 在随机位置生成新的光点
                this.generateNewLightPoint();
                
                return 'light';
            }
        }
        return null;
    }
    
    generateNewLightPoint() {
        const newLight = {
            x: Math.random() * this.canvas.width * 3 - this.canvas.width,
            y: Math.random() * this.canvas.height * 3 - this.canvas.height,
            size: Math.random() * 1.5 + 0.5,
            brightness: Math.random() * 0.6 + 0.4,
            twinkle: Math.random() * Math.PI * 2,
            alpha: 0, // 渐显效果
            maxAlpha: Math.random() * 0.8 + 0.2,
            fadeInSpeed: Math.random() * 0.02 + 0.01
        };
        this.lightPoints.push(newLight);
    }
}

class GravitySystem {
    constructor() {
        this.gravityStrength = 0.5;
        this.attractionRadius = 100;
        this.pulseRadius = 50;
        this.pulseCooldown = 0;
        this.pulseMaxCooldown = 1000; // 1秒冷却
    }
    
    update(deltaTime, player, lightPoints) {
        this.pulseCooldown = Math.max(0, this.pulseCooldown - deltaTime);
        
        // 引力吸引效果
        this.applyGravity(player, lightPoints);
    }
    
    applyGravity(player, lightPoints) {
        // 降低引力强度，避免干扰角色移动
        const gravityStrength = this.gravityStrength * 0.3;
        
        lightPoints.forEach(light => {
            const dx = light.x - player.x;
            const dy = light.y - player.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < this.attractionRadius) {
                const force = gravityStrength * (1 - distance / this.attractionRadius);
                const angle = Math.atan2(dy, dx);
                
                player.vx += Math.cos(angle) * force * 0.05;
                player.vy += Math.sin(angle) * force * 0.05;
            }
        });
    }
    
    canPulse() {
        return this.pulseCooldown <= 0;
    }
    
    pulse(player, lightPoints) {
        if (!this.canPulse()) return [];
        
        this.pulseCooldown = this.pulseMaxCooldown;
        const consumedLights = [];
        
        for (let i = lightPoints.length - 1; i >= 0; i--) {
            const light = lightPoints[i];
            const dx = light.x - player.x;
            const dy = light.y - player.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < this.pulseRadius) {
                consumedLights.push({
                    type: 'light',
                    x: light.x,
                    y: light.y,
                    amount: 20
                });
                
                // 移除被吃掉的光点
                lightPoints.splice(i, 1);
            }
        }
        
        return consumedLights;
    }
    
    getPulseCooldownProgress() {
        return 1 - (this.pulseCooldown / this.pulseMaxCooldown);
    }
    
    renderPulseEffect(ctx, player) {
        if (this.pulseCooldown > 0) {
            const progress = this.getPulseCooldownProgress();
            const radius = this.pulseRadius * progress;
            
            ctx.strokeStyle = `rgba(255, 255, 255, ${0.5 * (1 - progress)})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(player.x, player.y, radius, 0, Math.PI * 2);
            ctx.stroke();
        }
    }
    
    setGravityStrength(strength) {
        this.gravityStrength = Math.max(0, Math.min(2, strength));
    }
    
    setAttractionRadius(radius) {
        this.attractionRadius = Math.max(50, Math.min(200, radius));
    }
}

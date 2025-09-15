# 暗宙成长 - 多人版

一个基于WebSocket的实时多人宇宙成长游戏。

## 功能特性

- 🌌 沉浸式宇宙深空环境
- 👥 实时多人游戏支持
- 🎯 玩家间互相吞噬机制
- 💫 随机出生位置
- 🎨 随机角色颜色
- 📈 无限成长系统

## 技术栈

- **前端**: HTML5 Canvas, JavaScript ES6+, CSS3
- **后端**: Node.js, Express, Socket.io
- **部署**: Docker, Docker Compose

## 快速开始

### 本地开发

1. 安装依赖
```bash
npm install
```

2. 启动开发服务器
```bash
npm run dev
```

3. 打开浏览器访问 `http://localhost:3000`

### Docker部署

1. 构建镜像
```bash
docker build -t nebula-growth .
```

2. 运行容器
```bash
docker run -p 3000:3000 nebula-growth
```

### Docker Compose部署

```bash
docker-compose up -d
```

## 游戏玩法

1. **移动**: 鼠标控制角色移动
2. **收集**: 靠近光点自动收集
3. **成长**: 收集光点增加体积和能量
4. **吞噬**: 靠近其他玩家，大的吞噬小的
5. **生存**: 避免被更大的玩家吞噬

## 服务器配置

- 默认端口: 3000
- 世界大小: 3000x3000像素
- 光点数量: 3000个
- 游戏循环: 60 FPS

## 环境变量

- `PORT`: 服务器端口 (默认: 3000)
- `NODE_ENV`: 运行环境 (development/production)

## 部署到云服务器

### 使用Docker

1. 将代码上传到服务器
2. 安装Docker和Docker Compose
3. 运行 `docker-compose up -d`

### 使用PM2

1. 安装PM2: `npm install -g pm2`
2. 启动应用: `pm2 start server.js --name nebula-game`
3. 设置开机自启: `pm2 startup && pm2 save`

## 性能优化

- 只渲染屏幕范围内的对象
- 使用对象池管理光点
- 客户端预测和服务器验证
- 60FPS游戏循环

## 开发计划

- [ ] 玩家排行榜
- [ ] 房间系统
- [ ] 观战模式
- [ ] 移动端优化
- [ ] 音效系统
- [ ] 粒子特效

## 许可证

MIT License

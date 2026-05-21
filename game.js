class BadmintonGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;

        // 游戏状态
        this.gameState = 'start'; // start, playing, paused, ended
        this.winner = null;
        this.score1 = 0;
        this.score2 = 0;
        this.maxScore = 11;

        // 球拍属性
        this.paddleWidth = 15;
        this.paddleHeight = 80;
        this.paddleSpeed = 8;

        // 玩家1球拍（左侧）
        this.paddle1 = {
            x: 30,
            y: this.height / 2 - this.paddleHeight / 2,
            width: this.paddleWidth,
            height: this.paddleHeight,
            dy: 0
        };

        // 玩家2球拍（右侧）
        this.paddle2 = {
            x: this.width - 30 - this.paddleWidth,
            y: this.height / 2 - this.paddleHeight / 2,
            width: this.paddleWidth,
            height: this.paddleHeight,
            dy: 0
        };

        // 羽毛球属性
        this.ball = {
            x: this.width / 2,
            y: this.height / 2,
            radius: 12,
            dx: 5,
            dy: 2,
            speed: 6,
            gravity: 0.15,
            airResistance: 0.995
        };

        // 按键状态
        this.keys = {
            w: false,
            s: false,
            up: false,
            down: false,
            space: false
        };

        // 动画帧ID
        this.animationId = null;

        // 初始化事件监听
        this.initEventListeners();
    }

    initEventListeners() {
        // 键盘按下
        document.addEventListener('keydown', (e) => {
            switch (e.key.toLowerCase()) {
                case 'w':
                    this.keys.w = true;
                    break;
                case 's':
                    this.keys.s = true;
                    break;
                case 'arrowup':
                    this.keys.up = true;
                    e.preventDefault();
                    break;
                case 'arrowdown':
                    this.keys.down = true;
                    e.preventDefault();
                    break;
                case ' ':
                    e.preventDefault();
                    if (!this.keys.space) {
                        this.togglePause();
                    }
                    this.keys.space = true;
                    break;
            }
        });

        // 键盘释放
        document.addEventListener('keyup', (e) => {
            switch (e.key.toLowerCase()) {
                case 'w':
                    this.keys.w = false;
                    break;
                case 's':
                    this.keys.s = false;
                    break;
                case 'arrowup':
                    this.keys.up = false;
                    break;
                case 'arrowdown':
                    this.keys.down = false;
                    break;
                case ' ':
                    this.keys.space = false;
                    break;
            }
        });

        // 开始按钮
        document.getElementById('startBtn').addEventListener('click', () => {
            this.startGame();
        });

        // 重新开始按钮
        document.getElementById('restartBtn').addEventListener('click', () => {
            this.restartGame();
        });
    }

    startGame() {
        document.getElementById('startOverlay').style.display = 'none';
        this.gameState = 'playing';
        this.resetBall();
        this.gameLoop();
    }

    restartGame() {
        document.getElementById('endOverlay').style.display = 'none';
        this.score1 = 0;
        this.score2 = 0;
        this.winner = null;
        this.updateScoreDisplay();
        this.gameState = 'playing';
        this.resetBall();
        this.resetPaddles();
        this.gameLoop();
    }

    togglePause() {
        if (this.gameState === 'playing') {
            this.gameState = 'paused';
            document.getElementById('pauseOverlay').style.display = 'flex';
            if (this.animationId) {
                cancelAnimationFrame(this.animationId);
            }
        } else if (this.gameState === 'paused') {
            this.gameState = 'playing';
            document.getElementById('pauseOverlay').style.display = 'none';
            this.gameLoop();
        }
    }

    resetBall() {
        this.ball.x = this.width / 2;
        this.ball.y = this.height / 2;
        this.ball.speed = 6;
        
        // 随机方向发球
        const angle = (Math.random() * 60 + 60) * Math.PI / 180;
        const direction = Math.random() > 0.5 ? 1 : -1;
        this.ball.dx = direction * this.ball.speed * Math.cos(angle);
        this.ball.dy = (Math.random() - 0.5) * this.ball.speed * 2;
    }

    resetPaddles() {
        this.paddle1.y = this.height / 2 - this.paddleHeight / 2;
        this.paddle2.y = this.height / 2 - this.paddleHeight / 2;
    }

    updatePaddles() {
        // 玩家1控制
        if (this.keys.w && this.paddle1.y > 0) {
            this.paddle1.y -= this.paddleSpeed;
        }
        if (this.keys.s && this.paddle1.y < this.height - this.paddleHeight) {
            this.paddle1.y += this.paddleSpeed;
        }

        // 玩家2控制
        if (this.keys.up && this.paddle2.y > 0) {
            this.paddle2.y -= this.paddleSpeed;
        }
        if (this.keys.down && this.paddle2.y < this.height - this.paddleHeight) {
            this.paddle2.y += this.paddleSpeed;
        }
    }

    updateBall() {
        // 应用重力
        this.ball.dy += this.ball.gravity;
        
        // 应用空气阻力
        this.ball.dx *= this.ball.airResistance;
        this.ball.dy *= this.ball.airResistance;

        // 更新位置
        this.ball.x += this.ball.dx;
        this.ball.y += this.ball.dy;

        // 上下边界碰撞
        if (this.ball.y - this.ball.radius <= 0) {
            this.ball.y = this.ball.radius;
            this.ball.dy = Math.abs(this.ball.dy) * 0.8;
        }
        if (this.ball.y + this.ball.radius >= this.height) {
            this.ball.y = this.height - this.ball.radius;
            this.ball.dy = -Math.abs(this.ball.dy) * 0.8;
        }

        // 球拍碰撞检测
        this.checkPaddleCollision(this.paddle1);
        this.checkPaddleCollision(this.paddle2);

        // 左右边界判定（得分）
        if (this.ball.x - this.ball.radius <= 0) {
            this.score2++;
            this.updateScoreDisplay();
            this.checkGameEnd();
        }
        if (this.ball.x + this.ball.radius >= this.width) {
            this.score1++;
            this.updateScoreDisplay();
            this.checkGameEnd();
        }
    }

    checkPaddleCollision(paddle) {
        if (this.ball.x + this.ball.radius > paddle.x &&
            this.ball.x - this.ball.radius < paddle.x + paddle.width &&
            this.ball.y + this.ball.radius > paddle.y &&
            this.ball.y - this.ball.radius < paddle.y + paddle.height) {
            
            // 计算碰撞角度
            const hitPos = (this.ball.y - paddle.y) / paddle.height;
            const angle = (hitPos - 0.5) * Math.PI * 0.7; // -63° 到 63°
            
            // 增加球速
            this.ball.speed = Math.min(this.ball.speed + 0.2, 12);
            
            // 确定方向
            const direction = paddle === this.paddle1 ? 1 : -1;
            
            // 更新球的速度
            this.ball.dx = direction * this.ball.speed * Math.cos(angle);
            this.ball.dy = this.ball.speed * Math.sin(angle);
            
            // 确保球在球拍前方
            this.ball.x = paddle === this.paddle1 
                ? paddle.x + paddle.width + this.ball.radius 
                : paddle.x - this.ball.radius;
        }
    }

    checkGameEnd() {
        if (this.score1 >= this.maxScore || this.score2 >= this.maxScore) {
            // 需要领先2分
            if (Math.abs(this.score1 - this.score2) >= 2) {
                this.winner = this.score1 > this.score2 ? 1 : 2;
                this.gameState = 'ended';
                this.showEndScreen();
            }
        }
        
        if (this.gameState === 'playing') {
            this.resetBall();
        }
    }

    showEndScreen() {
        document.getElementById('winnerText').textContent = `🎉 玩家${this.winner} 获胜！`;
        document.getElementById('finalScore').textContent = `${this.score1} - ${this.score2}`;
        document.getElementById('endOverlay').style.display = 'flex';
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }

    updateScoreDisplay() {
        document.getElementById('score1').textContent = this.score1;
        document.getElementById('score2').textContent = this.score2;
    }

    draw() {
        // 清空画布
        this.ctx.clearRect(0, 0, this.width, this.height);

        // 绘制背景渐变
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
        gradient.addColorStop(0, '#87CEEB');
        gradient.addColorStop(1, '#98D8C8');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);

        // 绘制场地线条
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        this.ctx.lineWidth = 2;
        
        // 中线
        this.ctx.setLineDash([10, 10]);
        this.ctx.beginPath();
        this.ctx.moveTo(this.width / 2, 0);
        this.ctx.lineTo(this.width / 2, this.height);
        this.ctx.stroke();
        this.ctx.setLineDash([]);

        // 发球线
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.beginPath();
        this.ctx.moveTo(this.width / 4, 0);
        this.ctx.lineTo(this.width / 4, this.height);
        this.ctx.stroke();
        this.ctx.beginPath();
        this.ctx.moveTo(this.width * 3 / 4, 0);
        this.ctx.lineTo(this.width * 3 / 4, this.height);
        this.ctx.stroke();

        // 绘制球网
        this.drawNet();

        // 绘制球拍
        this.drawPaddle(this.paddle1, '#667eea');
        this.drawPaddle(this.paddle2, '#f5576c');

        // 绘制羽毛球
        this.drawBall();
    }

    drawNet() {
        // 球网柱子
        this.ctx.fillStyle = '#8B4513';
        this.ctx.fillRect(this.width / 2 - 3, 0, 6, 10);
        this.ctx.fillRect(this.width / 2 - 3, this.height - 10, 6, 10);

        // 球网
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
        this.ctx.lineWidth = 1;
        
        const netHeight = 60;
        const startY = this.height / 2 - netHeight / 2;
        const endY = this.height / 2 + netHeight / 2;
        
        // 垂直网线
        for (let x = this.width / 2 - 40; x <= this.width / 2 + 40; x += 5) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, startY);
            this.ctx.lineTo(x, endY);
            this.ctx.stroke();
        }
        
        // 水平网线
        for (let y = startY; y <= endY; y += 5) {
            this.ctx.beginPath();
            this.ctx.moveTo(this.width / 2 - 40, y);
            this.ctx.lineTo(this.width / 2 + 40, y);
            this.ctx.stroke();
        }
    }

    drawPaddle(paddle, color) {
        // 球拍主体
        const gradient = this.ctx.createLinearGradient(paddle.x, paddle.y, paddle.x + paddle.width, paddle.y);
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, this.adjustColor(color, -30));
        
        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.roundRect(paddle.x, paddle.y, paddle.width, paddle.height, 5);
        this.ctx.fill();

        // 球拍边框
        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();

        // 球拍网线纹理
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.lineWidth = 1;
        
        const lineCount = 6;
        for (let i = 1; i < lineCount; i++) {
            const y = paddle.y + (paddle.height / lineCount) * i;
            this.ctx.beginPath();
            this.ctx.moveTo(paddle.x, y);
            this.ctx.lineTo(paddle.x + paddle.width, y);
            this.ctx.stroke();
        }
    }

    drawBall() {
        // 球托
        this.ctx.fillStyle = '#FFD700';
        this.ctx.beginPath();
        this.ctx.arc(this.ball.x, this.ball.y, this.ball.radius * 0.3, 0, Math.PI * 2);
        this.ctx.fill();

        // 羽毛部分
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.beginPath();
        this.ctx.arc(this.ball.x, this.ball.y, this.ball.radius, 0, Math.PI * 2);
        this.ctx.fill();

        // 羽毛纹理
        this.ctx.strokeStyle = '#CCCCCC';
        this.ctx.lineWidth = 1;
        
        const featherCount = 16;
        for (let i = 0; i < featherCount; i++) {
            const angle = (i / featherCount) * Math.PI * 2;
            const innerRadius = this.ball.radius * 0.4;
            const outerRadius = this.ball.radius * 0.9;
            
            this.ctx.beginPath();
            this.ctx.moveTo(
                this.ball.x + Math.cos(angle) * innerRadius,
                this.ball.y + Math.sin(angle) * innerRadius
            );
            this.ctx.lineTo(
                this.ball.x + Math.cos(angle) * outerRadius,
                this.ball.y + Math.sin(angle) * outerRadius
            );
            this.ctx.stroke();
        }

        // 球的阴影
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        this.ctx.beginPath();
        this.ctx.ellipse(
            this.ball.x + 3,
            this.ball.y + this.ball.radius + 2,
            this.ball.radius * 0.6,
            this.ball.radius * 0.2,
            0, 0, Math.PI * 2
        );
        this.ctx.fill();
    }

    adjustColor(color, amount) {
        const hex = color.replace('#', '');
        const r = Math.max(0, Math.min(255, parseInt(hex.substr(0, 2), 16) + amount));
        const g = Math.max(0, Math.min(255, parseInt(hex.substr(2, 2), 16) + amount));
        const b = Math.max(0, Math.min(255, parseInt(hex.substr(4, 2), 16) + amount));
        return `rgb(${r}, ${g}, ${b})`;
    }

    gameLoop() {
        if (this.gameState !== 'playing') return;

        this.updatePaddles();
        this.updateBall();
        this.draw();

        this.animationId = requestAnimationFrame(() => this.gameLoop());
    }
}

// 初始化游戏
window.addEventListener('DOMContentLoaded', () => {
    const game = new BadmintonGame();
});
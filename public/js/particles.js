/* sd để thành space background */
class ParticlesSpace {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.particles = [];
        this.animationId = null;
        this.init();
    }

    init() {
        this.createCanvas();
        this.createParticles();
        this.animate();
        this.handleResize();
    }

    createCanvas() {
        this.canvas = document.createElement('canvas');
        this.canvas.id = 'particles-canvas';
        this.canvas.style.position = 'fixed';
        this.canvas.style.top = '0';
        this.canvas.style.left = '0';
        this.canvas.style.width = '100%';
        this.canvas.style.height = '100%';
        this.canvas.style.zIndex = '-1';
        this.canvas.style.pointerEvents = 'none';
        
        document.body.appendChild(this.canvas);
        this.ctx = this.canvas.getContext('2d');
        this.resize();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    createParticles() {
        const particleCount = Math.floor((this.canvas.width * this.canvas.height) / 10000);
        
        for (let i = 0; i < particleCount; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 2 + 0.5,
                speedX: (Math.random() - 0.5) * 0.5,
                speedY: (Math.random() - 0.5) * 0.5,
                opacity: Math.random() * 0.8 + 0.2,
                color: this.getRandomColor()
            });
        }
    }

    getRandomColor() {
        const colors = [
            'rgba(255, 255, 255, 0.8)',
            'rgba(135, 206, 235, 0.6)',
            'rgba(255, 107, 53, 0.4)',
            'rgba(30, 58, 138, 0.5)',
            'rgba(147, 197, 253, 0.3)'
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    animate() {
        //Xóa toàn bộ canvas trước mỗi khung hình để vẽ lại từ đầu
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Vẽ các kết nối giữa các hạt
        this.drawConnections();
        
        // Cập nhật và vẽ từng hạt
        this.particles.forEach(particle => {
            this.updateParticle(particle);// Cập nhật vị trí và hiệu ứng
            this.drawParticle(particle);// Vẽ hạt ra canvas
        });
// Gọi lại chính nó để tạo hiệu ứng animation lặp
        this.animationId = requestAnimationFrame(() => this.animate());
    }
// Di chuyển hạt dựa theo tốc độ
    updateParticle(particle) {
        particle.x += particle.speedX;
        particle.y += particle.speedY;

        // Nếu hạt đi ra ngoài khung canvas thì quay lại từ đầu (hiệu ứng vòng lặp)
        if (particle.x > this.canvas.width) particle.x = 0;
        if (particle.x < 0) particle.x = this.canvas.width;
        if (particle.y > this.canvas.height) particle.y = 0;
        if (particle.y < 0) particle.y = this.canvas.height;

        // Tạo hiệu ứng lấp lánh (twinkling): thay đổi độ mờ một cách ngẫu nhiên nhẹ
        particle.opacity += (Math.random() - 0.5) * 0.02;
        particle.opacity = Math.max(0.1, Math.min(1, particle.opacity));// Giữ opacity trong khoảng 0.1 đến 1

    }

    drawParticle(particle) {
        // Bắt đầu vẽ một hình tròn (hạt)
        this.ctx.beginPath();
        this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        // Đặt màu vẽ có độ mờ thay đổi (opacity)

        this.ctx.fillStyle = particle.color.replace(/[\d\.]+\)$/g, particle.opacity + ')');
        this.ctx.fill();
        
        // Thêm hiệu ứng ánh sáng mờ (glow)
        this.ctx.shadowBlur = 10;
        this.ctx.shadowColor = particle.color;
        this.ctx.fill();
        // Tắt hiệu ứng shadow để tránh ảnh hưởng đến các đối tượng khác
        this.ctx.shadowBlur = 0;
    }

    drawConnections() {
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const dx = this.particles[i].x - this.particles[j].x;
                const dy = this.particles[i].y - this.particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < 100) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
                    this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
                    this.ctx.strokeStyle = `rgba(255, 107, 53, ${0.2 * (1 - distance / 100)})`;
                    this.ctx.lineWidth = 0.5;
                    this.ctx.stroke();
                }
            }
        }
    }

    handleResize() {
        window.addEventListener('resize', () => {
            this.resize();
            this.particles = [];
            this.createParticles();
        });
    }

    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        if (this.canvas && this.canvas.parentNode) {
            this.canvas.parentNode.removeChild(this.canvas);
        }
    }
}

// Khi DOM tải xong thì khởi tạo hiệu ứng particles
document.addEventListener('DOMContentLoaded', function() {
    // Chỉ khởi tạo ở trang không phải admin
    if (!window.location.pathname.includes('/admin')) {
        window.particlesSpace = new ParticlesSpace();
    }
});

// Tạo hiệu ứng sao băng
class ShootingStars {
    constructor(canvas, ctx) {
        this.canvas = canvas;// Vùng vẽ
        this.ctx = ctx;// Ngữ cảnh vẽ 2D
        this.stars = [];// Mảng chứa các sao băng
        this.createShootingStar();// Bắt đầu tạo sao băng theo thời gian
    }

    createShootingStar() {
        setInterval(() => {
            if (Math.random() < 0.1) { // Mỗi 3 giây có 10% xác suất xuất hiện một sao băng
                this.stars.push({
                    x: Math.random() * this.canvas.width,// Vị trí ngang ngẫu nhiên
                    y: Math.random() * this.canvas.height * 0.3,// Vị trí dọc chỉ chiếm 30% trên cùng
                    length: Math.random() * 80 + 20,// Chiều dài sao băng (20–100px)
                    speed: Math.random() * 3 + 2,// Tốc độ rơi (2–5px mỗi frame)
                    opacity: 1,// Độ mờ ban đầu là 1 (rõ nét)
                    angle: Math.random() * Math.PI / 4 + Math.PI / 4// Góc rơi nghiêng về phía dưới phải (45°–90°)
                });
            }
        }, 3000);
    }

    update() {
        this.stars.forEach((star, index) => {
            // Di chuyển sao băng theo góc
            star.x += Math.cos(star.angle) * star.speed;
            star.y += Math.sin(star.angle) * star.speed;
            // Làm mờ dần
            star.opacity -= 0.01;
// Nếu sao băng biến mất hoặc ra khỏi màn hình, thì xóa nó
            if (star.opacity <= 0 || star.x > this.canvas.width || star.y > this.canvas.height) {
                this.stars.splice(index, 1);
            }
        });
    }
//Vẽ sao băng
    draw() {
        this.stars.forEach(star => {
            this.ctx.beginPath();
            this.ctx.moveTo(star.x, star.y);// Điểm đầu
            this.ctx.lineTo(
                star.x - Math.cos(star.angle) * star.length,// Điểm cuối (theo chiều ngược lại của góc rơi)

                star.y - Math.sin(star.angle) * star.length
            );
            this.ctx.strokeStyle = `rgba(255, 255, 255, ${star.opacity})`;// Màu trắng với độ mờ thay đổi
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
        });
    }
}
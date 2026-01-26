import { useEffect, useRef } from 'react';

const AntigravityBackground = ({ variant = 'classic', color = 'blue' }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let particlesArray = [];

    // Mouse state
    const mouse = {
      x: null,
      y: null,
      radius: variant === 'nebula' ? 150 : 100,
    };

    const handleMouseMove = event => {
      mouse.x = event.x;
      mouse.y = event.y;
    };

    window.addEventListener('mousemove', handleMouseMove);

    class Particle {
      constructor(x, y) {
        this.x = x;
        this.y = y;
        this.baseX = x;
        this.baseY = y;
        this.size = Math.random() * 3 + 1;
        this.density = Math.random() * 1.5 + 0.5;

        if (variant === 'nebula') {
          const blueColors = ['#3B82F6', '#60A5FA', '#93C5FD', '#1D4ED8'];
          const redColors = ['#EF4444', '#F87171', '#FCA5A5', '#991B1B'];
          const colors = color === 'red' ? redColors : blueColors;

          this.color = colors[Math.floor(Math.random() * colors.length)];
          this.baseAlpha = Math.random() * 0.3 + 0.1;
          this.alpha = this.baseAlpha;
          this.velX = (Math.random() - 0.5) * 0.5;
          this.velY = (Math.random() - 0.5) * 0.5;
        } else {
          // Classic
          this.color = '#ffffff';
          this.size = Math.random() * 2 + 1;
          this.density = Math.random() * 30 + 1;
          this.alpha = 0.8; // Static alpha for classic
        }
      }

      draw() {
        if (variant === 'nebula') {
          ctx.globalAlpha = this.alpha;
          ctx.fillStyle = this.color;
          ctx.shadowBlur = 15;
          ctx.shadowColor = this.color;
        } else {
          // Classic
          ctx.fillStyle = this.color;
          ctx.globalAlpha = 1;
          ctx.shadowBlur = 0;
        }

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fill();

        // Reset
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
      }

      update() {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (variant === 'nebula') {
          // NEBULA LOGIC (Attract & Drift)
          this.x += this.velX;
          this.y += this.velY;

          // Wrap around
          if (this.x < 0) this.x = canvas.width;
          if (this.x > canvas.width) this.x = 0;
          if (this.y < 0) this.y = canvas.height;
          if (this.y > canvas.height) this.y = 0;

          if (distance < mouse.radius) {
            const forceDirectionX = dx / distance;
            const forceDirectionY = dy / distance;
            const maxDistance = mouse.radius;
            const force = (maxDistance - distance) / maxDistance;
            const directionX = forceDirectionX * force * 2;
            const directionY = forceDirectionY * force * 2;

            this.x += directionX;
            this.y += directionY;
            if (this.alpha < 1) this.alpha += 0.1;
          } else {
            if (this.alpha > this.baseAlpha) this.alpha -= 0.02;
          }
        } else {
          // CLASSIC LOGIC (Repel & Return)
          const forceDirectionX = dx / distance;
          const forceDirectionY = dy / distance;
          const maxDistance = mouse.radius;
          const force = (maxDistance - distance) / maxDistance;
          const directionX = forceDirectionX * force * this.density;
          const directionY = forceDirectionY * force * this.density;

          if (distance < mouse.radius) {
            this.x -= directionX;
            this.y -= directionY;
          } else {
            if (this.x !== this.baseX) {
              const dx = this.x - this.baseX;
              this.x -= dx / 10;
            }
            if (this.y !== this.baseY) {
              const dy = this.y - this.baseY;
              this.y -= dy / 10;
            }
          }
        }
      }
    }

    const init = () => {
      particlesArray = [];
      const numberOfParticles =
        (canvas.width * canvas.height) / (variant === 'nebula' ? 12000 : 9000);

      for (let i = 0; i < numberOfParticles; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        particlesArray.push(new Particle(x, y));
      }
    };

    const animate = () => {
      if (variant === 'nebula') {
        // Trails
        ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      } else {
        // Clean clear
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }

      for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
        particlesArray[i].draw();
      }
      animationFrameId = requestAnimationFrame(animate);
    };

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      init();
    };

    handleResize();
    animate();

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, [variant, color]); // Re-run effect when variant or color changes

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ background: variant === 'nebula' ? '#000000' : 'transparent' }}
    />
  );
};

export default AntigravityBackground;

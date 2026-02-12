import { useEffect, useRef } from 'react';

class Particle {
  constructor(x, y, variant, color) {
    this.x = x;
    this.y = y;
    this.baseX = x;
    this.baseY = y;
    this.variant = variant;

    if (variant === 'nebula') {
      this.size = Math.random() * 3 + 1;
      this.density = Math.random() * 1.5 + 0.5;
      const blueColors = ['#3B82F6', '#60A5FA', '#93C5FD', '#1D4ED8'];
      const redColors = ['#EF4444', '#F87171', '#FCA5A5', '#991B1B'];
      const colors = color === 'red' ? redColors : blueColors;

      this.color = colors[Math.floor(Math.random() * colors.length)];
      this.baseAlpha = Math.random() * 0.3 + 0.1;
      this.alpha = this.baseAlpha;
      this.velX = (Math.random() - 0.5) * 0.5;
      this.velY = (Math.random() - 0.5) * 0.5;
    } else if (variant === 'digital') {
      // Animated dots with connecting lines
      this.size = Math.random() * 1 + 0.5; // Smaller dots (0.5-1.5px)
      this.color = '#ffffff';
      this.baseAlpha = Math.random() * 0.5 + 0.3; // Visible dots
      this.alpha = this.baseAlpha;
      this.velX = (Math.random() - 0.5) * 0.5; // Slow drift
      this.velY = (Math.random() - 0.5) * 0.5;
    } else {
      // Classic
      this.size = Math.random() * 2 + 1;
      this.density = Math.random() * 30 + 1;
      this.color = '#ffffff';
      this.alpha = 0.8;
    }
  }

  draw(ctx) {
    if (this.variant === 'nebula') {
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle = this.color;
      ctx.shadowBlur = 15;
      ctx.shadowColor = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
    } else if (this.variant === 'digital') {
      // Draw Circle (dots)
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle = this.color;
      ctx.shadowBlur = 3;
      ctx.shadowColor = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
    } else {
      // Classic
      ctx.globalAlpha = 1;
      ctx.fillStyle = this.color;
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
    }

    // Reset global alpha and shadow
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }

  update(mouse, canvasWidth, canvasHeight) {
    if (this.variant === 'nebula' || this.variant === 'digital') {
      // Drift logic
      this.x += this.velX;
      this.y += this.velY;

      // Wrap around
      if (this.x < 0) this.x = canvasWidth;
      if (this.x > canvasWidth) this.x = 0;
      if (this.y < 0) this.y = canvasHeight;
      if (this.y > canvasHeight) this.y = 0;

      // Interaction for digital (optional subtle reaction)
      if (this.variant === 'digital') {
        // Maybe just simple drift, or subtle flicker?
        // Let's keep it simple drift for now to match "background effect"
      }

      // Nebula interaction
      if (this.variant === 'nebula') {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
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
      }

    } else {
      // CLASSIC LOGIC (Repel & Return)
      const dx = mouse.x - this.x;
      const dy = mouse.y - this.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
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
          const dxBase = this.x - this.baseX;
          this.x -= dxBase / 10;
        }
        if (this.y !== this.baseY) {
          const dyBase = this.y - this.baseY;
          this.y -= dyBase / 10;
        }
      }
    }
  }
}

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

    const init = () => {
      particlesArray = [];
      let particleCount;

      if (variant === 'nebula') particleCount = (canvas.width * canvas.height) / 12000;
      else if (variant === 'digital') particleCount = (canvas.width * canvas.height) / 13300; // Reduced for less crowded effect
      else particleCount = (canvas.width * canvas.height) / 9000;

      for (let i = 0; i < particleCount; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        particlesArray.push(new Particle(x, y, variant, color));
      }
    };

    const animate = () => {
      if (variant === 'nebula' || variant === 'digital') {
        // Trails or Clear? Digital should probably be clear to avoid mess, or maybe very faint trail?
        // Let's stick to clear for digital for "clean" look, or faint trail if we want "screen burn" effect.
        // User asked for "clean, modern". Clear is safer.
        if (variant === 'nebula') {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        } else {
          // Digital - clear completely
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      } else {
        // Classic - clear
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }

      // Draw connecting lines for digital variant
      if (variant === 'digital') {
        const maxDistance = 150;
        for (let i = 0; i < particlesArray.length; i++) {
          for (let j = i + 1; j < particlesArray.length; j++) {
            const dx = particlesArray[i].x - particlesArray[j].x;
            const dy = particlesArray[i].y - particlesArray[j].y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < maxDistance) {
              const opacity = (1 - distance / maxDistance) * 0.3;
              ctx.globalAlpha = opacity;
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 0.5;
              ctx.beginPath();
              ctx.moveTo(particlesArray[i].x, particlesArray[i].y);
              ctx.lineTo(particlesArray[j].x, particlesArray[j].y);
              ctx.stroke();
              ctx.globalAlpha = 1;
            }
          }
        }
      }

      for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update(mouse, canvas.width, canvas.height);
        particlesArray[i].draw(ctx);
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
  }, [variant, color]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ background: variant === 'nebula' || variant === 'digital' ? '#000000' : 'transparent' }}
    />
  );
};

export default AntigravityBackground;

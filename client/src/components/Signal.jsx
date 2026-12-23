import { useEffect, useRef } from 'react';

const SPEED = 150; // pixels the line travels per second
const BEAT_SECONDS = 3;
const ALERT_SECONDS = 1.6;
const CALM = '159, 232, 207';
const ALERT = '255, 122, 92';

const bump = (distance, width) => Math.exp(-((distance / width) ** 2));

// Height of the regular heartbeat at time t, from about -0.3 to 0.55.
function heartbeat(t) {
  const p = (t % BEAT_SECONDS) - 1;
  return bump(p, 0.05) * 0.55 - bump(p - 0.11, 0.05) * 0.3 + bump(p - 0.42, 0.12) * 0.12;
}

// A burst that starts strong and settles down.
function alertBurst(t, start) {
  const d = t - start;
  return d < 0 || d > ALERT_SECONDS ? 0 : Math.sin(d * 34) * Math.exp(-d * 2.4);
}

/**
 * A live line that is drawn at the right edge and travels left.
 * Increase `alertCount` to send a burst down the line.
 */
export function Signal({ alertCount = 0, className = '' }) {
  const canvasRef = useRef(null);
  const alertsRef = useRef([]);
  const redrawRef = useRef(() => {});

  useEffect(() => {
    if (alertCount === 0) return;
    alertsRef.current.push(performance.now() / 1000);
    redrawRef.current();
  }, [alertCount]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0;
    let height = 0;
    let frame = 0;

    function draw() {
      const now = performance.now() / 1000;
      const head = width - 12;
      // Forget bursts that have left the screen.
      alertsRef.current = alertsRef.current.filter((s) => now - s < width / SPEED + ALERT_SECONDS);

      // Each x shows a moment in the past, so the whole line comes from one formula.
      const timeAt = (x) => now - (head - x) / SPEED + 1000;
      const yAt = (x) => {
        const t = timeAt(x);
        const burst = alertsRef.current.reduce((sum, s) => sum + alertBurst(t, s + 1000), 0);
        const level = Math.sin(t * 2.1) * 0.03 + heartbeat(t) + burst * 0.9;
        // tanh rounds off very tall peaks so they stay inside the canvas.
        return height / 2 - Math.tanh(level) * (height / 2 - 6);
      };

      function strokeRange(from, to, rgb, lineWidth) {
        const start = Math.max(0, from);
        const end = Math.min(head, to);
        if (end <= start) return;
        const fade = ctx.createLinearGradient(0, 0, head, 0);
        fade.addColorStop(0, `rgba(${rgb}, 0)`);
        fade.addColorStop(0.5, `rgba(${rgb}, 0.55)`);
        fade.addColorStop(1, `rgba(${rgb}, 1)`);
        ctx.beginPath();
        ctx.moveTo(start, yAt(start));
        for (let x = start + 1.5; x < end; x += 1.5) ctx.lineTo(x, yAt(x));
        ctx.lineTo(end, yAt(end));
        ctx.strokeStyle = fade;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
      }

      ctx.clearRect(0, 0, width, height);
      ctx.lineJoin = 'round';
      strokeRange(0, head, CALM, 2);
      let alerting = false;
      for (const start of alertsRef.current) {
        const age = now - start;
        strokeRange(head - age * SPEED, head - (age - ALERT_SECONDS) * SPEED, ALERT, 3);
        if (age < ALERT_SECONDS) alerting = true;
      }

      const rgb = alerting ? ALERT : CALM;
      const y = yAt(head);
      ctx.fillStyle = `rgba(${rgb}, 0.25)`;
      ctx.beginPath();
      ctx.arc(head, y, 9 + Math.sin(now * 4) * 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgb(${rgb})`;
      ctx.beginPath();
      ctx.arc(head, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    function loop() {
      draw();
      frame = requestAnimationFrame(loop);
    }

    function restart() {
      cancelAnimationFrame(frame);
      if (reduceMotion.matches) draw();
      else loop();
    }

    const observer = new ResizeObserver(() => {
      const ratio = window.devicePixelRatio || 1;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      restart();
    });
    observer.observe(canvas);
    reduceMotion.addEventListener('change', restart);
    redrawRef.current = restart;

    return () => {
      redrawRef.current = () => {};
      cancelAnimationFrame(frame);
      observer.disconnect();
      reduceMotion.removeEventListener('change', restart);
    };
  }, []);

  return <canvas ref={canvasRef} className={`signal ${className}`} aria-hidden="true" />;
}

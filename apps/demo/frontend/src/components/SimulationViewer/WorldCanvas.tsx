/**
 * 世界画布组件
 */

import React, { useRef, useEffect } from 'react';
import type { WorldState } from '@za-warudo/shared';

interface WorldCanvasProps {
  worldState?: WorldState;
}

export function WorldCanvas({ worldState }: WorldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 设置画布大小
    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // 渲染世界
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (worldState) {
        // 绘制背景网格
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 1;
        const gridSize = 20;
        for (let x = 0; x < canvas.width; x += gridSize) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, canvas.height);
          ctx.stroke();
        }
        for (let y = 0; y < canvas.height; y += gridSize) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(canvas.width, y);
          ctx.stroke();
        }

        // 绘制实体
        const scaleX = canvas.width / worldState.worldSize.width;
        const scaleY = canvas.height / worldState.worldSize.height;

        for (const entity of worldState.entities) {
          const x = entity.position.x * scaleX;
          const y = entity.position.y * scaleY;

          ctx.fillStyle = entity.type === 'resource' ? '#4ade80' : '#64748b';
          ctx.beginPath();
          ctx.arc(x, y, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    render();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [worldState]);

  return (
    <canvas
      ref={canvasRef}
      className="world-canvas"
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  );
}



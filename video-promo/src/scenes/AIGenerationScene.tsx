import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, spring } from 'remotion';

export const AIGenerationScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 粒子系统 - 文字转化为简历的过程
  const particles = Array.from({ length: 500 }, (_, i) => ({
    id: i,
    startX: 200 + Math.random() * 600,
    startY: 200 + Math.random() * 680,
    endX: 1200 + Math.random() * 500,
    endY: 200 + Math.random() * 680,
    size: 2 + Math.random() * 4,
    hue: 200 + Math.random() * 60,
    delay: Math.random() * fps * 2,
  }));

  // 左侧：原始材料
  const leftOpacity = interpolate(frame, [0, fps], [0, 1], { extrapolateRight: 'clamp' });

  // 中间：AI处理动画
  const centerScale = spring({
    frame: frame - fps * 2,
    fps,
    config: {
      damping: 200,
    },
  });

  const centerRotation = interpolate(frame, [fps * 2, fps * 10], [0, 720], {
    extrapolateRight: 'clamp',
  });

  // 右侧：生成的简历
  const rightOpacity = interpolate(frame, [fps * 8, fps * 12], [0, 1], {
    extrapolateRight: 'clamp',
  });

  const rightScale = interpolate(frame, [fps * 8, fps * 12], [0.8, 1], {
    extrapolateRight: 'clamp',
  });

  // 进度条
  const progress = interpolate(frame, [0, fps * 10], [0, 100], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#0a0a0a' }}>
      {/* 标题 */}
      <div
        style={{
          position: 'absolute',
          top: 80,
          left: 0,
          right: 0,
          textAlign: 'center',
          opacity: leftOpacity,
        }}
      >
        <h2
          style={{
            fontSize: 70,
            fontWeight: 700,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            margin: 0,
            fontFamily: 'system-ui, -apple-system, sans-serif',
          }}
        >
          AI 魔法时刻
        </h2>
      </div>

      {/* 左侧：输入材料 */}
      <div
        style={{
          position: 'absolute',
          left: 100,
          top: 250,
          width: 500,
          opacity: leftOpacity,
        }}
      >
        <div
          style={{
            backgroundColor: '#1a1a1a',
            padding: 40,
            borderRadius: 20,
            border: '2px solid #333',
          }}
        >
          <h3
            style={{
              fontSize: 36,
              color: '#667eea',
              marginBottom: 30,
              fontFamily: 'system-ui, -apple-system, sans-serif',
            }}
          >
            📝 您的材料
          </h3>
          <div style={{ fontSize: 24, color: '#999', lineHeight: 2, fontFamily: 'system-ui' }}>
            <p style={{ margin: '10px 0' }}>• 工作经历</p>
            <p style={{ margin: '10px 0' }}>• 项目经验</p>
            <p style={{ margin: '10px 0' }}>• 技能清单</p>
            <p style={{ margin: '10px 0' }}>• 教育背景</p>
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#1a1a1a',
            padding: 40,
            borderRadius: 20,
            border: '2px solid #333',
            marginTop: 30,
          }}
        >
          <h3
            style={{
              fontSize: 36,
              color: '#764ba2',
              marginBottom: 30,
              fontFamily: 'system-ui, -apple-system, sans-serif',
            }}
          >
            🎯 目标岗位
          </h3>
          <div style={{ fontSize: 24, color: '#999', lineHeight: 1.8, fontFamily: 'system-ui' }}>
            <p style={{ margin: 0 }}>高级前端工程师</p>
            <p style={{ margin: '10px 0 0 0', fontSize: 20 }}>要求: React, TypeScript...</p>
          </div>
        </div>
      </div>

      {/* 中间：AI处理 */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: `translate(-50%, -50%) scale(${centerScale}) rotate(${centerRotation}deg)`,
        }}
      >
        <div
          style={{
            width: 200,
            height: 200,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 80,
            boxShadow: '0 0 80px rgba(102, 126, 234, 0.8)',
          }}
        >
          🤖
        </div>

        {/* 环绕光圈 */}
        {[0, 1, 2].map((i) => {
          const ringScale = interpolate(
            frame,
            [fps * 2 + i * 10, fps * 2 + i * 10 + fps],
            [1, 2],
            { extrapolateRight: 'clamp' }
          );
          const ringOpacity = interpolate(
            frame,
            [fps * 2 + i * 10, fps * 2 + i * 10 + fps],
            [0.8, 0],
            { extrapolateRight: 'clamp' }
          );

          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: `translate(-50%, -50%) scale(${ringScale})`,
                width: 200,
                height: 200,
                borderRadius: '50%',
                border: '3px solid #667eea',
                opacity: ringOpacity,
              }}
            />
          );
        })}
      </div>

      {/* 粒子流动效果 */}
      {particles.map((particle) => {
        const particleProgress = interpolate(
          frame,
          [particle.delay, particle.delay + fps * 3],
          [0, 1],
          { extrapolateRight: 'clamp' }
        );

        const x = particle.startX + (particle.endX - particle.startX) * particleProgress;
        const y =
          particle.startY +
          (particle.endY - particle.startY) * particleProgress +
          Math.sin(particleProgress * Math.PI * 2) * 50;

        const opacity = Math.sin(particleProgress * Math.PI) * 0.8;

        return (
          <div
            key={particle.id}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: particle.size,
              height: particle.size,
              borderRadius: '50%',
              backgroundColor: `hsl(${particle.hue}, 80%, 70%)`,
              opacity,
              boxShadow: `0 0 ${particle.size * 2}px hsl(${particle.hue}, 80%, 70%)`,
            }}
          />
        );
      })}

      {/* 右侧：生成的简历 */}
      <div
        style={{
          position: 'absolute',
          right: 100,
          top: 200,
          width: 500,
          opacity: rightOpacity,
          transform: `scale(${rightScale})`,
        }}
      >
        <div
          style={{
            backgroundColor: '#fff',
            padding: 50,
            borderRadius: 20,
            boxShadow: '0 20px 60px rgba(102, 126, 234, 0.4)',
            border: '3px solid #667eea',
          }}
        >
          <div
            style={{
              fontSize: 48,
              fontWeight: 700,
              color: '#333',
              marginBottom: 20,
              fontFamily: 'system-ui, -apple-system, sans-serif',
            }}
          >
            张三
          </div>
          <div style={{ fontSize: 28, color: '#667eea', marginBottom: 30, fontFamily: 'system-ui' }}>
            高级前端工程师
          </div>
          <div style={{ fontSize: 22, color: '#666', lineHeight: 1.8, fontFamily: 'system-ui' }}>
            <p style={{ margin: '15px 0' }}>✓ 5年 React 开发经验</p>
            <p style={{ margin: '15px 0' }}>✓ 精通 TypeScript</p>
            <p style={{ margin: '15px 0' }}>✓ 领导过多个大型项目</p>
            <p style={{ margin: '15px 0' }}>✓ 性能优化专家</p>
          </div>
        </div>
      </div>

      {/* 底部进度 */}
      <div
        style={{
          position: 'absolute',
          bottom: 100,
          left: 300,
          right: 300,
        }}
      >
        <div
          style={{
            fontSize: 32,
            color: '#999',
            textAlign: 'center',
            marginBottom: 20,
            fontFamily: 'system-ui, -apple-system, sans-serif',
          }}
        >
          AI 正在智能匹配与优化...
        </div>
        <div
          style={{
            height: 8,
            backgroundColor: '#333',
            borderRadius: 4,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
              transition: 'width 0.3s',
            }}
          />
        </div>
        <div
          style={{
            fontSize: 28,
            color: '#667eea',
            textAlign: 'center',
            marginTop: 15,
            fontFamily: 'system-ui, -apple-system, sans-serif',
          }}
        >
          {Math.round(progress)}%
        </div>
      </div>
    </AbsoluteFill>
  );
};

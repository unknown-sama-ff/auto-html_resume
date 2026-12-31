import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

export const OpeningScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 粒子宇宙诞生效果
  const particles = Array.from({ length: 200 }, (_, i) => ({
    id: i,
    angle: (i / 200) * Math.PI * 2,
    distance: 50 + (i % 10) * 30,
    size: 2 + (i % 5),
    delay: i * 2,
  }));

  // 整体透明度渐入
  const opacity = interpolate(frame, [0, fps], [0, 1], {
    extrapolateRight: 'clamp',
  });

  // 品牌文字渐入
  const titleOpacity = interpolate(frame, [fps * 2, fps * 3], [0, 1], {
    extrapolateRight: 'clamp',
  });

  const titleScale = interpolate(frame, [fps * 2, fps * 4], [0.8, 1], {
    extrapolateRight: 'clamp',
  });

  // 副标题渐入
  const subtitleOpacity = interpolate(frame, [fps * 4, fps * 5], [0, 1], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity,
      }}
    >
      {/* 粒子背景 */}
      <div style={{ position: 'absolute', width: '100%', height: '100%' }}>
        {particles.map((particle) => {
          const particleOpacity = interpolate(
            frame,
            [particle.delay, particle.delay + fps],
            [0, 0.8],
            { extrapolateRight: 'clamp' }
          );

          const x =
            960 +
            Math.cos(particle.angle) *
              interpolate(
                frame,
                [particle.delay, particle.delay + fps * 2],
                [0, particle.distance],
                { extrapolateRight: 'clamp' }
              );

          const y =
            540 +
            Math.sin(particle.angle) *
              interpolate(
                frame,
                [particle.delay, particle.delay + fps * 2],
                [0, particle.distance],
                { extrapolateRight: 'clamp' }
              );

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
                backgroundColor: `hsl(${(particle.id * 7) % 60 + 200}, 80%, 70%)`,
                opacity: particleOpacity,
                boxShadow: `0 0 ${particle.size * 3}px hsl(${(particle.id * 7) % 60 + 200}, 80%, 70%)`,
              }}
            />
          );
        })}
      </div>

      {/* 主标题 */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 40,
          opacity: titleOpacity,
          transform: `scale(${titleScale})`,
        }}
      >
        <h1
          style={{
            fontSize: 120,
            fontWeight: 900,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            margin: 0,
            letterSpacing: -2,
            textAlign: 'center',
            fontFamily: 'system-ui, -apple-system, sans-serif',
          }}
        >
          易简历
        </h1>

        <div
          style={{
            fontSize: 48,
            color: '#e0e0e0',
            fontWeight: 300,
            letterSpacing: 8,
            opacity: subtitleOpacity,
            fontFamily: 'system-ui, -apple-system, sans-serif',
          }}
        >
          AI 驱动的简历魔法
        </div>
      </div>

      {/* 光晕效果 */}
      <div
        style={{
          position: 'absolute',
          width: 800,
          height: 800,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(102, 126, 234, 0.3) 0%, transparent 70%)',
          opacity: interpolate(frame, [0, fps * 3], [0, 1], { extrapolateRight: 'clamp' }),
        }}
      />
    </AbsoluteFill>
  );
};

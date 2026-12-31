import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  spring,
  useVideoConfig,
} from 'remotion';

// 第六幕：品牌落版 - 强化 CTA
export const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Logo 动画
  const logoScale = spring({
    frame: frame - 20,
    fps,
    config: {
      damping: 15,
      stiffness: 80,
      mass: 0.8,
    },
  });

  const logoRotate = interpolate(frame, [0, 60], [0, 360], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 光环效果
  const glowPulse = Math.sin(frame / 20) * 0.3 + 0.7;

  // 文字依次出现
  const brandOpacity = interpolate(frame, [40, 60], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const sloganOpacity = interpolate(frame, [70, 90], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const urlOpacity = interpolate(frame, [100, 120], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 特性标签动画
  const features = [
    { icon: '🎯', text: 'AI 智能匹配', delay: 130 },
    { icon: '⚡', text: '实时预览', delay: 145 },
    { icon: '🎨', text: '6 种模板', delay: 160 },
    { icon: '🔒', text: '本地存储', delay: 175 },
  ];

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(135deg, #1a4d3e 0%, #2d5a47 100%)',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
      }}
    >
      {/* 动态背景 */}
      <div
        style={{
          position: 'absolute',
          width: '200%',
          height: '200%',
          background: `
            radial-gradient(circle at 30% 30%, rgba(99, 102, 241, 0.15) 0%, transparent 50%),
            radial-gradient(circle at 70% 70%, rgba(139, 92, 246, 0.15) 0%, transparent 50%)
          `,
          animation: 'rotate 20s linear infinite',
        }}
      />

      {/* 背景粒子 */}
      {Array.from({ length: 40 }).map((_, i) => {
        const x = (i * 37) % 100;
        const y = (i * 53) % 100;
        const size = 2 + (i % 4);
        const moveY = Math.sin((frame + i * 30) / 40) * 30;
        const moveX = Math.cos((frame + i * 20) / 50) * 20;

        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${x}%`,
              top: `${y}%`,
              width: size,
              height: size,
              borderRadius: '50%',
              backgroundColor: 'rgba(255, 255, 255, 0.3)',
              transform: `translate(${moveX}px, ${moveY}px)`,
              boxShadow: '0 0 10px rgba(255, 255, 255, 0.5)',
            }}
          />
        );
      })}

      {/* 主内容区 */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 40,
          zIndex: 10,
        }}
      >
        {/* Logo 圆形 */}
        <div
          style={{
            width: 200,
            height: 200,
            borderRadius: '50%',
            background: `radial-gradient(circle, rgba(255, 255, 255, ${glowPulse}) 0%, rgba(255, 255, 255, 0.9) 100%)`,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            boxShadow: `0 0 ${80 * glowPulse}px rgba(255, 255, 255, 0.8)`,
            transform: `scale(${logoScale}) rotate(${logoRotate}deg)`,
          }}
        >
          <div
            style={{
              fontSize: 100,
              fontWeight: 900,
              background: 'linear-gradient(135deg, #1a4d3e 0%, #2d5a47 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            简
          </div>
        </div>

        {/* 品牌名称 */}
        <div
          style={{
            fontSize: 72,
            fontWeight: 900,
            color: '#fff',
            letterSpacing: 12,
            textShadow: '0 4px 30px rgba(0, 0, 0, 0.3)',
            opacity: brandOpacity,
            transform: `translateY(${(1 - brandOpacity) * 30}px)`,
          }}
        >
          AI 简历工具
        </div>

        {/* Slogan */}
        <div
          style={{
            fontSize: 36,
            fontWeight: 300,
            color: 'rgba(255, 255, 255, 0.9)',
            letterSpacing: 4,
            opacity: sloganOpacity,
          }}
        >
          让每份简历都精准命中
        </div>

        {/* 网址 CTA */}
        <div
          style={{
            fontSize: 48,
            fontWeight: 700,
            color: '#fff',
            backgroundColor: 'rgba(255, 255, 255, 0.15)',
            padding: '20px 60px',
            borderRadius: 60,
            backdropFilter: 'blur(10px)',
            border: '3px solid rgba(255, 255, 255, 0.3)',
            opacity: urlOpacity,
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.2)',
            cursor: 'pointer',
            transition: 'all 0.3s',
          }}
        >
          esjl.asia
        </div>

        {/* 特性标签 */}
        {frame >= 130 && (
          <div
            style={{
              display: 'flex',
              gap: 20,
              marginTop: 20,
            }}
          >
            {features.map((feature, i) => {
              const featureProgress = spring({
                frame: frame - feature.delay,
                fps,
                config: {
                  damping: 15,
                  stiffness: 100,
                },
              });

              return (
                <div
                  key={i}
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.2)',
                    backdropFilter: 'blur(10px)',
                    padding: '12px 24px',
                    borderRadius: 30,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    fontSize: 18,
                    fontWeight: 600,
                    color: '#fff',
                    opacity: featureProgress,
                    transform: `scale(${featureProgress})`,
                    border: '2px solid rgba(255, 255, 255, 0.2)',
                  }}
                >
                  <span style={{ fontSize: 24 }}>{feature.icon}</span>
                  <span>{feature.text}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 底部标语 */}
      <div
        style={{
          position: 'absolute',
          bottom: 60,
          fontSize: 18,
          color: 'rgba(255, 255, 255, 0.7)',
          fontWeight: 500,
          letterSpacing: 2,
          opacity: urlOpacity,
        }}
      >
        开源 · 免费 · 隐私优先
      </div>

      {/* 社交媒体图标 */}
      {frame >= 140 && (
        <div
          style={{
            position: 'absolute',
            bottom: 120,
            display: 'flex',
            gap: 30,
            opacity: interpolate(frame, [140, 160], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        >
          {['GitHub', 'Twitter', 'Discord'].map((platform, i) => (
            <div
              key={i}
              style={{
                width: 50,
                height: 50,
                borderRadius: '50%',
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                backdropFilter: 'blur(10px)',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                fontSize: 24,
                color: '#fff',
                border: '2px solid rgba(255, 255, 255, 0.3)',
                transform: `scale(${spring({
                  frame: frame - 140 - i * 10,
                  fps,
                  config: { damping: 15 },
                })})`,
              }}
            >
              {platform[0]}
            </div>
          ))}
        </div>
      )}
    </AbsoluteFill>
  );
};

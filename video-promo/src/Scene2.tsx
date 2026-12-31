import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  spring,
  useVideoConfig,
} from 'remotion';

// 第二幕：转折 - 产品登场
export const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Logo 动画
  const logoScale = spring({
    frame: frame - 20,
    fps,
    config: {
      damping: 20,
      stiffness: 100,
      mass: 0.8,
    },
  });

  const logoRotate = interpolate(frame, [0, 60], [0, 360], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 光晕效果
  const glowIntensity = Math.sin(frame / 20) * 0.3 + 0.7;

  // 产品名称
  const productNameY = spring({
    frame: frame - 60,
    fps,
    config: {
      damping: 15,
      stiffness: 80,
    },
  });

  // Slogan
  const sloganOpacity = interpolate(frame, [90, 120], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 三大特性卡片
  const features = [
    {
      icon: '🎯',
      title: 'AI 智能适配',
      desc: '根据岗位自动调整内容',
      color: '#3b82f6',
      delay: 120,
    },
    {
      icon: '⚡',
      title: '实时预览',
      desc: '所见即所得的编辑体验',
      color: '#8b5cf6',
      delay: 150,
    },
    {
      icon: '🎨',
      title: '多种模板',
      desc: '6 种专业简历模板',
      color: '#10b981',
      delay: 180,
    },
  ];

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
      }}
    >
      {/* 动态粒子背景 */}
      {Array.from({ length: 20 }).map((_, i) => {
        const x = (i * 47) % 100;
        const y = (i * 31) % 100;
        const size = 2 + (i % 3);
        const moveY = Math.sin((frame + i * 20) / 30) * 20;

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
              backgroundColor: 'rgba(255, 255, 255, 0.4)',
              transform: `translateY(${moveY}px)`,
            }}
          />
        );
      })}

      {/* Logo 区域 */}
      {frame < 210 && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 40,
          }}
        >
          {/* Logo 图标 */}
          <div
            style={{
              width: 180,
              height: 180,
              borderRadius: '50%',
              background: `linear-gradient(135deg, rgba(255, 255, 255, ${glowIntensity}) 0%, rgba(255, 255, 255, 0.8) 100%)`,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              boxShadow: `0 0 ${60 * glowIntensity}px rgba(255, 255, 255, 0.8)`,
              transform: `scale(${logoScale}) rotate(${logoRotate}deg)`,
            }}
          >
            <div
              style={{
                fontSize: 80,
                fontWeight: 900,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              简
            </div>
          </div>

          {/* 产品名称 */}
          {frame >= 60 && (
            <div
              style={{
                fontSize: 64,
                fontWeight: 900,
                color: '#fff',
                textShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
                letterSpacing: 8,
                transform: `translateY(${(1 - productNameY) * 100}px)`,
                opacity: productNameY,
              }}
            >
              AI 简历工具
            </div>
          )}

          {/* Slogan */}
          {frame >= 90 && (
            <div
              style={{
                fontSize: 32,
                color: 'rgba(255, 255, 255, 0.9)',
                fontWeight: 300,
                opacity: sloganOpacity,
                letterSpacing: 4,
              }}
            >
              让每份简历都精准命中
            </div>
          )}
        </div>
      )}

      {/* 三大特性卡片 */}
      {frame >= 120 && (
        <div
          style={{
            position: 'absolute',
            bottom: 100,
            display: 'flex',
            gap: 40,
            justifyContent: 'center',
            width: '100%',
            padding: '0 80px',
          }}
        >
          {features.map((feature, i) => {
            const cardProgress = spring({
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
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  padding: '30px',
                  borderRadius: 20,
                  width: 280,
                  boxShadow: '0 10px 40px rgba(0, 0, 0, 0.2)',
                  transform: `translateY(${(1 - cardProgress) * 100}px) scale(${cardProgress})`,
                  opacity: cardProgress,
                }}
              >
                <div
                  style={{
                    fontSize: 48,
                    marginBottom: 15,
                    textAlign: 'center',
                  }}
                >
                  {feature.icon}
                </div>
                <div
                  style={{
                    fontSize: 24,
                    fontWeight: 700,
                    color: feature.color,
                    marginBottom: 10,
                    textAlign: 'center',
                  }}
                >
                  {feature.title}
                </div>
                <div
                  style={{
                    fontSize: 16,
                    color: '#64748b',
                    textAlign: 'center',
                    lineHeight: 1.5,
                  }}
                >
                  {feature.desc}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 过渡文字 */}
      {frame >= 240 && (
        <div
          style={{
            position: 'absolute',
            fontSize: 42,
            color: '#fff',
            fontWeight: 600,
            opacity: interpolate(frame, [240, 270], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        >
          看看它是如何工作的 →
        </div>
      )}
    </AbsoluteFill>
  );
};

import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

export const ClosingScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 场景渐入
  const fadeIn = interpolate(frame, [0, fps * 2], [0, 1], { extrapolateRight: 'clamp' });

  // 粒子背景
  const particles = Array.from({ length: 100 }, (_, i) => ({
    id: i,
    x: Math.random() * 1920,
    y: Math.random() * 1080,
    size: 2 + Math.random() * 3,
    hue: 200 + Math.random() * 60,
    speed: 0.5 + Math.random() * 1.5,
  }));

  // Logo渐入
  const logoOpacity = interpolate(frame, [fps * 2, fps * 4], [0, 1], {
    extrapolateRight: 'clamp',
  });

  const logoScale = interpolate(frame, [fps * 2, fps * 5], [0.8, 1], {
    extrapolateRight: 'clamp',
  });

  // 标语渐入
  const sloganOpacity = interpolate(frame, [fps * 5, fps * 7], [0, 1], {
    extrapolateRight: 'clamp',
  });

  // 特性列表
  const features = [
    { icon: '🚀', text: '10秒生成专业简历', delay: fps * 8 },
    { icon: '🎨', text: '12种精美模板', delay: fps * 9 },
    { icon: '✏️', text: '实时编辑预览', delay: fps * 10 },
    { icon: '📱', text: '完美响应式设计', delay: fps * 11 },
  ];

  // CTA按钮
  const ctaOpacity = interpolate(frame, [fps * 13, fps * 15], [0, 1], {
    extrapolateRight: 'clamp',
  });

  const ctaScale = interpolate(frame, [fps * 13, fps * 16], [0.9, 1], {
    extrapolateRight: 'clamp',
  });

  // 底部信息
  const footerOpacity = interpolate(frame, [fps * 16, fps * 18], [0, 1], {
    extrapolateRight: 'clamp',
  });

  // 结尾淡出
  const fadeOut = interpolate(frame, [fps * 28, fps * 30], [1, 0], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#000',
        opacity: fadeIn * fadeOut,
      }}
    >
      {/* 动态粒子背景 */}
      <div style={{ position: 'absolute', width: '100%', height: '100%' }}>
        {particles.map((particle) => {
          const y = (particle.y + frame * particle.speed) % 1080;

          return (
            <div
              key={particle.id}
              style={{
                position: 'absolute',
                left: particle.x,
                top: y,
                width: particle.size,
                height: particle.size,
                borderRadius: '50%',
                backgroundColor: `hsl(${particle.hue}, 70%, 60%)`,
                opacity: 0.6,
                boxShadow: `0 0 ${particle.size * 2}px hsl(${particle.hue}, 70%, 60%)`,
              }}
            />
          );
        })}
      </div>

      {/* Logo和品牌 */}
      <div
        style={{
          position: 'absolute',
          top: 200,
          left: 0,
          right: 0,
          textAlign: 'center',
          opacity: logoOpacity,
          transform: `scale(${logoScale})`,
        }}
      >
        <div
          style={{
            fontSize: 120,
            marginBottom: 30,
          }}
        >
          📄
        </div>
        <h1
          style={{
            fontSize: 120,
            fontWeight: 900,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            margin: 0,
            letterSpacing: -2,
            fontFamily: 'system-ui, -apple-system, sans-serif',
          }}
        >
          易简历
        </h1>
      </div>

      {/* 标语 */}
      <div
        style={{
          position: 'absolute',
          top: 450,
          left: 0,
          right: 0,
          textAlign: 'center',
          opacity: sloganOpacity,
        }}
      >
        <p
          style={{
            fontSize: 56,
            color: '#e0e0e0',
            fontWeight: 300,
            margin: 0,
            letterSpacing: 4,
            fontFamily: 'system-ui, -apple-system, sans-serif',
          }}
        >
          让每一份简历都闪耀光芒
        </p>
      </div>

      {/* 特性列表 */}
      <div
        style={{
          position: 'absolute',
          top: 570,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          gap: 60,
        }}
      >
        {features.map((feature, index) => {
          const featureOpacity = interpolate(
            frame,
            [feature.delay, feature.delay + fps * 0.5],
            [0, 1],
            { extrapolateRight: 'clamp' }
          );

          return (
            <div
              key={index}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 15,
                opacity: featureOpacity,
              }}
            >
              <div style={{ fontSize: 36 }}>{feature.icon}</div>
              <span
                style={{
                  fontSize: 28,
                  color: '#ccc',
                  fontFamily: 'system-ui, -apple-system, sans-serif',
                }}
              >
                {feature.text}
              </span>
            </div>
          );
        })}
      </div>

      {/* CTA按钮 */}
      <div
        style={{
          position: 'absolute',
          top: 720,
          left: 0,
          right: 0,
          textAlign: 'center',
          opacity: ctaOpacity,
          transform: `scale(${ctaScale})`,
        }}
      >
        <div
          style={{
            display: 'inline-block',
            padding: '30px 80px',
            fontSize: 48,
            fontWeight: 700,
            color: '#fff',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: 60,
            cursor: 'pointer',
            boxShadow: '0 20px 60px rgba(102, 126, 234, 0.4)',
            fontFamily: 'system-ui, -apple-system, sans-serif',
          }}
        >
          立即开始 →
        </div>
      </div>

      {/* 底部信息 */}
      <div
        style={{
          position: 'absolute',
          bottom: 100,
          left: 0,
          right: 0,
          textAlign: 'center',
          opacity: footerOpacity,
        }}
      >
        <p
          style={{
            fontSize: 28,
            color: '#888',
            margin: 0,
            marginBottom: 15,
            fontFamily: 'system-ui, -apple-system, sans-serif',
          }}
        >
          100% 免费 • 无需注册 • 即刻使用
        </p>
        <p
          style={{
            fontSize: 24,
            color: '#666',
            margin: 0,
            fontFamily: 'system-ui, -apple-system, sans-serif',
          }}
        >
          www.easyresume.ai
        </p>
      </div>
    </AbsoluteFill>
  );
};

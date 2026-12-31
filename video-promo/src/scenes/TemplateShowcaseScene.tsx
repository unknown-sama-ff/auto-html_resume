import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

export const TemplateShowcaseScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 12种模板
  const templates = [
    { name: '极简商务', color: '#667eea', emoji: '💼' },
    { name: '工程技术', color: '#43a047', emoji: '⚙️' },
    { name: '编辑作品集', color: '#fb8c00', emoji: '🎨' },
    { name: '学术研究', color: '#5e35b1', emoji: '📚' },
    { name: '时间线叙事', color: '#00acc1', emoji: '📅' },
    { name: '现代侧栏', color: '#e53935', emoji: '📱' },
    { name: '商务专业', color: '#1e88e5', emoji: '💻' },
    { name: '紧凑单栏', color: '#8e24aa', emoji: '📄' },
    { name: '作品展示', color: '#ff6f00', emoji: '🖼️' },
    { name: '校园新锐', color: '#00897b', emoji: '🎓' },
    { name: '经典履历', color: '#6d4c41', emoji: '📜' },
    { name: '信息卡片', color: '#546e7a', emoji: '💳' },
  ];

  // 场景渐入
  const fadeIn = interpolate(frame, [0, fps], [0, 1], { extrapolateRight: 'clamp' });

  // 标题动画
  const titleY = interpolate(frame, [0, fps * 2], [-100, 0], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#0a0a0a', opacity: fadeIn }}>
      {/* 标题 */}
      <div
        style={{
          position: 'absolute',
          top: 80,
          left: 0,
          right: 0,
          textAlign: 'center',
          transform: `translateY(${titleY}px)`,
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
          12 种精美模板
        </h2>
        <p
          style={{
            fontSize: 36,
            color: '#999',
            marginTop: 20,
            fontFamily: 'system-ui, -apple-system, sans-serif',
          }}
        >
          总有一款适合你
        </p>
      </div>

      {/* 模板网格 */}
      <div
        style={{
          position: 'absolute',
          left: 200,
          right: 200,
          top: 300,
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 40,
        }}
      >
        {templates.map((template, index) => {
          const delay = fps * 2 + index * 5;
          const cardOpacity = interpolate(frame, [delay, delay + fps * 0.5], [0, 1], {
            extrapolateRight: 'clamp',
          });

          const cardScale = interpolate(frame, [delay, delay + fps * 0.8], [0.8, 1], {
            extrapolateRight: 'clamp',
          });

          // 悬浮动画
          const floatY = Math.sin((frame + index * 20) / 30) * 10;

          return (
            <div
              key={index}
              style={{
                opacity: cardOpacity,
                transform: `scale(${cardScale}) translateY(${floatY}px)`,
              }}
            >
              <div
                style={{
                  backgroundColor: '#1a1a1a',
                  borderRadius: 15,
                  padding: 30,
                  border: `3px solid ${template.color}`,
                  height: 200,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 20,
                  boxShadow: `0 10px 30px ${template.color}33`,
                  transition: 'all 0.3s',
                }}
              >
                <div style={{ fontSize: 60 }}>{template.emoji}</div>
                <div
                  style={{
                    fontSize: 24,
                    fontWeight: 600,
                    color: template.color,
                    textAlign: 'center',
                    fontFamily: 'system-ui, -apple-system, sans-serif',
                  }}
                >
                  {template.name}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 底部特性 */}
      <div
        style={{
          position: 'absolute',
          bottom: 100,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          gap: 80,
          opacity: interpolate(frame, [fps * 10, fps * 12], [0, 1], {
            extrapolateRight: 'clamp',
          }),
        }}
      >
        {['一键切换', '实时预览', '导出完美'].map((text, i) => (
          <div
            key={i}
            style={{
              fontSize: 32,
              color: '#999',
              fontFamily: 'system-ui, -apple-system, sans-serif',
            }}
          >
            ✓ {text}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

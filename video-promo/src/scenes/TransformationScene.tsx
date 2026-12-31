import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

export const TransformationScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 光芒从中心爆发
  const burstScale = interpolate(frame, [0, fps * 2], [0, 3], {
    extrapolateRight: 'clamp',
  });

  const burstOpacity = interpolate(frame, [fps * 1.5, fps * 2.5], [1, 0], {
    extrapolateRight: 'clamp',
  });

  // AI图标渐入
  const iconOpacity = interpolate(frame, [fps, fps * 2], [0, 1], {
    extrapolateRight: 'clamp',
  });

  const iconScale = interpolate(frame, [fps, fps * 2.5], [0.5, 1], {
    extrapolateRight: 'clamp',
  });

  // 文字渐入
  const textOpacity = interpolate(frame, [fps * 2, fps * 3], [0, 1], {
    extrapolateRight: 'clamp',
  });

  // 特性列表
  const features = [
    { text: 'AI 智能分析岗位需求', icon: '🎯', delay: fps * 3 },
    { text: '自动匹配个人经历', icon: '✨', delay: fps * 3.5 },
    { text: '一键生成定制简历', icon: '🚀', delay: fps * 4 },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* 爆发光芒 */}
      <div
        style={{
          position: 'absolute',
          width: 400,
          height: 400,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(102, 126, 234, 1) 0%, transparent 70%)',
          transform: `scale(${burstScale})`,
          opacity: burstOpacity,
        }}
      />

      {/* 中心AI符号 */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 60,
          opacity: iconOpacity,
          transform: `scale(${iconScale})`,
        }}
      >
        {/* AI图标 */}
        <div
          style={{
            width: 200,
            height: 200,
            borderRadius: 30,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 100,
            boxShadow: '0 20px 60px rgba(102, 126, 234, 0.5)',
          }}
        >
          🤖
        </div>

        {/* 标题 */}
        <h2
          style={{
            fontSize: 80,
            fontWeight: 700,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            margin: 0,
            opacity: textOpacity,
            fontFamily: 'system-ui, -apple-system, sans-serif',
          }}
        >
          AI 的魔法降临
        </h2>
      </div>

      {/* 特性列表 */}
      <div
        style={{
          position: 'absolute',
          bottom: 150,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          gap: 100,
        }}
      >
        {features.map((feature, index) => {
          const featureOpacity = interpolate(
            frame,
            [feature.delay, feature.delay + fps * 0.5],
            [0, 1],
            { extrapolateRight: 'clamp' }
          );

          const featureY = interpolate(
            frame,
            [feature.delay, feature.delay + fps * 0.8],
            [50, 0],
            { extrapolateRight: 'clamp' }
          );

          return (
            <div
              key={index}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 20,
                opacity: featureOpacity,
                transform: `translateY(${featureY}px)`,
              }}
            >
              <div style={{ fontSize: 60 }}>{feature.icon}</div>
              <span
                style={{
                  fontSize: 28,
                  color: '#e0e0e0',
                  textAlign: 'center',
                  maxWidth: 200,
                  fontFamily: 'system-ui, -apple-system, sans-serif',
                }}
              >
                {feature.text}
              </span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

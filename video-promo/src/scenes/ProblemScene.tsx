import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

export const ProblemScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 渐入效果
  const fadeIn = interpolate(frame, [0, fps], [0, 1], { extrapolateRight: 'clamp' });

  // 问题列表动画
  const problems = [
    { text: '投递数十份简历，石沉大海', delay: fps },
    { text: '不同岗位需要不同简历，手工修改太累', delay: fps * 2 },
    { text: '不知道如何突出自己的优势', delay: fps * 3 },
    { text: '简历格式混乱，缺乏专业感', delay: fps * 4 },
  ];

  // 混乱的简历碎片效果
  const fragments = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    x: Math.random() * 1920,
    y: Math.random() * 1080,
    rotation: Math.random() * 360,
    opacity: 0.1 + Math.random() * 0.3,
  }));

  return (
    <AbsoluteFill style={{ backgroundColor: '#0a0a0a', opacity: fadeIn }}>
      {/* 背景碎片 - 象征混乱 */}
      <div style={{ position: 'absolute', width: '100%', height: '100%', overflow: 'hidden' }}>
        {fragments.map((frag) => {
          const fragmentY = interpolate(
            frame,
            [0, fps * 20],
            [frag.y, frag.y - 200],
            { extrapolateRight: 'clamp' }
          );

          return (
            <div
              key={frag.id}
              style={{
                position: 'absolute',
                left: frag.x,
                top: fragmentY,
                width: 150,
                height: 200,
                backgroundColor: '#1a1a1a',
                border: '1px solid #333',
                transform: `rotate(${frag.rotation}deg)`,
                opacity: frag.opacity,
              }}
            />
          );
        })}
      </div>

      {/* 主标题 */}
      <div
        style={{
          position: 'absolute',
          top: 150,
          left: 0,
          right: 0,
          textAlign: 'center',
          opacity: interpolate(frame, [0, fps], [0, 1], { extrapolateRight: 'clamp' }),
        }}
      >
        <h2
          style={{
            fontSize: 80,
            fontWeight: 700,
            color: '#ff4444',
            margin: 0,
            fontFamily: 'system-ui, -apple-system, sans-serif',
          }}
        >
          求职者的困境
        </h2>
      </div>

      {/* 问题列表 */}
      <div
        style={{
          position: 'absolute',
          left: 200,
          top: 350,
          display: 'flex',
          flexDirection: 'column',
          gap: 50,
        }}
      >
        {problems.map((problem, index) => {
          const itemOpacity = interpolate(
            frame,
            [problem.delay, problem.delay + fps * 0.5],
            [0, 1],
            { extrapolateRight: 'clamp' }
          );

          const itemX = interpolate(
            frame,
            [problem.delay, problem.delay + fps * 0.8],
            [-100, 0],
            { extrapolateRight: 'clamp' }
          );

          return (
            <div
              key={index}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 30,
                opacity: itemOpacity,
                transform: `translateX(${itemX}px)`,
              }}
            >
              <div
                style={{
                  width: 20,
                  height: 20,
                  backgroundColor: '#ff4444',
                  borderRadius: '50%',
                }}
              />
              <span
                style={{
                  fontSize: 48,
                  color: '#ccc',
                  fontWeight: 300,
                  fontFamily: 'system-ui, -apple-system, sans-serif',
                }}
              >
                {problem.text}
              </span>
            </div>
          );
        })}
      </div>

      {/* 底部提示 */}
      <div
        style={{
          position: 'absolute',
          bottom: 100,
          left: 0,
          right: 0,
          textAlign: 'center',
          opacity: interpolate(frame, [fps * 5, fps * 6], [0, 1], { extrapolateRight: 'clamp' }),
        }}
      >
        <p
          style={{
            fontSize: 40,
            color: '#888',
            margin: 0,
            fontStyle: 'italic',
            fontFamily: 'system-ui, -apple-system, sans-serif',
          }}
        >
          直到...
        </p>
      </div>
    </AbsoluteFill>
  );
};

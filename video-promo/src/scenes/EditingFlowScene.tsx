import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

export const EditingFlowScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 场景渐入
  const fadeIn = interpolate(frame, [0, fps], [0, 1], { extrapolateRight: 'clamp' });

  // 简历预览
  const resumeOpacity = interpolate(frame, [0, fps], [0, 1], { extrapolateRight: 'clamp' });

  // 编辑功能展示
  const features = [
    { icon: '✏️', title: '实时编辑', desc: '点击即可修改', delay: fps * 1 },
    { icon: '🎨', title: '12种模板', desc: '随心切换风格', delay: fps * 2 },
    { icon: '🔄', title: '撤销重做', desc: '自由探索不怕错', delay: fps * 3 },
    { icon: '📱', title: '响应式', desc: '任何设备完美显示', delay: fps * 4 },
  ];

  // 光标移动动画
  const cursorX = interpolate(frame, [fps * 5, fps * 7], [1000, 1100], {
    extrapolateRight: 'clamp',
  });
  const cursorY = interpolate(frame, [fps * 5, fps * 7], [400, 450], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#0f0f0f', opacity: fadeIn }}>
      {/* 标题 */}
      <div
        style={{
          position: 'absolute',
          top: 80,
          left: 0,
          right: 0,
          textAlign: 'center',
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
          优雅的编辑体验
        </h2>
      </div>

      {/* 左侧：简历预览 */}
      <div
        style={{
          position: 'absolute',
          left: 150,
          top: 220,
          width: 700,
          height: 700,
          opacity: resumeOpacity,
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            backgroundColor: '#fff',
            borderRadius: 20,
            padding: 60,
            boxShadow: '0 20px 80px rgba(0, 0, 0, 0.4)',
            border: '3px solid #667eea',
          }}
        >
          <div
            style={{
              fontSize: 44,
              fontWeight: 700,
              color: '#333',
              marginBottom: 15,
              fontFamily: 'system-ui, -apple-system, sans-serif',
            }}
          >
            张三
          </div>
          <div
            style={{
              fontSize: 28,
              color: '#667eea',
              marginBottom: 40,
              fontFamily: 'system-ui, -apple-system, sans-serif',
            }}
          >
            高级前端工程师
          </div>

          <div style={{ marginBottom: 30 }}>
            <div
              style={{
                fontSize: 32,
                fontWeight: 600,
                color: '#333',
                marginBottom: 15,
                fontFamily: 'system-ui, -apple-system, sans-serif',
              }}
            >
              工作经历
            </div>
            <div style={{ fontSize: 22, color: '#666', lineHeight: 1.8, fontFamily: 'system-ui' }}>
              <div
                style={{
                  backgroundColor: frame > fps * 6 && frame < fps * 8 ? '#fff3cd' : 'transparent',
                  padding: '5px 10px',
                  borderRadius: 5,
                  transition: 'background-color 0.3s',
                }}
              >
                某科技公司 - 前端架构师
              </div>
              <div style={{ fontSize: 18, color: '#999', marginTop: 5 }}>2020 - 至今</div>
            </div>
          </div>

          <div>
            <div
              style={{
                fontSize: 32,
                fontWeight: 600,
                color: '#333',
                marginBottom: 15,
                fontFamily: 'system-ui, -apple-system, sans-serif',
              }}
            >
              技能专长
            </div>
            <div style={{ fontSize: 22, color: '#666', lineHeight: 1.6, fontFamily: 'system-ui' }}>
              React • TypeScript • Node.js
            </div>
          </div>
        </div>

        {/* 编辑光标 */}
        {frame > fps * 5 && frame < fps * 8 && (
          <div
            style={{
              position: 'absolute',
              left: cursorX - 150,
              top: cursorY - 220,
              width: 3,
              height: 30,
              backgroundColor: '#667eea',
              animation: 'blink 1s infinite',
            }}
          />
        )}
      </div>

      {/* 右侧：功能列表 */}
      <div
        style={{
          position: 'absolute',
          right: 150,
          top: 250,
          width: 600,
          display: 'flex',
          flexDirection: 'column',
          gap: 50,
        }}
      >
        {features.map((feature, index) => {
          const itemOpacity = interpolate(
            frame,
            [feature.delay, feature.delay + fps * 0.5],
            [0, 1],
            { extrapolateRight: 'clamp' }
          );

          const itemX = interpolate(
            frame,
            [feature.delay, feature.delay + fps * 0.8],
            [100, 0],
            { extrapolateRight: 'clamp' }
          );

          return (
            <div
              key={index}
              style={{
                backgroundColor: '#1a1a1a',
                padding: 40,
                borderRadius: 20,
                border: '2px solid #333',
                display: 'flex',
                alignItems: 'center',
                gap: 30,
                opacity: itemOpacity,
                transform: `translateX(${itemX}px)`,
              }}
            >
              <div style={{ fontSize: 60 }}>{feature.icon}</div>
              <div>
                <div
                  style={{
                    fontSize: 36,
                    fontWeight: 600,
                    color: '#e0e0e0',
                    marginBottom: 10,
                    fontFamily: 'system-ui, -apple-system, sans-serif',
                  }}
                >
                  {feature.title}
                </div>
                <div
                  style={{
                    fontSize: 24,
                    color: '#999',
                    fontFamily: 'system-ui, -apple-system, sans-serif',
                  }}
                >
                  {feature.desc}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 底部提示 */}
      <div
        style={{
          position: 'absolute',
          bottom: 80,
          left: 0,
          right: 0,
          textAlign: 'center',
          opacity: interpolate(frame, [fps * 8, fps * 10], [0, 1], { extrapolateRight: 'clamp' }),
        }}
      >
        <p
          style={{
            fontSize: 36,
            color: '#999',
            margin: 0,
            fontFamily: 'system-ui, -apple-system, sans-serif',
          }}
        >
          所见即所得，轻松完成专业简历
        </p>
      </div>
    </AbsoluteFill>
  );
};

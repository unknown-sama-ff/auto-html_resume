import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

export const ExportScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 场景渐入
  const fadeIn = interpolate(frame, [0, fps], [0, 1], { extrapolateRight: 'clamp' });

  // 简历浮现
  const resumeY = interpolate(frame, [0, fps * 2], [100, 0], {
    extrapolateRight: 'clamp',
  });

  const resumeOpacity = interpolate(frame, [0, fps * 2], [0, 1], {
    extrapolateRight: 'clamp',
  });

  // 导出选项
  const exportOptions = [
    { format: 'PDF', icon: '📄', desc: '最佳打印效果', delay: fps * 3 },
    { format: 'HTML', icon: '🌐', desc: '在线分享链接', delay: fps * 4 },
    { format: 'PNG', icon: '🖼️', desc: '图片格式保存', delay: fps * 5 },
  ];

  // 下载动画
  const downloadProgress = interpolate(frame, [fps * 8, fps * 12], [0, 100], {
    extrapolateRight: 'clamp',
  });

  // 成功提示
  const successOpacity = interpolate(frame, [fps * 12, fps * 14], [0, 1], {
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
          一键导出
        </h2>
        <p
          style={{
            fontSize: 36,
            color: '#999',
            marginTop: 20,
            fontFamily: 'system-ui, -apple-system, sans-serif',
          }}
        >
          多种格式，随心选择
        </p>
      </div>

      {/* 中间：简历预览 */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: `translate(-50%, calc(-50% + ${resumeY}px))`,
          opacity: resumeOpacity,
        }}
      >
        <div
          style={{
            width: 600,
            height: 800,
            backgroundColor: '#fff',
            borderRadius: 20,
            padding: 60,
            boxShadow: '0 30px 100px rgba(0, 0, 0, 0.5)',
            border: '3px solid #667eea',
          }}
        >
          <div
            style={{
              fontSize: 48,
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

          <div style={{ fontSize: 22, color: '#666', lineHeight: 2, fontFamily: 'system-ui' }}>
            <div style={{ marginBottom: 30 }}>
              <div style={{ fontWeight: 600, color: '#333', marginBottom: 10 }}>工作经历</div>
              <div>某科技公司 - 前端架构师</div>
            </div>

            <div style={{ marginBottom: 30 }}>
              <div style={{ fontWeight: 600, color: '#333', marginBottom: 10 }}>技能专长</div>
              <div>React • TypeScript • Node.js</div>
            </div>

            <div>
              <div style={{ fontWeight: 600, color: '#333', marginBottom: 10 }}>项目经验</div>
              <div>大型电商平台开发</div>
            </div>
          </div>
        </div>

        {/* 发光效果 */}
        <div
          style={{
            position: 'absolute',
            top: -20,
            left: -20,
            right: -20,
            bottom: -20,
            borderRadius: 25,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            opacity: 0.2,
            filter: 'blur(20px)',
            zIndex: -1,
          }}
        />
      </div>

      {/* 导出选项 */}
      <div
        style={{
          position: 'absolute',
          bottom: 200,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          gap: 60,
        }}
      >
        {exportOptions.map((option, index) => {
          const optionOpacity = interpolate(
            frame,
            [option.delay, option.delay + fps * 0.5],
            [0, 1],
            { extrapolateRight: 'clamp' }
          );

          const optionY = interpolate(
            frame,
            [option.delay, option.delay + fps * 0.8],
            [50, 0],
            { extrapolateRight: 'clamp' }
          );

          return (
            <div
              key={index}
              style={{
                opacity: optionOpacity,
                transform: `translateY(${optionY}px)`,
              }}
            >
              <div
                style={{
                  backgroundColor: '#1a1a1a',
                  borderRadius: 15,
                  padding: 30,
                  border: '2px solid #667eea',
                  width: 200,
                  textAlign: 'center',
                  cursor: 'pointer',
                }}
              >
                <div style={{ fontSize: 60, marginBottom: 15 }}>{option.icon}</div>
                <div
                  style={{
                    fontSize: 32,
                    fontWeight: 600,
                    color: '#667eea',
                    marginBottom: 10,
                    fontFamily: 'system-ui, -apple-system, sans-serif',
                  }}
                >
                  {option.format}
                </div>
                <div
                  style={{
                    fontSize: 18,
                    color: '#999',
                    fontFamily: 'system-ui, -apple-system, sans-serif',
                  }}
                >
                  {option.desc}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 下载进度 */}
      {frame > fps * 8 && frame < fps * 14 && (
        <div
          style={{
            position: 'absolute',
            bottom: 100,
            left: 400,
            right: 400,
          }}
        >
          <div
            style={{
              height: 10,
              backgroundColor: '#333',
              borderRadius: 5,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${downloadProgress}%`,
                background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
                transition: 'width 0.3s',
              }}
            />
          </div>
          <div
            style={{
              fontSize: 24,
              color: '#667eea',
              textAlign: 'center',
              marginTop: 15,
              fontFamily: 'system-ui, -apple-system, sans-serif',
            }}
          >
            导出中... {Math.round(downloadProgress)}%
          </div>
        </div>
      )}

      {/* 成功提示 */}
      {frame > fps * 12 && (
        <div
          style={{
            position: 'absolute',
            bottom: 100,
            left: 0,
            right: 0,
            textAlign: 'center',
            opacity: successOpacity,
          }}
        >
          <div style={{ fontSize: 60, marginBottom: 20 }}>✅</div>
          <div
            style={{
              fontSize: 40,
              fontWeight: 600,
              color: '#4caf50',
              fontFamily: 'system-ui, -apple-system, sans-serif',
            }}
          >
            导出成功！
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

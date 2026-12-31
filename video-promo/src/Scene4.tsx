import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  spring,
  useVideoConfig,
} from 'remotion';

// 第四幕：实时编辑 - 展示编辑器交互
export const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 编辑器界面滑入
  const editorSlide = spring({
    frame: frame - 20,
    fps,
    config: {
      damping: 20,
      stiffness: 80,
    },
  });

  // 侧边栏展开
  const sidebarExpand = spring({
    frame: frame - 60,
    fps,
    config: {
      damping: 15,
    },
  });

  // 打字效果
  const typingProgress = Math.min((frame - 100) / 100, 1);
  const originalText = '负责产品规划和设计';
  const newText = '主导 B 端 SaaS 产品从 0 到 1，服务 200+ 企业客户，实现年度 ARR 增长 300%';

  const displayedText = frame < 150
    ? originalText
    : newText.slice(0, Math.floor((frame - 150) / 2));

  // 光标闪烁
  const cursorVisible = Math.sin(frame / 15) > 0;

  // 实时预览更新动画
  const previewPulse = spring({
    frame: frame - 150,
    fps,
    config: {
      damping: 10,
      stiffness: 100,
    },
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#f8fafc',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      {/* 顶部工具栏 */}
      {frame >= 20 && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 70,
            backgroundColor: '#1e293b',
            display: 'flex',
            alignItems: 'center',
            padding: '0 40px',
            boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
            opacity: editorSlide,
            transform: `translateY(${(1 - editorSlide) * -70}px)`,
          }}
        >
          <div style={{ fontSize: 24, fontWeight: 700, color: '#fff' }}>
            AI 简历编辑器
          </div>
          <div style={{ flex: 1 }} />
          <div
            style={{
              fontSize: 16,
              color: '#94a3b8',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              padding: '8px 20px',
              borderRadius: 20,
            }}
          >
            实时预览模式
          </div>
        </div>
      )}

      {/* 主编辑区域 */}
      {frame >= 40 && (
        <div
          style={{
            display: 'flex',
            width: '90%',
            height: 'calc(100% - 150px)',
            marginTop: 70,
            gap: 30,
            opacity: editorSlide,
          }}
        >
          {/* 左侧 - 编辑区 */}
          <div
            style={{
              flex: 1,
              backgroundColor: '#fff',
              borderRadius: 16,
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
              padding: 40,
              display: 'flex',
              flexDirection: 'column',
              gap: 30,
            }}
          >
            {/* 岗位选择器 */}
            {frame >= 60 && (
              <div
                style={{
                  opacity: sidebarExpand,
                  transform: `translateX(${(1 - sidebarExpand) * -50}px)`,
                }}
              >
                <div
                  style={{
                    fontSize: 14,
                    color: '#64748b',
                    marginBottom: 10,
                    fontWeight: 600,
                  }}
                >
                  目标岗位
                </div>
                <div
                  style={{
                    display: 'flex',
                    gap: 10,
                    flexWrap: 'wrap',
                  }}
                >
                  {['产品经理', '项目经理', '数据分析'].map((title, i) => (
                    <div
                      key={i}
                      style={{
                        padding: '10px 20px',
                        backgroundColor: i === 0 ? '#3b82f6' : '#e2e8f0',
                        color: i === 0 ? '#fff' : '#64748b',
                        borderRadius: 8,
                        fontSize: 14,
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.3s',
                      }}
                    >
                      {title}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 工作经历编辑区 */}
            {frame >= 80 && (
              <div
                style={{
                  flex: 1,
                  border: '2px solid #e2e8f0',
                  borderRadius: 12,
                  padding: 30,
                  backgroundColor: '#fafafa',
                }}
              >
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 700,
                    color: '#1e293b',
                    marginBottom: 20,
                  }}
                >
                  工作经历 - 产品经理
                </div>

                <div
                  style={{
                    fontSize: 14,
                    color: '#64748b',
                    marginBottom: 8,
                  }}
                >
                  工作内容
                </div>

                {/* 文本编辑区 */}
                <div
                  style={{
                    backgroundColor: '#fff',
                    border: frame >= 150 ? '2px solid #3b82f6' : '2px solid #e2e8f0',
                    borderRadius: 8,
                    padding: 20,
                    fontSize: 16,
                    lineHeight: 1.8,
                    color: '#334155',
                    minHeight: 120,
                    position: 'relative',
                    boxShadow: frame >= 150 ? '0 0 0 3px rgba(59, 130, 246, 0.1)' : 'none',
                  }}
                >
                  {displayedText}
                  {frame >= 150 && cursorVisible && (
                    <span style={{ color: '#3b82f6' }}>|</span>
                  )}
                </div>

                {/* AI 建议提示 */}
                {frame >= 180 && (
                  <div
                    style={{
                      marginTop: 15,
                      fontSize: 13,
                      color: '#8b5cf6',
                      backgroundColor: '#f3e8ff',
                      padding: '12px 16px',
                      borderRadius: 8,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      opacity: interpolate(frame, [180, 200], [0, 1], {
                        extrapolateLeft: 'clamp',
                        extrapolateRight: 'clamp',
                      }),
                    }}
                  >
                    <span style={{ fontSize: 16 }}>💡</span>
                    <span style={{ fontWeight: 600 }}>
                      AI 建议：添加具体数据让描述更有说服力
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 右侧 - 实时预览 */}
          <div
            style={{
              width: 450,
              backgroundColor: '#fff',
              borderRadius: 16,
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
              padding: 40,
              position: 'relative',
              transform: frame >= 150 ? `scale(${1 + previewPulse * 0.02})` : 'scale(1)',
            }}
          >
            {/* 预览标签 */}
            <div
              style={{
                position: 'absolute',
                top: 15,
                right: 15,
                fontSize: 12,
                color: '#10b981',
                backgroundColor: '#d1fae5',
                padding: '6px 12px',
                borderRadius: 12,
                fontWeight: 600,
              }}
            >
              ⚡ 实时预览
            </div>

            {/* 简历预览内容 */}
            <div style={{ marginTop: 30 }}>
              <div
                style={{
                  fontSize: 28,
                  fontWeight: 900,
                  color: '#1e293b',
                  marginBottom: 8,
                }}
              >
                张三
              </div>
              <div
                style={{
                  fontSize: 16,
                  color: '#64748b',
                  marginBottom: 25,
                  paddingBottom: 20,
                  borderBottom: '3px solid #3b82f6',
                }}
              >
                产品经理
              </div>

              <div
                style={{
                  marginTop: 25,
                }}
              >
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    color: '#3b82f6',
                    marginBottom: 12,
                    textTransform: 'uppercase',
                    letterSpacing: 1,
                  }}
                >
                  工作经历
                </div>

                <div
                  style={{
                    fontSize: 13,
                    lineHeight: 1.8,
                    color: '#475569',
                    backgroundColor: frame >= 150 ? '#eff6ff' : 'transparent',
                    padding: frame >= 150 ? 15 : 0,
                    borderRadius: 8,
                    transition: 'all 0.3s',
                    borderLeft: frame >= 150 ? '3px solid #3b82f6' : 'none',
                  }}
                >
                  {displayedText}
                  {frame >= 150 && displayedText.length < newText.length && (
                    <span style={{ opacity: 0.5 }}>...</span>
                  )}
                </div>
              </div>
            </div>

            {/* 更新指示器 */}
            {frame >= 150 && frame < 250 && (
              <div
                style={{
                  position: 'absolute',
                  top: -10,
                  right: -10,
                  width: 40,
                  height: 40,
                  borderRadius: '50%',
                  backgroundColor: '#10b981',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  fontSize: 20,
                  animation: 'pulse 1s infinite',
                  boxShadow: '0 0 20px rgba(16, 185, 129, 0.5)',
                }}
              >
                ✓
              </div>
            )}
          </div>
        </div>
      )}

      {/* 底部提示文字 */}
      {frame >= 220 && (
        <div
          style={{
            position: 'absolute',
            bottom: 50,
            fontSize: 36,
            color: '#1e293b',
            fontWeight: 600,
            opacity: interpolate(frame, [220, 240], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        >
          所见即所得，<span style={{ color: '#3b82f6' }}>零延迟编辑</span>
        </div>
      )}
    </AbsoluteFill>
  );
};

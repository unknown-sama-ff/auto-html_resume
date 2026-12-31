import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  spring,
  useVideoConfig,
} from 'remotion';

// 第五幕：导出升华 - 多简历批量生成
export const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 中心简历缩放
  const centerScale = spring({
    frame: frame - 30,
    fps,
    config: {
      damping: 12,
      stiffness: 80,
    },
  });

  // 复制动画开始
  const copyStart = 90;

  // 简历配置
  const resumes = [
    {
      company: '字节跳动',
      position: '产品经理',
      color: '#3b82f6',
      icon: '🎯',
      angle: -60,
      distance: 350,
    },
    {
      company: '阿里巴巴',
      position: '项目经理',
      color: '#f59e0b',
      icon: '📊',
      angle: -30,
      distance: 380,
    },
    {
      company: '腾讯',
      position: '数据分析师',
      color: '#8b5cf6',
      icon: '📈',
      angle: 0,
      distance: 400,
    },
    {
      company: '美团',
      position: '运营经理',
      color: '#10b981',
      icon: '🚀',
      angle: 30,
      distance: 380,
    },
    {
      company: '小米',
      position: 'UI 设计师',
      color: '#ef4444',
      icon: '🎨',
      angle: 60,
      distance: 350,
    },
  ];

  // 飞出动画进度
  const getFlyProgress = (index: number) => {
    const delay = copyStart + index * 15;
    return spring({
      frame: frame - delay,
      fps,
      config: {
        damping: 15,
        stiffness: 100,
      },
    });
  };

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
      }}
    >
      {/* 发光背景 */}
      <div
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          background: `radial-gradient(circle at 50% 50%, rgba(255, 255, 255, ${Math.sin(frame / 30) * 0.1 + 0.1}) 0%, transparent 70%)`,
        }}
      />

      {/* 动态粒子 */}
      {Array.from({ length: 30 }).map((_, i) => {
        const angle = (i / 30) * Math.PI * 2;
        const radius = 300 + Math.sin(frame / 20 + i) * 50;
        const x = Math.cos(angle + frame / 50) * radius;
        const y = Math.sin(angle + frame / 50) * radius;

        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: `translate(${x}px, ${y}px)`,
              width: 4,
              height: 4,
              borderRadius: '50%',
              backgroundColor: 'rgba(255, 255, 255, 0.5)',
            }}
          />
        );
      })}

      {/* 中心母版简历 */}
      {frame < 180 && (
        <div
          style={{
            width: 300,
            height: 400,
            backgroundColor: '#fff',
            borderRadius: 16,
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
            padding: 30,
            transform: `scale(${centerScale})`,
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
          }}
        >
          {/* 简历标题 */}
          <div
            style={{
              fontSize: 24,
              fontWeight: 900,
              color: '#1e293b',
              textAlign: 'center',
              paddingBottom: 15,
              borderBottom: '3px solid #3b82f6',
            }}
          >
            张三的简历
          </div>

          {/* 简历内容 */}
          {[1, 2, 3, 4].map((_, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div
                style={{
                  height: 6,
                  backgroundColor: '#e2e8f0',
                  borderRadius: 3,
                  width: '90%',
                }}
              />
              <div
                style={{
                  height: 6,
                  backgroundColor: '#e2e8f0',
                  borderRadius: 3,
                  width: '75%',
                }}
              />
            </div>
          ))}

          {/* 魔法光效 */}
          {frame >= 60 && frame < copyStart && (
            <div
              style={{
                position: 'absolute',
                top: -5,
                left: -5,
                right: -5,
                bottom: -5,
                border: '3px solid #fbbf24',
                borderRadius: 18,
                boxShadow: '0 0 30px rgba(251, 191, 36, 0.6)',
                animation: 'pulse 1s infinite',
              }}
            />
          )}
        </div>
      )}

      {/* 复制出的多份简历 */}
      {frame >= copyStart &&
        resumes.map((resume, i) => {
          const progress = getFlyProgress(i);
          const angle = (resume.angle * Math.PI) / 180;
          const x = Math.cos(angle) * resume.distance * progress;
          const y = Math.sin(angle) * resume.distance * progress;

          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(${0.6 + progress * 0.4}) rotate(${progress * 10}deg)`,
                width: 280,
                height: 360,
                backgroundColor: '#fff',
                borderRadius: 16,
                boxShadow: '0 15px 40px rgba(0, 0, 0, 0.2)',
                padding: 25,
                opacity: progress,
                display: 'flex',
                flexDirection: 'column',
                gap: 15,
              }}
            >
              {/* 公司图标 */}
              <div
                style={{
                  fontSize: 40,
                  textAlign: 'center',
                }}
              >
                {resume.icon}
              </div>

              {/* 简历标题 */}
              <div
                style={{
                  fontSize: 18,
                  fontWeight: 900,
                  color: resume.color,
                  textAlign: 'center',
                  paddingBottom: 12,
                  borderBottom: `2px solid ${resume.color}`,
                }}
              >
                {resume.position}
              </div>

              {/* 公司名称 */}
              <div
                style={{
                  fontSize: 14,
                  color: '#64748b',
                  textAlign: 'center',
                  fontWeight: 600,
                }}
              >
                {resume.company}
              </div>

              {/* 内容块 */}
              {[1, 2, 3].map((_, j) => (
                <div
                  key={j}
                  style={{
                    height: 5,
                    backgroundColor: '#e2e8f0',
                    borderRadius: 3,
                    width: `${85 - j * 10}%`,
                  }}
                />
              ))}

              {/* 状态标签 */}
              <div
                style={{
                  position: 'absolute',
                  bottom: 15,
                  right: 15,
                  fontSize: 11,
                  color: resume.color,
                  backgroundColor: `${resume.color}20`,
                  padding: '5px 12px',
                  borderRadius: 12,
                  fontWeight: 600,
                }}
              >
                已优化
              </div>
            </div>
          );
        })}

      {/* 顶部标题 */}
      {frame >= 30 && frame < 90 && (
        <div
          style={{
            position: 'absolute',
            top: 100,
            fontSize: 48,
            color: '#fff',
            fontWeight: 700,
            textAlign: 'center',
            opacity: interpolate(frame, [30, 50], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        >
          一份基础，无限可能
        </div>
      )}

      {/* 批量生成提示 */}
      {frame >= copyStart + 60 && (
        <div
          style={{
            position: 'absolute',
            top: 120,
            fontSize: 52,
            color: '#fff',
            fontWeight: 800,
            textAlign: 'center',
            opacity: interpolate(frame, [copyStart + 60, copyStart + 90], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
            textShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
          }}
        >
          <div style={{ marginBottom: 20 }}>一键生成</div>
          <div style={{ fontSize: 42, color: '#fbbf24' }}>
            {resumes.length} 份定制简历
          </div>
        </div>
      )}

      {/* 底部说明 */}
      {frame >= 170 && (
        <div
          style={{
            position: 'absolute',
            bottom: 80,
            fontSize: 36,
            color: '#fff',
            fontWeight: 600,
            textAlign: 'center',
            opacity: interpolate(frame, [170, 190], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
            lineHeight: 1.6,
          }}
        >
          真实的你，匹配<span style={{ color: '#fbbf24' }}>每个机会</span>
        </div>
      )}
    </AbsoluteFill>
  );
};

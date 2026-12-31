import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  spring,
  useVideoConfig,
} from 'remotion';

// 第三幕：魔法时刻 - 展示真实模板切换
export const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 真实的模板配置（基于实际HTML模板）
  const templates = [
    {
      name: '极简商务',
      color: '#2d3748',
      primaryColor: '#2d3748',
      layout: 'single-column',
      sections: ['个人信息', '工作经历', '项目经验', '教育背景'],
    },
    {
      name: '现代科技',
      color: '#3b82f6',
      primaryColor: '#3b82f6',
      layout: 'sidebar',
      sections: ['技能专长', '工作经历', '项目亮点', '教育背景'],
    },
    {
      name: '创意设计',
      color: '#8b5cf6',
      primaryColor: '#8b5cf6',
      layout: 'two-column',
      sections: ['作品集', '设计经验', '技能树', '获奖经历'],
    },
    {
      name: '学术研究',
      color: '#059669',
      primaryColor: '#059669',
      layout: 'classic',
      sections: ['研究方向', '发表论文', '学术经历', '教育背景'],
    },
    {
      name: '商务专业',
      color: '#dc2626',
      primaryColor: '#dc2626',
      layout: 'executive',
      sections: ['核心优势', '职业经历', '管理经验', '教育背景'],
    },
    {
      name: '工程技术',
      color: '#0891b2',
      primaryColor: '#0891b2',
      layout: 'technical',
      sections: ['技术栈', '项目经验', '开源贡献', '教育背景'],
    },
  ];

  // 模板切换逻辑
  const templateCycleDuration = 60; // 每个模板显示60帧
  const currentIndex = Math.floor(frame / templateCycleDuration) % templates.length;
  const currentTemplate = templates[currentIndex];
  const nextTemplate = templates[(currentIndex + 1) % templates.length];

  // 切换进度
  const transitionProgress = (frame % templateCycleDuration) / templateCycleDuration;
  const isTransitioning = transitionProgress > 0.8;
  const transitionAmount = interpolate(
    transitionProgress,
    [0.8, 1.0],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  // AI 粒子效果
  const particles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    x: 20 + (i % 6) * 15,
    y: 20 + Math.floor(i / 6) * 15,
    delay: i * 3,
  }));

  // 连接线动画
  const connectionProgress = interpolate(frame, [0, 120], [0, 1], {
    extrapolateRight: 'clamp',
  });

  // 渲染简历预览卡片
  const renderResumeCard = (template: typeof templates[0], offset: number) => {
    const cardX = isTransitioning ? -offset * transitionAmount * 100 : -offset * 100;

    return (
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: `translate(calc(-50% + ${cardX}%), -50%)`,
          width: 600,
          height: 800,
          backgroundColor: '#fff',
          borderRadius: 16,
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
          padding: 50,
          display: 'flex',
          flexDirection: 'column',
          gap: 30,
          opacity: isTransitioning && offset !== 0 ? transitionAmount : 1,
        }}
      >
        {/* 简历头部 - 个人信息 */}
        <div
          style={{
            borderBottom: `4px solid ${template.primaryColor}`,
            paddingBottom: 20,
          }}
        >
          <div
            style={{
              fontSize: 42,
              fontWeight: 900,
              color: template.primaryColor,
              marginBottom: 10,
            }}
          >
            张三
          </div>
          <div
            style={{
              fontSize: 20,
              color: '#64748b',
              fontWeight: 600,
            }}
          >
            {template.name === '工程技术' ? '高级前端工程师' :
             template.name === '学术研究' ? '计算机科学研究员' :
             template.name === '创意设计' ? 'UI/UX 设计师' :
             template.name === '商务专业' ? '产品总监' :
             template.name === '现代科技' ? '全栈开发工程师' : '产品经理'}
          </div>
        </div>

        {/* 简历内容区域 */}
        {template.sections.map((section, i) => {
          const sectionDelay = i * 30;
          const sectionOpacity = interpolate(
            frame,
            [sectionDelay, sectionDelay + 20],
            [0, 1],
            {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }
          );

          return (
            <div
              key={i}
              style={{
                opacity: offset === 0 ? sectionOpacity : 1,
              }}
            >
              <div
                style={{
                  fontSize: 18,
                  fontWeight: 700,
                  color: template.primaryColor,
                  marginBottom: 12,
                  textTransform: 'uppercase',
                  letterSpacing: 1,
                }}
              >
                {section}
              </div>
              {/* 内容条 */}
              {[1, 2, 3].slice(0, i < 2 ? 3 : 2).map((_, j) => (
                <div
                  key={j}
                  style={{
                    height: 6,
                    backgroundColor: '#e2e8f0',
                    marginBottom: 8,
                    borderRadius: 3,
                    width: `${90 - j * 15}%`,
                  }}
                />
              ))}
            </div>
          );
        })}

        {/* 模板标识 */}
        <div
          style={{
            position: 'absolute',
            bottom: 20,
            right: 30,
            fontSize: 14,
            color: template.primaryColor,
            fontWeight: 600,
            backgroundColor: `${template.primaryColor}20`,
            padding: '8px 16px',
            borderRadius: 20,
          }}
        >
          {template.name}
        </div>
      </div>
    );
  };

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
      }}
    >
      {/* 背景网格 */}
      <div
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          backgroundImage: `
            radial-gradient(circle at 25% 25%, rgba(99, 102, 241, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 75% 75%, rgba(139, 92, 246, 0.1) 0%, transparent 50%)
          `,
        }}
      />

      {/* AI 处理可视化 - 左侧 */}
      {frame >= 120 && (
        <div
          style={{
            position: 'absolute',
            left: 100,
            top: '50%',
            transform: 'translateY(-50%)',
          }}
        >
          {/* AI 大脑图标 */}
          <div
            style={{
              width: 120,
              height: 120,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              fontSize: 60,
              marginBottom: 20,
              boxShadow: `0 0 ${30 + Math.sin(frame / 15) * 10}px rgba(99, 102, 241, 0.6)`,
            }}
          >
            🤖
          </div>

          {/* 粒子流动 */}
          {particles.map((p) => {
            const particleProgress = (frame - p.delay) % 60;
            const opacity = interpolate(particleProgress, [0, 30, 60], [0, 1, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });

            return (
              <div
                key={p.id}
                style={{
                  position: 'absolute',
                  width: 4,
                  height: 4,
                  borderRadius: '50%',
                  backgroundColor: '#6366f1',
                  left: `${p.x}%`,
                  top: `${p.y}%`,
                  opacity,
                  boxShadow: '0 0 10px rgba(99, 102, 241, 0.8)',
                }}
              />
            );
          })}

          {/* 连接线 */}
          <svg
            width="300"
            height="200"
            style={{
              position: 'absolute',
              left: 150,
              top: 0,
            }}
          >
            <path
              d="M 0 100 Q 150 50, 300 100"
              stroke="rgba(99, 102, 241, 0.5)"
              strokeWidth="3"
              fill="none"
              strokeDasharray="10 5"
              strokeDashoffset={-frame * 2}
            />
          </svg>
        </div>
      )}

      {/* 简历预览 - 中心 */}
      {renderResumeCard(currentTemplate, 0)}
      {isTransitioning && renderResumeCard(nextTemplate, -1)}

      {/* 模板计数器 */}
      {frame >= 60 && (
        <div
          style={{
            position: 'absolute',
            top: 60,
            right: 80,
            fontSize: 20,
            color: 'rgba(255, 255, 255, 0.7)',
            fontWeight: 600,
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            padding: '15px 30px',
            borderRadius: 30,
            backdropFilter: 'blur(10px)',
          }}
        >
          {currentIndex + 1} / {templates.length} 模板
        </div>
      )}

      {/* 底部说明文字 */}
      {frame >= 300 && (
        <div
          style={{
            position: 'absolute',
            bottom: 80,
            fontSize: 40,
            color: '#fff',
            fontWeight: 600,
            textAlign: 'center',
            opacity: interpolate(frame, [300, 330], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        >
          <span style={{ color: '#fbbf24' }}>AI 智能匹配</span>
          <br />
          每个岗位都有专属风格
        </div>
      )}
    </AbsoluteFill>
  );
};

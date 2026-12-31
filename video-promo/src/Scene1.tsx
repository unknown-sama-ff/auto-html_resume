import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
  Audio,
} from 'remotion';

// 第一幕：困境 - 更强烈的视觉冲击
export const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 打字机效果
  const typingProgress = Math.min(frame / 60, 1);
  const searchText = '招聘网站搜索...';
  const displayText = searchText.slice(0, Math.floor(typingProgress * searchText.length));

  const cursorOpacity = Math.sin(frame / 15) > 0 ? 1 : 0;

  // 痛点文字出现
  const painPoint1 = interpolate(frame, [60, 90], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const painPoint2 = interpolate(frame, [90, 120], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const painPoint3 = interpolate(frame, [120, 150], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 岗位卡片飞入
  const jobCardsStart = 180;
  const jobTitles = [
    { title: '产品经理', color: '#3b82f6', x: -300, y: -200 },
    { title: '前端工程师', color: '#8b5cf6', x: 300, y: -150 },
    { title: '数据分析师', color: '#10b981', x: -250, y: 100 },
    { title: 'UI设计师', color: '#f59e0b', x: 280, y: 150 },
    { title: '项目经理', color: '#ef4444', x: 0, y: -100 },
    { title: '运营专员', color: '#06b6d4', x: -100, y: 200 },
  ];

  // 粉碎效果
  const shatterStart = 300;
  const shatterProgress = interpolate(frame, [shatterStart, shatterStart + 60], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 问题文字
  const questionOpacity = interpolate(frame, [380, 410], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      {/* 动态背景网格 */}
      <div
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
          opacity: 0.5,
          transform: `translateY(${frame * 0.5}px)`,
        }}
      />

      {/* 搜索栏 - 打字机效果 */}
      {frame < 150 && (
        <div
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            padding: '20px 40px',
            borderRadius: 50,
            fontSize: 28,
            color: '#1e293b',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
            display: 'flex',
            alignItems: 'center',
            minWidth: 500,
          }}
        >
          <span style={{ marginRight: 20, opacity: 0.5 }}>🔍</span>
          {displayText}
          <span style={{ opacity: cursorOpacity, marginLeft: 2 }}>|</span>
        </div>
      )}

      {/* 三个痛点 */}
      {frame >= 60 && frame < 180 && (
        <div
          style={{
            position: 'absolute',
            top: '30%',
            display: 'flex',
            flexDirection: 'column',
            gap: 30,
            alignItems: 'center',
          }}
        >
          <div
            style={{
              fontSize: 32,
              color: '#ef4444',
              fontWeight: 600,
              opacity: painPoint1,
              transform: `translateX(${(1 - painPoint1) * -100}px)`,
            }}
          >
            ❌ 同一份简历，投遍所有岗位
          </div>
          <div
            style={{
              fontSize: 32,
              color: '#f59e0b',
              fontWeight: 600,
              opacity: painPoint2,
              transform: `translateX(${(1 - painPoint2) * 100}px)`,
            }}
          >
            ❌ 缺乏针对性，面试机会渺茫
          </div>
          <div
            style={{
              fontSize: 32,
              color: '#8b5cf6',
              fontWeight: 600,
              opacity: painPoint3,
              transform: `scale(${painPoint3})`,
            }}
          >
            ❌ 手动调整费时费力
          </div>
        </div>
      )}

      {/* 岗位卡片飞舞 */}
      {frame >= jobCardsStart && frame < shatterStart + 60 &&
        jobTitles.map((job, i) => {
          const cardDelay = i * 10;
          const cardProgress = interpolate(
            frame,
            [jobCardsStart + cardDelay, jobCardsStart + cardDelay + 40],
            [0, 1],
            {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }
          );

          // 粉碎时的移动
          const shatterX = job.x + shatterProgress * job.x * 2;
          const shatterY = job.y + shatterProgress * job.y * 2;
          const rotation = shatterProgress * (Math.random() * 360 - 180);

          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                transform: `translate(calc(-50% + ${shatterX * cardProgress}px), calc(-50% + ${shatterY * cardProgress}px)) rotate(${rotation}deg)`,
                backgroundColor: job.color,
                padding: '20px 40px',
                borderRadius: 12,
                fontSize: 24,
                color: '#fff',
                fontWeight: 600,
                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.3)',
                opacity: 1 - shatterProgress * 0.8,
                scale: cardProgress * (1 - shatterProgress * 0.3),
              }}
            >
              {job.title}
            </div>
          );
        })}

      {/* 底部疑问 */}
      {frame >= 380 && (
        <div
          style={{
            position: 'absolute',
            bottom: 120,
            fontSize: 48,
            color: '#fff',
            fontWeight: 700,
            textAlign: 'center',
            opacity: questionOpacity,
            lineHeight: 1.5,
          }}
        >
          同一个人，不同的岗位
          <br />
          <span style={{ color: '#fbbf24', fontSize: 52 }}>
            为什么要用同一份简历？
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
};

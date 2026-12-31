import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { OpeningScene } from './scenes/OpeningScene';
import { ProblemScene } from './scenes/ProblemScene';
import { TransformationScene } from './scenes/TransformationScene';
import { AIGenerationScene } from './scenes/AIGenerationScene';
import { EditingFlowScene } from './scenes/EditingFlowScene';
import { TemplateShowcaseScene } from './scenes/TemplateShowcaseScene';
import { ExportScene } from './scenes/ExportScene';
import { ClosingScene } from './scenes/ClosingScene';

// 30 FPS, 5分钟 = 9000 帧
export const ArtisticVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {/* 开场：宇宙诞生般的品牌揭示 (0-15秒, 450帧) */}
      <Sequence from={0} durationInFrames={450}>
        <OpeningScene />
      </Sequence>

      {/* 痛点：求职者的困境 (15-35秒, 600帧) */}
      <Sequence from={450} durationInFrames={600}>
        <ProblemScene />
      </Sequence>

      {/* 转变：AI的魔法降临 (35-55秒, 600帧) */}
      <Sequence from={1050} durationInFrames={600}>
        <TransformationScene />
      </Sequence>

      {/* AI生成：粒子重组的视觉奇观 (55-95秒, 1200帧) */}
      <Sequence from={1650} durationInFrames={1200}>
        <AIGenerationScene />
      </Sequence>

      {/* 编辑流程：优雅的交互展示 (95-125秒, 900帧) */}
      <Sequence from={2850} durationInFrames={900}>
        <EditingFlowScene />
      </Sequence>

      {/* 模板展示：12种风格的艺术画廊 (125-170秒, 1350帧) */}
      <Sequence from={3750} durationInFrames={1350}>
        <TemplateShowcaseScene />
      </Sequence>

      {/* 导出：成果的升华 (170-200秒, 900帧) */}
      <Sequence from={5100} durationInFrames={900}>
        <ExportScene />
      </Sequence>

      {/* 结尾：品牌与愿景 (200-240秒, 1200帧) */}
      <Sequence from={6000} durationInFrames={3000}>
        <ClosingScene />
      </Sequence>
    </AbsoluteFill>
  );
};

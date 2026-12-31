import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { Scene1 } from './Scene1';
import { Scene2 } from './Scene2';
import { Scene3 } from './Scene3';
import { Scene4 } from './Scene4';
import { Scene5 } from './Scene5';
import { Scene6 } from './Scene6';

export const MainVideo: React.FC = () => {
  return (
    <AbsoluteFill>
      {/* 第一幕：困境 (0-15秒) */}
      <Sequence from={0} durationInFrames={450}>
        <Scene1 />
      </Sequence>

      {/* 第二幕：转折 (15-25秒) */}
      <Sequence from={450} durationInFrames={300}>
        <Scene2 />
      </Sequence>

      {/* 第三幕：魔法时刻 (25-40秒) */}
      <Sequence from={750} durationInFrames={450}>
        <Scene3 />
      </Sequence>

      {/* 第四幕：实时编辑 (40-48秒) */}
      <Sequence from={1200} durationInFrames={240}>
        <Scene4 />
      </Sequence>

      {/* 第五幕：导出升华 (48-55秒) */}
      <Sequence from={1440} durationInFrames={210}>
        <Scene5 />
      </Sequence>

      {/* 第六幕：品牌落版 (55-60秒) */}
      <Sequence from={1650} durationInFrames={150}>
        <Scene6 />
      </Sequence>
    </AbsoluteFill>
  );
};

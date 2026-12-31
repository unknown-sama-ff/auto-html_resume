import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion';
import { AlignmentScene, ClosingScene, OpeningScene, WorkflowScene } from './promo/Scenes';

export const ResumePromo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#f3efe6' }}>
    <Audio src={staticFile('audio/easy-resume-mix.wav')} />
    <Sequence from={0} durationInFrames={360}>
      <OpeningScene />
    </Sequence>
    <Sequence from={330} durationInFrames={500}>
      <AlignmentScene />
    </Sequence>
    <Sequence from={800} durationInFrames={850}>
      <WorkflowScene />
    </Sequence>
    <Sequence from={1620} durationInFrames={630}>
      <ClosingScene />
    </Sequence>
  </AbsoluteFill>
);

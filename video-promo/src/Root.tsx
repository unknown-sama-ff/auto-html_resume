import React from 'react';
import { Composition } from 'remotion';
import { ArtisticVideo } from './ArtisticVideo';
import { ResumePromo } from './ResumePromo';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ArtisticPromo"
        component={ArtisticVideo}
        durationInFrames={9000} // 5分钟 @ 30fps
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{}}
      />
      <Composition
        id="EasyResumePromo"
        component={ResumePromo}
        durationInFrames={2250}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{}}
      />
    </>
  );
};

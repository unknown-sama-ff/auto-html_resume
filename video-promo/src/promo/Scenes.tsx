import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

const ink = '#202a28';
const mint = '#9bcbbb';
const paper = '#f3efe6';
const serif = 'Georgia, "Times New Roman", serif';
const sans = 'Arial, "Microsoft YaHei", sans-serif';

const clamp = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };

function Rule({ style = {} }: { style?: React.CSSProperties }) {
  return <div style={{ height: 1, backgroundColor: 'rgba(32,42,40,.26)', ...style }} />;
}

function Index({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return <div style={{ font: `700 15px/1 ${sans}`, color: light ? mint : '#61716a', letterSpacing: 1 }}>{children}</div>;
}

function FadeUp({ children, at = 0, duration = 24, style = {} }: {
  children: React.ReactNode;
  at?: number;
  duration?: number;
  style?: React.CSSProperties;
}) {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [at, at + duration], [0, 1], clamp);
  const y = interpolate(frame, [at, at + duration], [24, 0], clamp);
  return <div style={{ opacity, transform: `translateY(${y}px)`, ...style }}>{children}</div>;
}

function CornerMarks({ color = 'rgba(32,42,40,.32)' }: { color?: string }) {
  const mark: React.CSSProperties = { position: 'absolute', width: 24, height: 24 };
  return <>
    <div style={{ ...mark, left: 64, top: 54, borderLeft: `1px solid ${color}`, borderTop: `1px solid ${color}` }} />
    <div style={{ ...mark, right: 64, top: 54, borderRight: `1px solid ${color}`, borderTop: `1px solid ${color}` }} />
    <div style={{ ...mark, left: 64, bottom: 54, borderLeft: `1px solid ${color}`, borderBottom: `1px solid ${color}` }} />
    <div style={{ ...mark, right: 64, bottom: 54, borderRight: `1px solid ${color}`, borderBottom: `1px solid ${color}` }} />
  </>;
}

export const OpeningScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const papers = [
    { x: 1170, y: 170, r: 7, w: 320, h: 410, delay: 12, title: '项目复盘' },
    { x: 1320, y: 380, r: -5, w: 285, h: 360, delay: 32, title: '课程与研究' },
    { x: 1020, y: 510, r: 3, w: 300, h: 340, delay: 52, title: '实习经历' },
  ];
  const fade = interpolate(frame, [0, 20, 335, 360], [0, 1, 1, 0], clamp);
  const typeIn = spring({ frame: frame - 48, fps, config: { damping: 22, stiffness: 70 } });

  return <AbsoluteFill style={{ backgroundColor: paper, color: ink, opacity: fade, overflow: 'hidden' }}>
    <CornerMarks />
    <div style={{ position: 'absolute', inset: 0, opacity: 0.16, backgroundImage: 'linear-gradient(rgba(32,42,40,.16) 1px, transparent 1px)', backgroundSize: '100% 144px' }} />
    <div style={{ position: 'absolute', left: 150, top: 132, width: 1, height: 815, backgroundColor: 'rgba(32,42,40,.18)' }} />
    <div style={{ position: 'absolute', left: 188, top: 140 }}><Index>FIELD NOTES / 01</Index></div>
    <div style={{ position: 'absolute', left: 190, top: 300, width: 830, transform: `translateY(${(1 - typeIn) * 18}px)` }}>
      <FadeUp at={32} duration={38}>
        <div style={{ font: `400 82px/1.22 ${serif}`, letterSpacing: 0, maxWidth: 790 }}>你做过很多事。</div>
      </FadeUp>
      <FadeUp at={104} duration={36} style={{ marginTop: 36 }}>
        <div style={{ font: `400 37px/1.6 ${sans}`, color: '#51605b', maxWidth: 650 }}>项目、课程、实习、那些认真完成的事。</div>
      </FadeUp>
      <FadeUp at={194} duration={36} style={{ marginTop: 48 }}>
        <div style={{ width: 56, height: 3, background: mint, marginBottom: 20 }} />
        <div style={{ font: `400 26px/1.5 ${sans}`, color: '#69746f' }}>只是，还没被看见。</div>
      </FadeUp>
    </div>
    {papers.map((item, i) => {
      const progress = spring({ frame: frame - item.delay, fps, config: { damping: 24, stiffness: 56 } });
      const drift = interpolate(frame, [item.delay, item.delay + 110], [34, 0], clamp);
      return <div key={item.title} style={{ position: 'absolute', left: item.x, top: item.y + drift, width: item.w, height: item.h, backgroundColor: '#fffdf8', padding: 28, boxSizing: 'border-box', transform: `rotate(${item.r}deg) scale(${0.92 + progress * 0.08})`, opacity: progress * 0.9, boxShadow: '0 24px 52px rgba(32,42,40,.14)' }}>
        <Index>NOTE 0{i + 1} / 03</Index>
        <div style={{ marginTop: 28, font: `400 25px/1.2 ${serif}` }}>{item.title}</div>
        <Rule style={{ marginTop: 24 }} />
        {[0, 1, 2, 3, 4].map((line) => <div key={line} style={{ height: 7, width: `${76 + ((line * 13 + i * 9) % 22)}%`, marginTop: 23, backgroundColor: line === 2 && i === 0 ? 'rgba(155,203,187,.76)' : 'rgba(32,42,40,.12)' }} />)}
        <div style={{ position: 'absolute', right: 28, bottom: 27, font: `italic 17px/1.3 ${serif}`, color: '#818c85' }}>draft / revised</div>
      </div>;
    })}
    <div style={{ position: 'absolute', left: 190, bottom: 98, display: 'flex', alignItems: 'center', gap: 18 }}>
      <div style={{ width: 38, height: 1, backgroundColor: '#61716a' }} /><Index>YOUR WORK, IN PIECES</Index>
    </div>
  </AbsoluteFill>;
};

export const AlignmentScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const line = interpolate(frame, [18, 190], [-200, 2090], clamp);
  const settle = spring({ frame: frame - 244, fps, config: { damping: 23, stiffness: 52 } });
  const words = [
    { text: '项目研究', x: 260, y: 320, r: -8, at: 8 },
    { text: '协作推进', x: 560, y: 580, r: 5, at: 34 },
    { text: '数据复盘', x: 950, y: 370, r: -4, at: 59 },
    { text: '用户洞察', x: 1240, y: 640, r: 7, at: 82 },
    { text: '目标岗位', x: 1480, y: 340, r: -5, at: 112 },
  ];
  const fade = interpolate(frame, [0, 18, 472, 500], [0, 1, 1, 0], clamp);

  return <AbsoluteFill style={{ backgroundColor: '#202a28', color: '#f3efe6', overflow: 'hidden', opacity: fade }}>
    <CornerMarks color="rgba(243,239,230,.26)" />
    <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(243,239,230,.055) 1px, transparent 1px), linear-gradient(90deg, rgba(243,239,230,.055) 1px, transparent 1px)', backgroundSize: '120px 120px', opacity: 0.44 }} />
    <div style={{ position: 'absolute', left: 156, top: 122 }}><Index light>ALIGNMENT / 02</Index></div>
    <div style={{ position: 'absolute', left: 156, top: 190, font: `400 54px/1.2 ${serif}` }}>让经历，找到它的位置。</div>
    <div style={{ position: 'absolute', left: 156, top: 278, font: `400 22px/1.5 ${sans}`, color: 'rgba(243,239,230,.64)' }}>当关键词对上了方向，故事就开始清晰。</div>
    <div style={{ position: 'absolute', top: line, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent, ${mint}, transparent)`, boxShadow: `0 0 22px ${mint}`, opacity: interpolate(frame, [20, 70, 205, 235], [0, 0.92, 0.92, 0], clamp) }} />
    {words.map((word, i) => {
      const progress = spring({ frame: frame - word.at, fps, config: { damping: 24, stiffness: 68 } });
      const alignedX = 240 + i * 310;
      const alignedY = 500 + (i % 2) * 124;
      const x = interpolate(progress, [0, 1], [word.x, alignedX]);
      const y = interpolate(progress, [0, 1], [word.y, alignedY]);
      const rotate = interpolate(progress, [0, 1], [word.r, 0]);
      return <div key={word.text} style={{ position: 'absolute', left: x, top: y, minWidth: 214, padding: '18px 22px', color: i > 2 ? ink : '#f3efe6', backgroundColor: i > 2 ? mint : 'rgba(243,239,230,.07)', border: `1px solid ${i > 2 ? mint : 'rgba(243,239,230,.34)'}`, transform: `rotate(${rotate}deg)`, opacity: interpolate(progress, [0, 0.25, 1], [0, 1, 1], clamp), font: `500 24px/1 ${sans}`, textAlign: 'center' }}>{word.text}</div>;
    })}
    <div style={{ position: 'absolute', left: 156, bottom: 106, width: 440, opacity: settle }}>
      <Rule style={{ backgroundColor: 'rgba(243,239,230,.27)' }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 18, font: `500 14px/1 ${sans}`, color: 'rgba(243,239,230,.62)' }}><span>EXPERIENCE</span><span>RELEVANCE</span><span>CLARITY</span></div>
    </div>
    <div style={{ position: 'absolute', right: 160, bottom: 110, font: `italic 30px/1.2 ${serif}`, color: mint, opacity: interpolate(frame, [248, 286], [0, 1], clamp) }}>from noise to signal</div>
  </AbsoluteFill>;
};

function BrowserFrame({ frame }: { frame: number }) {
  const steps = [
    { title: '提供真实材料', detail: '个人资料 + 目标岗位', color: '#d8e9e0' },
    { title: 'AI 分析与改写', detail: '围绕岗位，整理相关经历', color: '#b7d9cb' },
    { title: '核对依据并编辑', detail: '内容由你确认与调整', color: '#9bcbbb' },
  ];
  const active = Math.min(2, Math.floor(frame / 178));
  const templateAt = interpolate(frame, [520, 560], [0, 1], clamp);
  const versionAt = interpolate(frame, [642, 680], [0, 1], clamp);
  const exportAt = interpolate(frame, [730, 775], [0, 1], clamp);
  return <div style={{ position: 'absolute', left: 338, top: 276, width: 1244, height: 570, background: '#fffdf8', boxShadow: '0 34px 90px rgba(18,28,25,.2)', border: '1px solid rgba(32,42,40,.15)', transform: `translateY(${interpolate(frame, [0, 46], [44, 0], clamp)}px) scale(${interpolate(frame, [0, 70], [0.96, 1], clamp)})` }}>
    <div style={{ height: 45, borderBottom: '1px solid #e5e2d9', display: 'flex', alignItems: 'center', padding: '0 18px', gap: 7, color: '#7a847e', font: `14px/1 ${sans}` }}>
      {['#d78f7a', '#d8bf82', '#a8c7ad'].map((c) => <span key={c} style={{ width: 8, height: 8, borderRadius: 8, background: c }} />)}
      <div style={{ marginLeft: 14, padding: '7px 18px', background: '#f3f1eb', minWidth: 260 }}>easy 简历 · AI resume studio</div>
      <div style={{ marginLeft: 'auto', color: '#5e6d66' }}>本地保存</div>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 410px', height: 525 }}>
      <div style={{ padding: '32px 38px', borderRight: '1px solid #e9e6de', position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ font: `700 22px/1 ${sans}`, color: ink }}>岗位简历工作台</div>
          <Index>EDIT / REVIEW</Index>
        </div>
        <div style={{ display: 'flex', gap: 12, marginTop: 26 }}>
          {[['01', '个人资料'], ['02', '目标岗位']].map(([n, label], i) => <div key={n} style={{ flex: 1, padding: '15px 18px', border: '1px solid #dedbd3', background: i === 0 && frame < 188 ? '#f2f6f1' : '#fffdf8' }}><Index>{n}</Index><div style={{ marginTop: 11, font: `600 18px/1.3 ${sans}`, color: ink }}>{label}</div><div style={{ marginTop: 8, font: `14px/1.4 ${sans}`, color: '#7b857f' }}>{i === 0 ? '项目、实习、技能…' : '岗位职责与任职要求'}</div></div>)}
        </div>
        <div style={{ marginTop: 22, padding: 20, border: '1px solid #e2dfd8', background: '#faf9f5' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 34, height: 34, display: 'grid', placeItems: 'center', color: ink, background: mint, font: `700 12px/1 ${sans}` }}>AI</div>
            <div><div style={{ font: `600 16px/1.2 ${sans}`, color: ink }}>岗位匹配依据</div><div style={{ marginTop: 5, font: `13px/1.2 ${sans}`, color: '#738079' }}>从已有经历中提取相关信息</div></div>
            <div style={{ marginLeft: 'auto', font: `13px/1 ${sans}`, color: '#718177' }}>{active === 0 ? '分析中' : active === 1 ? '已整理' : '待你确认'}</div>
          </div>
          <Rule style={{ marginTop: 17, backgroundColor: '#e4e2da' }} />
          {['产品研究与需求分析', '跨团队协作推进项目', '根据数据复盘设计成效'].map((row, i) => <div key={row} style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 15, opacity: active === 0 && i > 0 ? 0.38 : 1 }}><div style={{ width: 6, height: 6, background: i === active ? '#679986' : '#b4c5bc' }} /><span style={{ font: `15px/1.4 ${sans}`, color: '#44514b' }}>{row}</span><span style={{ marginLeft: 'auto', font: `12px/1 ${sans}`, color: '#839088' }}>资料依据</span></div>)}
        </div>
        <div style={{ position: 'absolute', left: 38, bottom: 19, display: 'flex', gap: 20, font: `13px/1 ${sans}`, color: '#77837c' }}><span>每个岗位单独保存</span><span>·</span><span>内容可编辑</span></div>
      </div>
      <div style={{ padding: '30px 28px', background: '#f8f7f2', position: 'relative' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><div style={{ font: `600 16px/1 ${sans}`, color: ink }}>实时预览</div><Index>PREVIEW</Index></div>
        <div style={{ margin: '22px auto 0', width: 286, height: 360, padding: 24, boxSizing: 'border-box', background: '#fff', boxShadow: '0 4px 14px rgba(32,42,40,.1)', transform: `translateY(${interpolate(frame, [0, 400], [10, 0], clamp)}px)` }}>
          <div style={{ font: `600 23px/1.2 ${serif}`, color: ink }}>你的名字</div>
          <div style={{ marginTop: 8, font: `14px/1.4 ${sans}`, color: '#708078' }}>目标岗位 · 个人简历</div>
          <Rule style={{ marginTop: 16, background: '#9bcbbb' }} />
          {['个人简介', '相关项目', '工作与实践', '教育与技能'].map((heading, i) => <div key={heading} style={{ marginTop: i === 0 ? 17 : 21 }}><div style={{ font: `600 12px/1 ${sans}`, color: '#3e5148' }}>{heading}</div><div style={{ height: 4, width: '90%', marginTop: 8, background: '#e6e7e2' }} /><div style={{ height: 4, width: '76%', marginTop: 6, background: '#ecece8' }} /></div>)}
        </div>
        <div style={{ position: 'absolute', left: 28, right: 28, bottom: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: templateAt }}>
          <span style={{ font: `14px/1 ${sans}`, color: '#647169' }}>模板 · 版本 · 导出</span>
          <span style={{ padding: '9px 13px', color: '#fff', background: ink, font: `600 13px/1 ${sans}` }}>HTML / PDF</span>
        </div>
        <div style={{ position: 'absolute', top: 72, right: 22, display: 'flex', gap: 6, opacity: versionAt }}><span style={{ width: 8, height: 8, borderRadius: 8, background: '#78aa92' }} /><span style={{ font: `12px/1 ${sans}`, color: '#53645b' }}>岗位版本已保存</span></div>
        <div style={{ position: 'absolute', right: 26, top: 119, width: 8, height: 8, borderRadius: 8, background: mint, opacity: exportAt }} />
      </div>
    </div>
  </div>;
}

export const WorkflowScene: React.FC = () => {
  const frame = useCurrentFrame();
  const fade = interpolate(frame, [0, 26, 820, 850], [0, 1, 1, 0], clamp);
  const scan = interpolate(frame, [118, 230], [0, 1], clamp);
  const labels = [
    { x: 256, text: '真实资料', at: 16 },
    { x: 684, text: '岗位理解', at: 178 },
    { x: 1108, text: '你的判断', at: 390 },
    { x: 1490, text: '清晰表达', at: 585 },
  ];
  return <AbsoluteFill style={{ backgroundColor: '#eeece5', color: ink, opacity: fade, overflow: 'hidden' }}>
    <CornerMarks />
    <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(32,42,40,.10) 0.7px, transparent .7px)', backgroundSize: '12px 12px', opacity: 0.22 }} />
    <div style={{ position: 'absolute', left: 156, top: 108 }}><Index>THE WORKFLOW / 03</Index></div>
    <div style={{ position: 'absolute', left: 156, top: 156, font: `400 46px/1.2 ${serif}` }}>易简历，把整理过程变成自己的工作流。</div>
    <div style={{ position: 'absolute', left: 156, top: 218, font: `400 19px/1.4 ${sans}`, color: '#67736c' }}>先理解岗位，再从真实经历里找到相关答案。</div>
    <BrowserFrame frame={frame} />
    {labels.map((item, i) => {
      const alpha = interpolate(frame, [item.at, item.at + 26, item.at + 116], [0, 0.9, 0.3], clamp);
      const x = interpolate(frame, [item.at, item.at + 120], [item.x - 30, item.x], clamp);
      return <div key={item.text} style={{ position: 'absolute', left: x, bottom: 128, display: 'flex', alignItems: 'center', gap: 12, opacity: alpha }}><span style={{ width: 7, height: 7, background: i === 2 ? mint : '#7d9788' }} /><span style={{ font: `500 16px/1 ${sans}`, color: '#506158' }}>{item.text}</span></div>;
    })}
    <div style={{ position: 'absolute', left: 0, top: 0, height: 3, width: `${scan * 100}%`, background: mint, opacity: 0.76 }} />
  </AbsoluteFill>;
};

export const ClosingScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rise = spring({ frame: frame - 36, fps, config: { damping: 24, stiffness: 48 } });
  const mark = interpolate(frame, [80, 145], [0, 1], clamp);
  const fade = interpolate(frame, [0, 30, 584, 630], [0, 1, 1, 0], clamp);
  return <AbsoluteFill style={{ backgroundColor: '#202a28', color: paper, opacity: fade, overflow: 'hidden' }}>
    <CornerMarks color="rgba(243,239,230,.25)" />
    <div style={{ position: 'absolute', right: -210, top: -250, width: 960, height: 960, border: '1px solid rgba(155,203,187,.17)', borderRadius: '50%', transform: `scale(${0.82 + rise * 0.18})` }} />
    <div style={{ position: 'absolute', right: -100, top: -140, width: 740, height: 740, border: '1px solid rgba(155,203,187,.13)', borderRadius: '50%' }} />
    <div style={{ position: 'absolute', left: 160, top: 156 }}><Index light>YOUR NEXT / 04</Index></div>
    <div style={{ position: 'absolute', left: 160, top: 300, width: 900, transform: `translateY(${(1 - rise) * 26}px)` }}>
      <div style={{ font: `400 94px/1.12 ${serif}` }}>一份经历，</div>
      <div style={{ marginTop: 12, font: `400 94px/1.12 ${serif}`, color: mint }}>不同岗位的答案。</div>
      <div style={{ width: 90 * mark, height: 2, marginTop: 44, background: mint }} />
      <div style={{ marginTop: 23, font: `400 24px/1.5 ${sans}`, color: 'rgba(243,239,230,.69)' }}>经历属于你。如何呈现，也由你决定。</div>
    </div>
    <div style={{ position: 'absolute', right: 204, top: 290, width: 265, height: 350, padding: 28, boxSizing: 'border-box', background: '#fffdf8', color: ink, transform: `rotate(4deg) translateY(${(1 - rise) * 48}px)`, boxShadow: '0 26px 70px rgba(0,0,0,.25)' }}>
      <Index>RESUME / FINAL</Index>
      <div style={{ marginTop: 27, font: `400 26px/1.2 ${serif}` }}>你的经历，</div>
      <div style={{ marginTop: 4, font: `400 26px/1.2 ${serif}` }}>清楚地被看见。</div>
      <Rule style={{ marginTop: 20, backgroundColor: mint }} />
      {['PROFILE', 'PROJECTS', 'EXPERIENCE', 'SKILLS'].map((label, i) => <div key={label} style={{ marginTop: i ? 29 : 22 }}><div style={{ font: `700 10px/1 ${sans}`, color: '#62736b' }}>{label}</div><div style={{ width: `${74 + i * 5}%`, height: 5, marginTop: 8, background: '#dfe5df' }} /><div style={{ width: `${61 + (i % 3) * 8}%`, height: 4, marginTop: 5, background: '#eceee9' }} /></div>)}
    </div>
    <div style={{ position: 'absolute', left: 160, bottom: 152, display: 'flex', alignItems: 'center', gap: 22 }}>
      <div style={{ width: 54, height: 54, display: 'grid', placeItems: 'center', color: ink, background: mint, font: `700 30px/1 ${serif}` }}>e</div>
      <div><div style={{ font: `700 22px/1 ${sans}` }}>easy 简历</div><div style={{ marginTop: 7, font: `500 11px/1 ${sans}`, color: 'rgba(243,239,230,.55)', letterSpacing: 1 }}>AI RESUME STUDIO</div></div>
      <div style={{ marginLeft: 26, padding: '17px 23px', border: `1px solid ${mint}`, color: paper, font: `600 18px/1 ${sans}`, opacity: interpolate(frame, [145, 190], [0, 1], clamp) }}>打开易简历，开始创建 <span style={{ color: mint }}>→</span></div>
    </div>
    <div style={{ position: 'absolute', right: 164, bottom: 105, font: `14px/1 ${sans}`, color: 'rgba(243,239,230,.44)' }}>个人资料保存在本地浏览器</div>
  </AbsoluteFill>;
};

import { useEffect, useRef } from 'react';
import { storyType } from './story-type';
import { startFilm } from './motion';
import { GateArt } from './gate-art';
import { LiquidIntro } from './liquid-intro';
import { Horizon } from './horizon';

const institutions = {
  capital: '国科长三角资本管理有限公司',
  lab: '浙江大学启真交叉学科创新创业实验室',
  dx: 'Delta X 迭代未来',
};
export function Institution({ kind }: { kind: keyof typeof institutions }) {
  return <span role="img" aria-label={institutions[kind]} className={'org-logo org-' + kind} />;
}

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
export const simulatorUrl = basePath + '/simulator/index.html';
export const tourUrl = basePath + '/tour/index.html';
export function Titles({ id }: { id: keyof typeof storyType }) {
  const center = id === 'founders' || id === 'unfinished';
  return (
    <div className="film-plate">
      <svg viewBox="0 0 1672 941" className="film-lettering">
        {storyType[id].map(([x, y, size, color, text], i) =>
          text.includes('↗') ? null : (
            <text
              key={i}
              x={x}
              y={y}
              fontSize={size}
              fill={color}
              textAnchor={center ? 'middle' : 'start'}
              letterSpacing={text === 'DELTA SPACE' ? 9 : 0}
            >
              {text}
            </text>
          ),
        )}
      </svg>
      {id === 'space' && (
        <a className="film-tour" href={tourUrl}>
          <span>空间导览　↗</span>
        </a>
      )}
      {id === 'space' && (
        <a className="film-simulator" href={simulatorUrl} target="_blank" rel="noopener noreferrer">
          DELTA SPACE 模拟器　↗
        </a>
      )}
      {id === 'potential' && (
        <a className="film-more" href="#series">
          参与活动　↗
        </a>
      )}
      {id === 'founders' && (
        <>
          <Institution kind="capital" />
          <Institution kind="lab" />
          <Institution kind="dx" />
        </>
      )}
      {id === 'unfinished' && (
        <div className="film-last">
          <a href="#series">参与活动　↗</a>
          <a href="#contact">联系我们　↗</a>
        </div>
      )}
    </div>
  );
}

export function StoryMotion({ onChapter }: { onChapter: (chapter: string) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    return startFilm(canvas.closest<HTMLElement>('.ds')!, canvas, onChapter);
  }, [onChapter]);
  return (
    <div className="ds-backdrop" aria-hidden="true">
      <div className="sky-light" />
      <div data-sky="home" />
      <Horizon />
      <div data-sky="gate">
        <GateArt />
      </div>
      <div data-sky="delta" />
      <div data-sky="potential" />
      <div data-sky="founders" />
      <div data-sky="unfinished">
        <Horizon sunset />
      </div>
      <div data-sky="contact" />
      <LiquidIntro />
      <div className="particle-sheet">
        <canvas className="film-canvas" ref={ref} width={1672} height={941} />
      </div>
    </div>
  );
}

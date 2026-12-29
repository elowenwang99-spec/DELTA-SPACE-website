// Both original backgrounds use a 16:9 cover crop. Follow the ridge of each
// light with two fine reflections, leaving the image itself still.
export function Horizon({ sunset = false }: { sunset?: boolean }) {
  const id = sunset ? 'dusk' : 'arc';
  const ridge = sunset
    ? 'M-30 730 C306 869 593 884 898 765 S1314 508 1640 650'
    : 'M-30 654 C245 866 1000 875 1370 661 Q1510 581 1630 469';
  const edge = sunset
    ? 'M-30 746 C330 850 627 892 904 763 S1342 526 1640 631'
    : 'M-30 670 C316 857 951 888 1366 656 Q1495 586 1630 451';

  return (
    <svg className="sky-shimmer" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={id + '-edge'}>
          <stop stopColor="#ff9658" stopOpacity="0" />
          <stop offset=".29" stopColor="#ffa675" />
          <stop offset=".47" stopColor="#ffe5bf" stopOpacity=".35" />
          <stop offset=".69" stopColor="#a8d5ff" />
          <stop offset="1" stopColor="#508ffb" stopOpacity="0" />
        </linearGradient>
        {['#ff985b', '#478eff'].map((color, i) => (
          <radialGradient id={id + i} key={color}>
            <stop stopColor={color} stopOpacity=".35" />
            <stop offset=".43" stopColor={color} stopOpacity=".16" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>
      <ellipse
        className="sky-glow"
        cx={sunset ? 690 : 476}
        cy={sunset ? 688 : 793}
        rx="520"
        ry="166"
        fill={'url(#' + id + '0)'}
      />
      <ellipse
        className="sky-glow sky-cool"
        cx={sunset ? 1340 : 1144}
        cy={sunset ? 653 : 713}
        rx="512"
        ry="203"
        fill={'url(#' + id + '1)'}
      />
      <g fill="none" stroke={'url(#' + id + '-edge)'}>
        <path className="sky-thread" d={ridge} strokeWidth="1.25" />
        <path className="sky-thread sky-echo" d={edge} strokeWidth=".85" />
      </g>
    </svg>
  );
}

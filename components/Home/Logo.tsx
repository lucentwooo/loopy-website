import styles from './Home.module.css';

/** The two o's of the wordmark are eyes. Both take the ink from `color` and the
 *  pupil from `--pupil`, which is the colour of whatever the logo sits on. */
function Eye({ cx, cy }: { cx: number; cy: number }) {
  return (
    <>
      <circle cx={cx} cy={cy} r="139" fill="currentColor" />
      <g className={styles.pupil}>
        <circle cx={cx} cy={cy} r="52" />
      </g>
    </>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="360 190 1282 549" role="img" aria-label="loopy" className={className} fill="currentColor">
      <path d="M374 191h71a14 14 0 0 1 14 14v327a13 13 0 0 1-13 13h-22a64 64 0 0 1-64-64V205a14 14 0 0 1 14-14z" />
      <Eye cx={621} cy={411} />
      <Eye cx={916} cy={411} />
      <path
        fillRule="evenodd"
        d="M1072 411a139 139 0 1 1 139 139a139 139 0 0 1-46-8v98a14 14 0 0 1-14 14h-65a14 14 0 0 1-14-14zM1163 411a48 48 0 1 0 96 0a48 48 0 1 0-96 0z"
      />
      <path d="M1369 288a14 14 0 0 1 14-14h66a14 14 0 0 1 14 14V416C1463 442 1480 457 1505 457C1530 457 1547 442 1547 416V288a14 14 0 0 1 14-14h66a14 14 0 0 1 14 14V400C1641 470 1620 530 1585 588L1520 541H1495C1425 541 1369 490 1369 420Z" />
      <path
        d="M1602 400C1592 520 1530 700 1390 700C1290 700 1295 580 1390 580C1460 580 1510 625 1580 656"
        fill="none"
        stroke="currentColor"
        strokeWidth="74"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Eyes({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 573 278" aria-hidden="true" className={className}>
      <Eye cx={139} cy={139} />
      <Eye cx={434} cy={139} />
    </svg>
  );
}

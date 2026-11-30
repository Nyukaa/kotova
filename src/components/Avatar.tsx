const COLORS = ['peach', 'lavender', 'sage', 'sky', 'sand'] as const;

interface Props {
  name: string;
  /** Position in the worker list; picks a stable colour. */
  index: number;
  small?: boolean;
  muted?: boolean;
}

export default function Avatar({ name, index, small = false, muted = false }: Props) {
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const classes = [
    'avatar',
    `avatar-${COLORS[Math.max(index, 0) % COLORS.length]}`,
    small ? 'avatar-small' : '',
    muted ? 'avatar-muted' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span aria-hidden="true" className={classes}>
      {initials}
    </span>
  );
}

// Motion settings for the whole site. Calm and quick: a lender's site should feel
// steady, so nothing bounces, spins or moves far. Animations only use opacity and
// transform, which never change the layout, so they cannot cause layout shift.
export const ease = [0.2, 0, 0, 1] as const; // gentle ease-out
export const duration = { page: 0.22, reveal: 0.4 } as const;
export const distance = { page: 6, reveal: 12 } as const; // pixels

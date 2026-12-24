import { animate, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

export function CountUp({ value }) {
  const reduceMotion = useReducedMotion();
  const [shown, setShown] = useState(0);
  const previous = useRef(0); // so a live update counts on from the last number

  useEffect(() => {
    const from = previous.current;
    previous.current = value;
    if (reduceMotion) {
      setShown(value);
      return undefined;
    }
    const controls = animate(from, value, {
      duration: 0.9,
      ease: 'easeOut',
      onUpdate: (latest) => setShown(Math.round(latest)),
    });
    return () => controls.stop();
  }, [value, reduceMotion]);

  return shown;
}

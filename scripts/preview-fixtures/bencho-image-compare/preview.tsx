import { useEffect, useRef, useState } from 'react';
import { Compare } from './image-compare/Compare';
import './preview.css';

export default function Preview() {
  const stage = useRef<HTMLElement>(null);
  const [width, setWidth] = useState(270);

  useEffect(() => {
    const element = stage.current!;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <main className="compare-stage" ref={stage}>
      <Compare
        w={width}
        h={Math.round(width * 4 / 3)}
        before={<div className="compare-scene compare-scene-before" aria-hidden="true" />}
        after={<div className="compare-scene" aria-hidden="true" />}
      />
    </main>
  );
}

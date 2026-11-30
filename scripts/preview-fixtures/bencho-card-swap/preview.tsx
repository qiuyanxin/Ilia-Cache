import { useEffect, useRef, useState } from 'react';
import { CardSwap } from './card-swap/CardSwap';
import './preview.css';

const upstreamWidth = 360;

export default function Preview() {
  const stage = useRef<HTMLElement>(null);
  const [width, setWidth] = useState(upstreamWidth);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(stage.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <main className="card-swap-stage" ref={stage}>
      <div style={{ zoom: width / upstreamWidth }}>
        <CardSwap />
      </div>
    </main>
  );
}

import React from "react";
import { ScrollProgress } from "./scroll-progress.tsx";

export default function Index() {
  const ref = React.useRef(null);
  return (
    <section className="relative w-[min(86vw,420px)] overflow-hidden rounded-2xl bg-white shadow-sm">
      <ScrollProgress containerRef={ref} className="absolute z-10 bg-orange-500" />
      <article ref={ref} tabIndex={0} className="relative h-[min(76vh,350px)] overflow-y-auto p-7 font-serif text-lg leading-relaxed">
        <h1 className="mb-5 text-3xl">湖边手记</h1>
        {['清晨五点，湖上还没有船。岸边的木屋亮着一盏灯，倒影一直伸到芦苇丛里。','沿着北岸走，石子路在松林里拐了一个弯。刚下过雨，每走一步都能闻见松针的气味。','第一班渡船从对岸出发。船尾拖出两道白线，好一会儿才拍到脚下的石头。','我把本子摊在膝盖上，画下远山的轮廓。云从山腰散开，露出一道细细的雪线。','回到木屋时，灯已经熄了。门前的长凳上放着一篮苹果，旁边是一只睡着的猫。'].map(line => <p key={line} className="mb-5">{line}</p>)}
      </article>
    </section>
  );
}

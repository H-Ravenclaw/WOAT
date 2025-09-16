import { useRef, useEffect } from "react";
import gsap from "gsap";
import "./style.scss";

export default function SingleLight() {
  const screenSingleRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!screenSingleRef.current) return;

    gsap.timeline().to("#screen_single circle", {
      y: -10,
      duration: 2,
      ease: "elastic",
      stagger: 0.2,
      yoyo: true,
      repeat: -1,
      repeatDelay: 1,
    });
  }, []);

  return (
    <>
      <svg
        ref={screenSingleRef}
        id="screen_single"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 107 6"
      >
        <circle cx="3" cy="2.8" r="2.8"></circle>
        <circle cx="23" cy="2.8" r="2.8"></circle>
        <circle cx="43" cy="2.8" r="2.8"></circle>
        <circle cx="63" cy="2.8" r="2.8"></circle>
        <circle cx="83" cy="2.8" r="2.8"></circle>
        <circle cx="103" cy="2.8" r="2.8"></circle>
      </svg>
    </>
  );
}

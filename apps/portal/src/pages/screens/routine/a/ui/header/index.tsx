import SVGTitle from "./svg/title";
import SVGSingleLight from "./svg/singleLight";
import SVGLeftUnderline from "./svg/leftUnderline";
import SVGRightHead from "./svg/rightHead";
import "./style.scss";

export default function Header() {
  return (
    <>
      <div className="header">
        <SVGTitle />
        <SVGSingleLight />
        <SVGLeftUnderline />
        <SVGRightHead />
      </div>
    </>
  );
}

/*
    const tl = gsap.timeline()
      .set(chars, { transformOrigin: "0% 100%" })
      .to
      (
        chars,
        {
          keyframes:
          {
            "20%": { scaleY: 0.2, y: 0 },
            "50%": { scaleY: 1.3, y: -30, easy: "sine.out" },
            "80%": { scaleY: 1, y: 0, easy: "sine.in" },
            "82%": { scaleY: 0.5, y: 0, easy: "sine.out" },
            "100%": { scaleY: 1, y: 0, easy: "back(2)" },
          },
          duration: 1,
          stagger: 0.02,
        }
      )

      .to
      (
        chars,
        {
          skewX: 30, x: -20, duration: 0.3, ease: "power1.inOut"
        }
      )
      .to
      (
        chars,
        {
          transformOrigin: "50% 50%",
          skewX: -30,
          scale: 1.5,
          x: "900",
          ease: "power1.in",
          duration: 0.25,
          stagger:
          {
            each: 0.02,
            from: "end",
          }
        }
      )
    GSDevTools.create({ animation: tl })
*/

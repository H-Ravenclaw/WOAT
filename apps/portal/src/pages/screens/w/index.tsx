import { Suspense } from "react";
import Placeholder from "@/components/placeholder/Placeholder";
import Experience from "./experience/index";
import UI from "./ui/index";
import "./style.scss";

export default function W() {
  return (
    <>
      <UI />
      <Suspense fallback={<Placeholder position-y={1} />}>
        <Experience />
      </Suspense>
    </>
  );
}

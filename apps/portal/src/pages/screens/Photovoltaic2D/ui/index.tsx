import CanvasRoot from '@r3f/core/CanvasRoot'
import Experience from '@scenes/photovoltaic/Experience'
import Header from "./header"
import Chart from "./charts"
import styles from './style.module.scss';

export default function ()
{
  return (
    <div className={ styles.ui }>
      <Header />
      <div className={ styles.sectionMiddle }>
        <div className={ styles.sectionMiddleLeft }>
          <div className={ styles.sectionBlock }>
            <Chart />
          </div>
        </div>
        {/* <div className={ styles.sectionMiddleCenter }>
          <div style={{ width: "100%", height: "100%" }}>
            <CanvasRoot
              orthographic={false}
              camera={{ fov: 76, near: 0.1, far: 100, position: [0, 0, 4] }}
              // orthographic
              // camera={{ left: -5, right: 5, top: 5, bottom: -5, near: 0.1, far: 10, position: [0, 0, 1] }}
            >
              <Experience />
            </CanvasRoot>
          </div>
        </div> */}
        <div className={ styles.sectionMiddleRight }></div>
      </div>
    </div>
  )
}
// 18306061651
import Styles from "./style.module.scss"
import { ReactNode } from "react"

interface DeviceAttr {
  field: string
  name?: string
  value?: string
  unit?: string
  [key: string]: any
}

interface SurroundFrameProps {
  data: Record<string, DeviceAttr>
  title?: string
  theme: "blue" | "cyan" | "yellow" | "orange" | "green" | "purple"
  children?: ReactNode
}

export default function SurroundFrame({ data, title, theme, children }: SurroundFrameProps) {
  const dataEntries = Object.entries(data)

  return (
    <div className={Styles.surroundFrame} data-theme={theme}>
      <div className={Styles.container}>
        <div className={ Styles.content }>
          <div className={Styles.dataList}>
            {dataEntries.map(([fieldName, attr]) => (
              <div key={fieldName} className={Styles.dataItem}>
                <span className={Styles.fieldName}>
                  {attr.name || fieldName}
                </span>
                <span className={Styles.value}>
                  {attr.value ?? '--'}
                  {attr.unit && <span className={Styles.unit}>{attr.unit}</span>}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className={ Styles.extra }>
        {children || <div>设备状态</div>}
      </div>
    </div>
  )
}
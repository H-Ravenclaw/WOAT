import Styles from './style.module.scss'
import type { SurroundFrameProps } from './types'

/**
 * 大屏数据框架组件
 * 用于展示实时数据，支持主题色切换和自定义内容
 */
export function SurroundFrame({ data, title, theme, children }: SurroundFrameProps) {
  const dataEntries = Object.entries(data)

  return (
    <div className={Styles.surroundFrame} data-theme={theme}>
      <div className={Styles.container}>
        <div className={Styles.content}>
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
      <div className={Styles.extra}>
        {children || <div>设备状态</div>}
      </div>
    </div>
  )
}

export default SurroundFrame

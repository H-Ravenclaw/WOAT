import type { ReactNode } from 'react'
import styles from './style.module.scss'

interface Photovoltaic2DLayoutProps {
  header?: ReactNode
  leftSection?: ReactNode
  centerSection?: ReactNode
  rightSection?: ReactNode
  bottomSection?: ReactNode
}

export default function Photovoltaic2DLayout({ header, leftSection, centerSection, rightSection, bottomSection }: Photovoltaic2DLayoutProps) {
  return (
    <div className={ styles.layout }>
      <div className={ styles.header }>{ header }</div>
      <div className={ styles.content }>
        <div className={ styles.leftSection }>
          <div className={ styles.leftSectionContent }>
            { leftSection }
          </div>
        </div>
        <div className={ styles.centerSection }>
          { centerSection }
        </div>
        <div className={ styles.rightSection }>
          <div className={ styles.rightSectionContent }>
            { rightSection }
          </div>
        </div>
      </div>

      <div className={ styles.bottomSection }>
        { bottomSection }
      </div>
    </div>
  )
}
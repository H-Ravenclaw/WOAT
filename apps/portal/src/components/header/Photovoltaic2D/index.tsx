import styles from './style.module.scss'

export default function Photovoltaic2DHeader({ title }: { title: string }) {
  return (
    <div className={styles.header}>
      <h1 className={styles.headerTitle}>{title}</h1>
    </div>
  )
}
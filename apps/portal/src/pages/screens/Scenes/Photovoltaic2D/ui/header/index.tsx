import styles from './style.module.scss';

export default function Header ()
{
  return (
    <div className={ styles.header }><span className={ styles.headerTitle }>光伏智慧气象可视化大屏</span></div>
  )
}
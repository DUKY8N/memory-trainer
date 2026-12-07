import { srcOf, titleOf } from './photos'
import styles from './PhotoView.module.css'

export function PhotoView({ id }: { id: string }) {
  return <img className={styles.root} src={srcOf(id)} alt={titleOf(id)} draggable={false} />
}

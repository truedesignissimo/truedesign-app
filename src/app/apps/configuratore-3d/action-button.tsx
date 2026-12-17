import type {ButtonHTMLAttributes} from 'react';
import styles from './action-button.module.css';

const icons = {
  example: <><rect width="12" height="12" x="2" y="10" rx="2" ry="2"/><path d="m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6"/><path d="M6 18h.01M10 14h.01M15 6h.01M18 9h.01"/></>,
  new: <><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5M9 15h6M12 18v-6"/></>,
  frame: <><path d="M2 12h3m14 0h3M12 2v3m0 14v3"/><circle cx="12" cy="12" r="7"/></>,
  undo: <><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"/></>,
};
const labels = {
  example: 'Genera casuale',
  new: 'Nuova composizione',
  frame: 'Inquadra composizione',
  undo: 'Annulla',
};

// SVGs from Lucide, see LUCIDE-LICENSE.txt.
export default function ActionButton({action,label,...props}:Pick<ButtonHTMLAttributes<HTMLButtonElement>,'onClick'|'disabled'> & {
  action:keyof typeof icons;
  label?:string;
}){
  const name=label??labels[action];
  return <button type="button" className={styles.button} data-action={action} aria-label={name} title={name} {...props}>
    <svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor"
      strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">{icons[action]}</svg>{action!=='frame'&&<span>{name}</span>}
  </button>;
}

import { createPortal } from 'react-dom';
import { useToasts } from '../context/ToastContext';
import { Toast } from './Toast';

export function ToastDrawer() {
	const { toasts, dismissToast } = useToasts();

	return createPortal(
		<div
			style={{
				position: 'fixed',
				top: 0,
				left: '50%',
				transform: 'translateX(-50%)',
				zIndex: 2147483000,
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				pointerEvents: 'none',
			}}
		>
			{toasts.map((toast) => (
				<Toast key={toast.id} toast={toast} onDismiss={dismissToast} />
			))}
		</div>,
		document.body,
	);
}

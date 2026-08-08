import { useEffect, useState } from 'react';
import { Toast as ToastData } from '../context/ToastContext';

export function Toast({
	toast,
	onDismiss,
}: {
	toast: ToastData;
	onDismiss: (id: string) => void;
}) {
	const [expired, setExpired] = useState(false);

	useEffect(() => {
		// Flip on the next tick so the width transition actually animates
		// from 100% rather than starting there.
		const start = setTimeout(() => setExpired(true), 10);
		const dismiss = setTimeout(() => onDismiss(toast.id), toast.duration);

		return () => {
			clearTimeout(start);
			clearTimeout(dismiss);
		};
	}, [toast.id, toast.duration, onDismiss]);

	return (
		<div
			onClick={() => onDismiss(toast.id)}
			style={{
				position: 'relative',
				pointerEvents: 'auto',
				cursor: 'pointer',
				minWidth: '250px',
				maxWidth: '340px',
				background: 'black',
				border: '1px solid var(--color-text)',
				borderRadius: '0.5rem',
				boxShadow: '0 0 1rem black',
				padding: '0.75rem',
				paddingBottom: 'calc(0.75rem + 1px)',
				overflow: 'hidden',
			}}
		>
			<span>{toast.message}</span>
			<div
				style={{
					position: 'absolute',
					left: 0,
					bottom: 0,
					height: '1px',
					background: 'var(--color-text)',
					width: expired ? '0%' : '100%',
					transition: `width ${toast.duration - 10}ms linear`,
				}}
			/>
		</div>
	);
}

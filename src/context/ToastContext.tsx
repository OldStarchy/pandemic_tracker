import { createContext, useCallback, useContext, useState } from 'react';

export interface Toast {
	id: string;
	message: string;
	duration: number;
}

const MAX_TOASTS = 5;
const DEFAULT_DURATION = 4000;

interface ToastContextValue {
	toasts: Toast[];
	pushToast: (message: string, duration?: number) => void;
	dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
	const [toasts, setToasts] = useState<Toast[]>([]);

	const pushToast = useCallback(
		(message: string, duration: number = DEFAULT_DURATION) => {
			const toast: Toast = {
				id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
				message,
				duration,
			};

			setToasts((toasts) => {
				const next = [...toasts, toast];
				return next.length > MAX_TOASTS
					? next.slice(next.length - MAX_TOASTS)
					: next;
			});
		},
		[],
	);

	const dismissToast = useCallback((id: string) => {
		setToasts((toasts) => toasts.filter((toast) => toast.id !== id));
	}, []);

	return (
		<ToastContext.Provider value={{ toasts, pushToast, dismissToast }}>
			{children}
		</ToastContext.Provider>
	);
}

function useToastContext() {
	const ctx = useContext(ToastContext);

	if (!ctx) {
		throw new Error('useToastContext must be used within ToastProvider');
	}

	return ctx;
}

export function usePushToast() {
	return useToastContext().pushToast;
}

export function useToasts() {
	const { toasts, dismissToast } = useToastContext();

	return { toasts, dismissToast };
}

import {
	createContext,
	Dispatch,
	ReducerAction,
	ReducerState,
	useCallback,
	useContext,
	useEffect,
	useReducer,
	useRef,
} from 'react';
import { usePushToast } from '../ToastContext';
import {
	ACTION_PUSH_TO_HISTORY,
	ACTION_REDO,
	ACTION_UNDO,
	createUseCanUndo,
	emptyUndoState,
	withUndoReducer,
} from '../withUndoReducer';
import { Universe } from './Universe';
import UniverseActions, { universeReducer } from './actions/UniverseActions';

const appReducer = withUndoReducer(universeReducer);

export type UniverseState = ReducerState<typeof appReducer>;
export type UniverseDispatch = Dispatch<ReducerAction<typeof appReducer>>;

const UniverseContext = createContext<[UniverseState, UniverseDispatch]>([
	emptyUndoState(Universe.empty()),
	() => {
		throw new Error('UniverseContext not initialized');
	},
]);

export function UniverseProvider({ children }: { children: React.ReactNode }) {
	const [universe, rawDispatch] = useReducer(appReducer, undefined, () =>
		emptyUndoState<Universe, UniverseActions>(Universe.empty()),
	);
	const pushToast = usePushToast();

	// `universe` above only reflects state as of the last render, so it goes
	// stale across multiple dispatches within the same event handler (e.g.
	// moveCard -> revealCard -> setKeyframe, all fired before React
	// re-renders). This ref mirrors what useReducer's internal state will be
	// by replaying the same pure `appReducer`, so the toast guards below
	// always see the up-to-date state of the action they're reacting to.
	const latestRef = useRef(universe);
	useEffect(() => {
		latestRef.current = universe;
	}, [universe]);

	const dispatch = useCallback<UniverseDispatch>(
		(action) => {
			const prev = latestRef.current;

			switch (action.type) {
				case ACTION_PUSH_TO_HISTORY:
					if (!(prev.keyframe || prev.past.length === 0)) {
						pushToast(action.description);
					}
					break;
				case ACTION_UNDO: {
					const last = prev.past[prev.past.length - 1];
					if (last) {
						pushToast(
							`Undid "${last.description ?? 'previous action'}"`,
						);
					}
					break;
				}
				case ACTION_REDO: {
					const next = prev.future[0];
					if (next) {
						pushToast(
							`Redid "${next.description ?? 'previous action'}"`,
						);
					}
					break;
				}
			}

			latestRef.current = appReducer(prev, action);
			rawDispatch(action);
		},
		[pushToast],
	);

	return (
		<UniverseContext.Provider value={[universe, dispatch]}>
			{children}
		</UniverseContext.Provider>
	);
}

export function useUniverse() {
	const [stateWithUndo, dispatch] = useContext(UniverseContext);

	return [stateWithUndo.current, dispatch] as const;
}

export const useCanUndo = createUseCanUndo(UniverseContext);

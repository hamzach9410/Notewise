import { useAIStore } from '../src/store/aiStore';

describe('useAIStore', () => {
  beforeEach(() => {
    useAIStore.setState({
      results: {},
      processing: new Set(),
      errors: {},
      isModelLoaded: false,
      isModelLoading: false,
      modelLoadProgress: 0,
    });
  });

  test('should initially be not loaded', () => {
    const state = useAIStore.getState();
    expect(state.isModelLoaded).toBe(false);
  });

  test('should set model loaded', () => {
    const { setModelLoaded } = useAIStore.getState();
    setModelLoaded(true);
    expect(useAIStore.getState().isModelLoaded).toBe(true);
  });

  test('should track processing note ID', () => {
    const { setProcessing } = useAIStore.getState();
    setProcessing('note_1', true);
    expect(useAIStore.getState().processing.has('note_1')).toBe(true);
    
    setProcessing('note_1', false);
    expect(useAIStore.getState().processing.has('note_1')).toBe(false);
  });

  test('should store result', () => {
    const { setResult } = useAIStore.getState();
    const result = {
      title: 'test reminder',
      date: new Date(),
      category: 'work',
      processedAt: Date.now(),
      modelVersion: 'v1'
    };
    
    setResult('note_2', result);
    expect(useAIStore.getState().results['note_2']).toEqual(result);
  });
});

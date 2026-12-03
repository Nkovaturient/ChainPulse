'use client';

import { useEffect, useState } from 'react';
import { AUTO_MODEL_ID, isModelMenuId, type ModelSurface } from '@/lib/chat-models';

const STORAGE_PREFIX = 'cp-model:';

export function useChatModel(surface: ModelSurface) {
  const [modelId, setModelId] = useState(AUTO_MODEL_ID);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_PREFIX + surface);
    if (saved && isModelMenuId(saved)) setModelId(saved);
  }, [surface]);

  const selectModel = (id: string) => {
    const next = isModelMenuId(id) ? id : AUTO_MODEL_ID;
    setModelId(next);
    localStorage.setItem(STORAGE_PREFIX + surface, next);
  };

  return { modelId, selectModel };
}

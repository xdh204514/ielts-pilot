import React from 'react';
import type { ImmersionArticle } from '../../types/v8';
import { ByocWorkbenchView } from './ByocWorkbenchView';
import {
  ImmersionArticleReader,
  matchSentenceToCueIndex,
} from './ImmersionArticleReader';

export { matchSentenceToCueIndex };

export interface ByocStudioViewProps {
  initialArticle?: ImmersionArticle | null;
  onBackToLibrary?: () => void;
  onNotify: (msg: string) => void;
}

/**
 * V9 Compatibility Wrapper after splitting the 1,668-line `ByocStudioView` monolith into
 * `ImmersionArticleReader.tsx` and `ByocWorkbenchView.tsx`.
 */
export const ByocStudioView: React.FC<ByocStudioViewProps> = ({
  initialArticle = null,
  onBackToLibrary,
  onNotify,
}) => {
  if (initialArticle) {
    return (
      <ImmersionArticleReader
        article={initialArticle}
        onBackToLibrary={onBackToLibrary}
        onNotify={onNotify}
      />
    );
  }
  return <ByocWorkbenchView onNotify={onNotify} />;
};

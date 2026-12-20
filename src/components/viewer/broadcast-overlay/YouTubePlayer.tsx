import React, { memo, useCallback, useMemo } from 'react';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import type { ShouldStartLoadRequest } from 'react-native-webview/lib/WebViewTypes';
import styles from './styles';
import type { YouTubePlayerProps } from './interfaces';

const ALLOWED_ORIGINS = [
  'https://www.youtube-nocookie.com',
  'https://www.youtube.com',
  'about:blank',
];

const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

function buildEmbedHtml(videoId: string): string {
  const safeId = YOUTUBE_ID_PATTERN.test(videoId) ? videoId : '';
  return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no" />
  <style>
    html,body{margin:0;padding:0;width:100%;height:100%;background:#120A2F;overflow:hidden;}
    iframe{position:absolute;top:0;left:0;width:100%;height:100%;border:0;}
  </style>
</head>
<body>
  <iframe
    id="yt"
    src="https://www.youtube-nocookie.com/embed/${safeId}?playsinline=1&amp;rel=0&amp;modestbranding=1&amp;fs=1&amp;enablejsapi=1&amp;autoplay=1&amp;mute=1"
    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
    allowfullscreen
    referrerpolicy="strict-origin-when-cross-origin"
  ></iframe>
  <script>
    (function () {
      var frame = document.getElementById('yt');
      function postErr(code) {
        if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
          window.ReactNativeWebView.postMessage(JSON.stringify({type: 'YT_ERROR', code: code}));
        }
      }
      window.addEventListener('message', function (e) {
        if (typeof e.origin !== 'string' || !/^https:\\/\\/(www\\.)?youtube(-nocookie)?\\.com$/.test(e.origin)) return;
        try {
          var data = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
          if (data && data.event === 'onError') {
            postErr(data.info);
          }
        } catch (_err) {}
      });
      frame.addEventListener('error', function () { postErr(-1); });
      frame.addEventListener('load', function () {
        try {
          frame.contentWindow.postMessage(JSON.stringify({event: 'listening', id: 1}), '*');
        } catch (_err) {}
      });
    })();
  </script>
</body>
</html>`;
}

const ALLOWED_SUBFRAME_HOSTS =
  /^https:\/\/([a-z0-9-]+\.)?(youtube-nocookie\.com|youtube\.com|ytimg\.com|googlevideo\.com|gstatic\.com)(\/|$)/i;

function isAllowedNavigation(req: ShouldStartLoadRequest): boolean {
  const url = req.url ?? '';
  if (url === 'about:blank') return true;
  if (/^https:\/\/(www\.)?youtube-nocookie\.com(\/|$)/i.test(url)) return true;
  if (/^https:\/\/(www\.)?youtube\.com\/embed(\/|$)/i.test(url)) return true;
  // Restrict subframe loads to known YouTube/Google static & media hosts only.
  if (req.isTopFrame === false && ALLOWED_SUBFRAME_HOSTS.test(url)) {
    return true;
  }
  return false;
}

/**
 * Isolated memoized WebView: live ball-by-ball score updates NEVER re-render or reload the stream.
 */
export const YouTubePlayer = memo(
  ({ videoId, onEmbedError }: YouTubePlayerProps) => {
    const source = useMemo(
      () => ({
        html: buildEmbedHtml(videoId),
        baseUrl: 'https://www.youtube-nocookie.com',
      }),
      [videoId],
    );

    const handleMessage = useCallback(
      (event: WebViewMessageEvent) => {
        try {
          const msg = JSON.parse(event.nativeEvent.data);
          if (msg?.type === 'YT_ERROR') {
            onEmbedError();
          }
        } catch {
          // Ignore non-JSON messages from embedded frame.
        }
      },
      [onEmbedError],
    );

    return (
      <WebView
        source={source}
        style={styles.webView}
        originWhitelist={ALLOWED_ORIGINS}
        onShouldStartLoadWithRequest={isAllowedNavigation}
        onMessage={handleMessage}
        onError={onEmbedError}
        onHttpError={onEmbedError}
        javaScriptEnabled
        domStorageEnabled
        allowsInlineMediaPlayback
        allowsFullscreenVideo
        mediaPlaybackRequiresUserAction={false}
        scrollEnabled={false}
        bounces={false}
        androidLayerType="hardware"
        setSupportMultipleWindows={false}
        mixedContentMode="never"
        startInLoadingState={false}
      />
    );
  },
);

export default YouTubePlayer;

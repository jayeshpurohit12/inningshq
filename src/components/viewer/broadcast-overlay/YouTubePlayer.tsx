import React, { memo, useCallback, useMemo } from 'react';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import type { ShouldStartLoadRequest } from 'react-native-webview/lib/WebViewTypes';
import Config from '../../../constants/Config';
import Colors from '../../../constants/Colors';
import styles from './styles';
import type { YouTubePlayerProps } from './interfaces';

const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;
const DEFAULT_EMBED_ORIGIN = 'https://www.inningshq.app';

function resolveEmbedOrigin(): string {
  const configured = Config.overlayBaseUrl?.trim() ?? '';
  if (/^https:\/\/[^/]+$/i.test(configured)) return configured;
  if (/^https:\/\/[^/]+/i.test(configured)) {
    const match = /^(https:\/\/[^/]+)/i.exec(configured);
    if (match?.[1]) return match[1];
  }
  return DEFAULT_EMBED_ORIGIN;
}

function buildEmbedHtml(videoId: string, embedOrigin: string): string {
  const safeId = YOUTUBE_ID_PATTERN.test(videoId) ? videoId : '';
  const encodedOrigin = encodeURIComponent(embedOrigin);
  return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no" />
  <style>
    html,body{margin:0;padding:0;width:100%;height:100%;background:${Colors.black};overflow:hidden;}
    iframe{position:absolute;top:0;left:0;width:100%;height:100%;border:0;}
  </style>
</head>
<body>
  <iframe
    id="yt"
    src="https://www.youtube.com/embed/${safeId}?playsinline=1&amp;rel=0&amp;modestbranding=1&amp;fs=0&amp;enablejsapi=1&amp;autoplay=1&amp;mute=1&amp;origin=${encodedOrigin}"
    allow="autoplay; encrypted-media; picture-in-picture"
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
            postErr(typeof data.info === 'number' ? data.info : -1);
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
  /^https:\/\/([a-z0-9-]+\.)?(youtube\.com|youtube-nocookie\.com|ytimg\.com|googlevideo\.com|gstatic\.com|google\.com|doubleclick\.net)(\/|$)/i;

/**
 * Isolated memoized WebView: live ball-by-ball score updates NEVER re-render or reload the stream.
 * Uses a valid third-party HTTPS baseUrl + matching origin query param to prevent YouTube Error 153.
 */
export const YouTubePlayer = memo(
  ({ videoId, onEmbedError }: YouTubePlayerProps) => {
    const embedOrigin = useMemo(() => resolveEmbedOrigin(), []);
    const originWhitelist = useMemo(
      () => [
        embedOrigin,
        'https://www.youtube.com',
        'https://m.youtube.com',
        'https://www.youtube-nocookie.com',
        'about:blank',
      ],
      [embedOrigin],
    );

    const isAllowedNavigation = useCallback(
      (req: ShouldStartLoadRequest): boolean => {
        const url = req.url ?? '';
        if (url === 'about:blank') return true;
        if (
          url === embedOrigin ||
          url.startsWith(`${embedOrigin}/`) ||
          url.startsWith(`${embedOrigin}?`)
        ) {
          return true;
        }
        if (
          /^https:\/\/(www\.)?youtube(-nocookie)?\.com\/embed(\/|$)/i.test(url)
        ) {
          return true;
        }
        // Keep YouTube media/player subframes working while blocking external redirects.
        // Note: on some Android WebView builds req.isTopFrame is undefined for subframes.
        if (req.isTopFrame !== true && ALLOWED_SUBFRAME_HOSTS.test(url)) {
          return true;
        }
        return false;
      },
      [embedOrigin],
    );

    const source = useMemo(
      () => ({
        html: buildEmbedHtml(videoId, embedOrigin),
        baseUrl: `${embedOrigin}/`,
      }),
      [videoId, embedOrigin],
    );

    const handleMessage = useCallback(
      (event: WebViewMessageEvent) => {
        try {
          const msg = JSON.parse(event.nativeEvent.data);
          if (msg?.type === 'YT_ERROR') {
            onEmbedError(typeof msg.code === 'number' ? msg.code : undefined);
          }
        } catch {
          // Ignore non-JSON messages from embedded frame.
        }
      },
      [onEmbedError],
    );

    const handleLoadError = useCallback(() => {
      onEmbedError();
    }, [onEmbedError]);

    return (
      <WebView
        testID="youtube-webview"
        source={source}
        style={styles.webView}
        originWhitelist={originWhitelist}
        onShouldStartLoadWithRequest={isAllowedNavigation}
        onMessage={handleMessage}
        onError={handleLoadError}
        javaScriptEnabled
        domStorageEnabled
        thirdPartyCookiesEnabled
        allowsInlineMediaPlayback
        allowsFullscreenVideo={false}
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

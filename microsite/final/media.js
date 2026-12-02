document.addEventListener('DOMContentLoaded', function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('video').forEach(function (video) {
      video.removeAttribute('autoplay');
      video.pause();
    });
  }
  var yt = document.querySelector('.stage-yt');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (yt && !reduceMotion) {
    var stage = yt.closest('.stage');
    var start = parseFloat(yt.dataset.start) || 0;
    var end = parseFloat(yt.dataset.end) || 0;

    window.onYouTubeIframeAPIReady = function () {
      var settings = {
        autoplay: 1, mute: 1, controls: 0, playsinline: 1, rel: 0,
        disablekb: 1, fs: 0, iv_load_policy: 3, start: start
      };
      if (end) settings.end = end;
      new YT.Player('stage-yt-player', {
        videoId: yt.dataset.youtube,
        host: 'https://www.youtube-nocookie.com',
        playerVars: settings,
        events: {
          onReady: function (event) {
            event.target.mute();
            event.target.playVideo();
          },
          onStateChange: function (event) {
            if (event.data === YT.PlayerState.PLAYING) {
              stage.classList.add('yt-on');
            }
            if (event.data === YT.PlayerState.ENDED) {
              event.target.seekTo(start);
              event.target.playVideo();
            }
          }
        }
      });
    };

    var api = document.createElement('script');
    api.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(api);
  }
  var button = document.querySelector('.music');
  if (!button) return;

  var link = button.dataset.spotify || '';
  var match = link.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist|artist)\/([A-Za-z0-9]+)/);
  if (!match) {
    button.hidden = true;
    return;
  }
  var type = match[1];
  var id = match[2];
  var label = button.querySelector('.music-label');

  var panel = document.createElement('div');
  panel.className = 'spotify-panel';
  panel.hidden = true;
  document.body.appendChild(panel);

  function openPanel() {
    if (!panel.firstChild) {
      var frame = document.createElement('iframe');
      frame.src = 'https://open.spotify.com/embed/' + type + '/' + id + '?theme=0';
      frame.title = 'Spotify player';
      frame.height = type === 'track' ? '152' : '352';
      frame.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
      frame.loading = 'lazy';
      panel.appendChild(frame);
    }
    panel.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    label.textContent = 'Hide player';
  }

  function closePanel() {
    panel.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    label.textContent = 'Listen';
  }

  button.addEventListener('click', function () {
    if (panel.hidden) {
      openPanel();
    } else {
      closePanel();
    }
  });
  document.addEventListener('click', function (event) {
    if (!panel.hidden && !panel.contains(event.target) && !button.contains(event.target)) {
      closePanel();
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !panel.hidden) {
      closePanel();
      button.focus();
    }
  });
});

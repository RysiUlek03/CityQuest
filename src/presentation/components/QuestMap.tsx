import { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import WebView, { WebViewMessageEvent } from 'react-native-webview';
import { Coordinates, Quest } from '../../domain/entities/Quest';
import { colors } from '../theme';

interface QuestMapProps {
  quests: Quest[];
  position: Coordinates | null;
  onSelectQuest: (questId: string) => void;
}

const mapHtml = `<!doctype html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
  <style>
    html, body, #offline-map, #leaflet-map { height: 100%; width: 100%; margin: 0; background: #e6eee8; }
    #leaflet-map { display: none; }
    #offline-map { position: relative; overflow: hidden; background-color: #e5eee7; background-image: linear-gradient(#ffffff70 1px, transparent 1px), linear-gradient(90deg, #ffffff70 1px, transparent 1px); background-size: 32px 32px; }
    #offline-map::before, #offline-map::after { content: ''; position: absolute; width: 130%; height: 11px; left: -15%; top: 48%; border-radius: 20px; background: #cddbd1; transform: rotate(-24deg); }
    #offline-map::after { top: 67%; transform: rotate(28deg); background: #d3e0d6; }
    #offline-label { position: absolute; z-index: 3; left: 12px; top: 12px; border-radius: 12px; padding: 8px 10px; background: #ffffffed; color: #355747; font: 600 11px system-ui, sans-serif; box-shadow: 0 2px 8px #18352b22; }
    #offline-markers { position: absolute; inset: 0; z-index: 2; }
    .offline-marker { position: absolute; min-width: 32px; height: 32px; padding: 0 7px; transform: translate(-50%, -50%); border: 3px solid white; border-radius: 18px; background: #1c6b50; color: white; font: 800 11px system-ui, sans-serif; box-shadow: 0 2px 8px #18352b55; }
    .offline-marker.found { background: #bd8c21; }
    .offline-me { position: absolute; z-index: 2; width: 18px; height: 18px; transform: translate(-50%, -50%); border: 4px solid white; border-radius: 50%; background: #3279c7; box-shadow: 0 2px 8px #18352b66; }
    .quest-marker { background: #1c6b50; border: 3px solid white; border-radius: 50%; width: 18px; height: 18px; box-shadow: 0 2px 8px #18352b66; }
    .quest-marker.found { background: #e9b84c; }
    .me-marker { background: #3279c7; border: 4px solid white; border-radius: 50%; width: 18px; height: 18px; box-shadow: 0 2px 8px #18352b66; }
    .leaflet-popup-content-wrapper { border-radius: 14px; }
  </style>
</head>
<body>
  <div id="offline-map">
    <div id="offline-label">Mapa offline · punkty orientacyjne</div>
    <div id="offline-markers"></div>
  </div>
  <div id="leaflet-map"></div>
  <script>
    let map = null;
    let markerLayer = null;
    let latestData = { quests: [], position: null };
    const offlineMap = document.getElementById('offline-map');
    const leafletMap = document.getElementById('leaflet-map');

    function sendQuest(id) {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'quest', id: id }));
    }

    function renderOfflineMarkers(data) {
      const points = data.quests.slice();
      if (data.position) points.push(data.position);
      if (points.length === 0) {
        document.getElementById('offline-markers').innerHTML = '';
        return;
      }

      const latitudes = points.map(point => point.latitude);
      const longitudes = points.map(point => point.longitude);
      const latRange = Math.max(0.002, Math.max.apply(null, latitudes) - Math.min.apply(null, latitudes));
      const lonRange = Math.max(0.002, Math.max.apply(null, longitudes) - Math.min.apply(null, longitudes));
      const minLat = (Math.min.apply(null, latitudes) + Math.max.apply(null, latitudes) - latRange) / 2;
      const minLon = (Math.min.apply(null, longitudes) + Math.max.apply(null, longitudes) - lonRange) / 2;
      const markers = document.getElementById('offline-markers');
      markers.innerHTML = '';

      data.quests.forEach((quest, index) => {
        const marker = document.createElement('button');
        marker.className = 'offline-marker' + (quest.discovered ? ' found' : '');
        marker.style.left = ((quest.longitude - minLon) / lonRange * 76 + 12) + '%';
        marker.style.top = ((Math.max.apply(null, latitudes) - quest.latitude) / latRange * 70 + 18) + '%';
        marker.textContent = String(index + 1);
        marker.setAttribute('aria-label', 'Quest ' + (index + 1));
        marker.addEventListener('click', () => sendQuest(quest.id));
        markers.appendChild(marker);
      });

      if (data.position) {
        const me = document.createElement('div');
        me.className = 'offline-me';
        me.style.left = ((data.position.longitude - minLon) / lonRange * 76 + 12) + '%';
        me.style.top = ((Math.max.apply(null, latitudes) - data.position.latitude) / latRange * 70 + 18) + '%';
        markers.appendChild(me);
      }
    }

    function renderLeafletMarkers(data) {
      if (!map || !markerLayer) return;
      markerLayer.clearLayers();
      data.quests.forEach(quest => {
        const icon = L.divIcon({
          className: '',
          html: '<div class="quest-marker ' + (quest.discovered ? 'found' : '') + '"></div>',
          iconSize: [24, 24], iconAnchor: [12, 12]
        });
        const marker = L.marker([quest.latitude, quest.longitude], { icon: icon });
        marker.on('click', () => sendQuest(quest.id));
        markerLayer.addLayer(marker);
      });
      if (data.position) {
        const meIcon = L.divIcon({ className: '', html: '<div class="me-marker"></div>', iconSize: [26, 26], iconAnchor: [13, 13] });
        markerLayer.addLayer(L.marker([data.position.latitude, data.position.longitude], { icon: meIcon }));
        map.setView([data.position.latitude, data.position.longitude], 16, { animate: false });
      }
    }

    window.cityQuestSetMarkers = function(payload) {
      latestData = JSON.parse(payload);
      renderOfflineMarkers(latestData);
      renderLeafletMarkers(latestData);
    };

    window.cityQuestInitLeaflet = function() {
      if (!window.L || map) return;
      map = L.map('leaflet-map', { zoomControl: false }).setView([54.352, 18.646], 14);
      markerLayer = L.layerGroup().addTo(map);
      const tiles = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19, attribution: '&copy; OpenStreetMap'
      });
      tiles.once('tileload', function() {
        offlineMap.style.display = 'none';
        leafletMap.style.display = 'block';
        map.invalidateSize();
      });
      tiles.addTo(map);
      renderLeafletMarkers(latestData);
    };
  </script>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" onload="window.cityQuestInitLeaflet()"></script>
</body>
</html>`;

export function QuestMap({
  quests,
  position,
  onSelectQuest,
}: QuestMapProps) {
  const webView = useRef<WebView<object> | null>(null);
  const [loaded, setLoaded] = useState(false);
  const markers = useMemo(
    () =>
      quests.map((quest) => ({
        id: quest.id,
        latitude: quest.coordinates.latitude,
        longitude: quest.coordinates.longitude,
        discovered: quest.discovered,
      })),
    [quests],
  );

  useEffect(() => {
    if (!loaded) return;
    const payload = JSON.stringify({ quests: markers, position });
    webView.current?.injectJavaScript(
      `window.cityQuestSetMarkers(${JSON.stringify(payload)}); true;`,
    );
  }, [loaded, markers, position]);

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const message: unknown = JSON.parse(event.nativeEvent.data);
      if (
        typeof message === 'object' &&
        message !== null &&
        'type' in message &&
        message.type === 'quest' &&
        'id' in message &&
        typeof message.id === 'string'
      ) {
        onSelectQuest(message.id);
      }
    } catch (error) {
      console.warn('Nie udało się odczytać wiadomości z mapy.', error);
    }
  };

  return (
    <View style={styles.mapFrame}>
      <WebView<object>
        ref={webView}
        originWhitelist={['*']}
        source={{ html: mapHtml }}
        javaScriptEnabled
        onLoadEnd={() => setLoaded(true)}
        onMessage={handleMessage}
        style={styles.map}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  mapFrame: {
    flex: 1,
    minHeight: 280,
    overflow: 'hidden',
    borderRadius: 24,
    backgroundColor: colors.mint,
  },
  map: {
    flex: 1,
    backgroundColor: colors.mint,
  },
});

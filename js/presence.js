/* TESSERA — présence réelle, sans backend et sans suivi.
   Chaque onglet ouvert publie un battement anonyme toutes les 5 secondes
   sur un broker MQTT public en WebSocket. L'identifiant est aléatoire,
   propre à cet onglet, et disparaît avec lui : aucune donnée personnelle,
   aucun cookie, aucun historique. Si le broker ne répond pas, la pilule
   se masque plutôt que d'inventer un chiffre. */
(function () {
  'use strict';

  var BROKER_URL = 'wss://broker.emqx.io:8084/mqtt';
  var TOPIC_PREFIX = 'tessera-fyx/presence/v1/';
  var HEARTBEAT_MS = 5000;
  var EXPIRY_MS = 16000;
  var PING_MS = 20000;

  function randomId() {
    var bytes = new Uint8Array(8);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(bytes);
    else for (var i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    return Array.prototype.map.call(bytes, function (b) {
      return ('0' + b.toString(16)).slice(-2);
    }).join('');
  }

  var sessionId = randomId();
  var ownTopic = TOPIC_PREFIX + sessionId;
  var peers = Object.create(null);
  var socket = null;
  var connected = false;
  var connecting = false;
  var stopped = false;
  var retryCount = 0;
  var retryTimer = 0;
  var heartbeatTimer = 0;
  var pruneTimer = 0;
  var lastSentAt = 0;
  var lastCount = -1;
  var receiveBuffer = new Uint8Array(0);

  /* ---------- Mini client MQTT 3.1.1, QoS 0, zéro dépendance ---------- */

  function encodeString(value) {
    var bytes = new TextEncoder().encode(value);
    var out = [bytes.length >> 8, bytes.length & 255];
    for (var i = 0; i < bytes.length; i++) out.push(bytes[i]);
    return out;
  }

  function encodePacket(type, body) {
    var header = [type];
    var length = body.length;
    do {
      var digit = length % 128;
      length = Math.floor(length / 128);
      if (length > 0) digit |= 128;
      header.push(digit);
    } while (length > 0);
    return new Uint8Array(header.concat(body));
  }

  function connectPacket() {
    // Clean session + Last Will QoS 0 : si l'onglet disparaît sans prévenir,
    // le broker publie « 0 » à notre place et le compteur redescend.
    var variableHeader = encodeString('MQTT').concat([4, 0x06, 0, 30]);
    var payload = encodeString('tessera-' + sessionId)
      .concat(encodeString(ownTopic))
      .concat(encodeString('0'));
    return encodePacket(0x10, variableHeader.concat(payload));
  }

  function subscribePacket() {
    return encodePacket(0x82, [0, 1].concat(encodeString(TOPIC_PREFIX + '+'), [0]));
  }

  function publishPacket(topic, payload) {
    var body = encodeString(topic);
    for (var i = 0; i < payload.length; i++) body.push(payload.charCodeAt(i));
    return encodePacket(0x30, body);
  }

  function send(packet) {
    if (!socket || socket.readyState !== WebSocket.OPEN) return false;
    try {
      socket.send(packet);
      lastSentAt = Date.now();
      return true;
    } catch (e) {
      return false;
    }
  }

  function handlePublish(body) {
    if (body.length < 2) return;
    var topicLength = (body[0] << 8) | body[1];
    if (body.length < 2 + topicLength) return;
    var topic = new TextDecoder().decode(body.slice(2, 2 + topicLength));
    if (topic.indexOf(TOPIC_PREFIX) !== 0) return;
    var id = topic.slice(TOPIC_PREFIX.length);
    if (!/^[a-f0-9]{16}$/.test(id)) return;
    var payload = new TextDecoder().decode(body.slice(2 + topicLength));
    if (payload === '1') peers[id] = Date.now();
    else if (payload === '0') delete peers[id];
    else return;
    render();
  }

  function handleBytes(chunk) {
    var merged = new Uint8Array(receiveBuffer.length + chunk.length);
    merged.set(receiveBuffer);
    merged.set(chunk, receiveBuffer.length);
    receiveBuffer = merged;

    while (receiveBuffer.length >= 2) {
      var multiplier = 1;
      var remainingLength = 0;
      var pos = 1;
      var digit;
      do {
        if (pos >= receiveBuffer.length) return;
        digit = receiveBuffer[pos++];
        remainingLength += (digit & 127) * multiplier;
        multiplier *= 128;
        if (multiplier > 128 * 128 * 128) { receiveBuffer = new Uint8Array(0); return; }
      } while (digit & 128);

      if (receiveBuffer.length < pos + remainingLength) return;
      var type = receiveBuffer[0] >> 4;
      var body = receiveBuffer.slice(pos, pos + remainingLength);
      receiveBuffer = receiveBuffer.slice(pos + remainingLength);

      if (type === 2) { // CONNACK
        if (body.length >= 2 && body[1] === 0) {
          connected = true;
          connecting = false;
          retryCount = 0;
          peers[sessionId] = Date.now();
          send(subscribePacket());
          heartbeat();
          render();
        } else {
          closeSocket();
        }
      } else if (type === 3) { // PUBLISH
        handlePublish(body);
      }
      // SUBACK (9) et PINGRESP (13) : rien à faire.
    }
  }

  /* ---------- Cycle de vie ---------- */

  function heartbeat() {
    if (!connected) return;
    peers[sessionId] = Date.now();
    send(publishPacket(ownTopic, '1'));
    render();
  }

  function prune() {
    var now = Date.now();
    var changed = false;
    Object.keys(peers).forEach(function (id) {
      if (id !== sessionId && now - peers[id] > EXPIRY_MS) {
        delete peers[id];
        changed = true;
      }
    });
    if (connected && now - lastSentAt >= PING_MS) send(encodePacket(0xc0, []));
    if (changed) render();
  }

  function scheduleRetry() {
    if (stopped || document.hidden || retryTimer) return;
    var delays = [2000, 5000, 10000, 20000, 30000];
    var delay = delays[Math.min(retryCount, delays.length - 1)] + Math.random() * 1000;
    retryCount++;
    retryTimer = window.setTimeout(function () {
      retryTimer = 0;
      connect();
    }, delay);
  }

  function closeSocket() {
    if (socket) {
      socket.onopen = socket.onmessage = socket.onerror = socket.onclose = null;
      try { socket.close(); } catch (e) { /* déjà fermé */ }
      socket = null;
    }
    connected = false;
    connecting = false;
    receiveBuffer = new Uint8Array(0);
  }

  function disconnect(announce) {
    if (announce && connected) send(publishPacket(ownTopic, '0'));
    if (socket && socket.readyState === WebSocket.OPEN) {
      try { socket.send(encodePacket(0xe0, [])); } catch (e) { /* tant pis, le Will prendra le relais */ }
    }
    closeSocket();
    peers = Object.create(null);
    render();
  }

  function connect() {
    if (stopped || connecting || connected || document.hidden) return;
    if (!('WebSocket' in window)) return;
    connecting = true;
    var ws;
    try {
      ws = new WebSocket(BROKER_URL, 'mqtt');
    } catch (e) {
      connecting = false;
      scheduleRetry();
      return;
    }
    socket = ws;
    ws.binaryType = 'arraybuffer';
    ws.onopen = function () { send(connectPacket()); };
    ws.onmessage = function (event) {
      if (event.data instanceof ArrayBuffer) handleBytes(new Uint8Array(event.data));
    };
    ws.onerror = function () { try { ws.close(); } catch (e) { /* onclose suit */ } };
    ws.onclose = function () {
      if (socket === ws) {
        closeSocket();
        peers = Object.create(null);
        render();
        scheduleRetry();
      }
    };
  }

  /* ---------- Pilule ---------- */

  function currentCount() {
    return connected ? Math.max(1, Object.keys(peers).length) : 0;
  }

  function pillHtml() {
    var count = currentCount();
    var hidden = count === 0 ? ' is-hidden' : '';
    var label = count > 0 ? count + ' en ligne' : 'en ligne';
    return '<span class="ts-presence-pill' + hidden + '" role="status" ' +
      'title="Présence en temps réel, anonyme : aucun suivi, juste un identifiant éphémère par onglet ouvert.">' +
      '<i class="ts-presence-dot" aria-hidden="true"></i>' +
      '<b class="ts-presence-count">' + (count || '') + '</b>' +
      '<span class="ts-presence-label">en ligne</span>' +
      '<span class="ts-presence-sr">' + label + '</span></span>';
  }

  function render() {
    var count = currentCount();
    var changed = count !== lastCount;
    lastCount = count;
    document.querySelectorAll('.ts-presence-pill').forEach(function (pill) {
      pill.classList.toggle('is-hidden', count === 0);
      var countEl = pill.querySelector('.ts-presence-count');
      var srEl = pill.querySelector('.ts-presence-sr');
      if (countEl) countEl.textContent = count ? String(count) : '';
      if (srEl) srEl.textContent = count ? count + ' en ligne' : '';
      if (changed && count > 0) {
        pill.classList.remove('ts-presence-pop');
        void pill.offsetWidth;
        pill.classList.add('ts-presence-pop');
      }
    });
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      // Onglet caché : on s'annonce parti et on coupe, zéro battement fantôme.
      disconnect(true);
    } else {
      connect();
    }
  });
  window.addEventListener('pagehide', function () {
    stopped = true;
    disconnect(true);
  });
  window.addEventListener('online', connect);

  heartbeatTimer = window.setInterval(heartbeat, HEARTBEAT_MS);
  pruneTimer = window.setInterval(prune, 1000);
  // Les minuteurs vivent toute la page ; on les expose pour le nettoyage éventuel.
  window.TesseraPresence = {
    pillHtml: pillHtml,
    count: currentCount,
    _timers: [heartbeatTimer, pruneTimer]
  };
  connect();
})();

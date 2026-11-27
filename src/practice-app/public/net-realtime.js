(() => {
  const $ = (id) => document.getElementById(id);
  const add = (listId, testid, text) => {
    const li = document.createElement('li');
    li.dataset.testid = testid;
    li.textContent = text;
    $(listId).append(li);
  };
  let ws;
  try {
    ws = new WebSocket(`ws://${location.host}/api/lab/net/ws`);
  } catch {
    $('ws-status').textContent = 'Disconnected';
  }
  if (ws) {
    ws.addEventListener('open', () => {
      $('ws-status').textContent = 'Connected';
    });
    ws.addEventListener('message', (e) => add('ws-messages', 'ws-message', String(e.data)));
    ws.addEventListener('close', () => {
      $('ws-status').textContent = 'Disconnected';
    });
    ws.addEventListener('error', () => {
      $('ws-status').textContent = 'Disconnected';
    });
  }
  const send = (text) => {
    if (ws && ws.readyState === WebSocket.OPEN) ws.send(text);
  };
  $('ws-send').addEventListener('click', () => {
    send($('ws-input').value);
    $('ws-input').value = '';
  });
  $('ws-ticker').addEventListener('click', () => send('start'));

  $('sse-start').addEventListener('click', () => {
    $('sse-messages').replaceChildren();
    $('sse-status').textContent = 'Connecting...';
    const es = new EventSource('/api/lab/net/events');
    es.addEventListener('open', () => {
      $('sse-status').textContent = 'Receiving';
    });
    es.addEventListener('message', (e) => add('sse-messages', 'sse-message', e.data));
    es.addEventListener('done', () => {
      es.close();
      $('sse-status').textContent = 'Finished';
    });
    es.addEventListener('error', () => {
      if ($('sse-status').textContent !== 'Finished') {
        es.close();
        $('sse-status').textContent = 'Disconnected';
      }
    });
  });
})();

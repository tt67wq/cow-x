'use strict';

module.exports.generate = async function generate({ post, style, idea }, cfg, fetchImpl) {
  const f = fetchImpl || fetch;
  const url = cfg.baseUrl.replace(/\/+$/, '') + '/v1/chat/completions';
  const headers = { 'Content-Type': 'application/json' };
  if (cfg.apiKey) headers.Authorization = 'Bearer ' + cfg.apiKey;
  const res = await f(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: cfg.model,
      messages: [
        { role: 'system', content: style },
        { role: 'user', content: post + '\n\n' + idea },
      ],
    }),
  });
  if (!res.ok) throw new Error('本地 API ' + res.status);
  const data = await res.json();
  if (!data.choices || !data.choices[0]) throw new Error('响应缺少 choices: ' + JSON.stringify(data).slice(0, 200));
  return data.choices[0].message.content;
};

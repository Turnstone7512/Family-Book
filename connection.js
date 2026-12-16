const baseUrl = 'https://liaojnrsyknvebjbsehn.supabase.co';
const apikey = 'sb_publishable_Pt0XVOHUla5RCc1ZMWO3RA_Nmhz3n2U';
const $ = selector => document.querySelector(selector);
let token = '';
let expiry;

function taipeiToday(now = Date.now()) {
  return new Date(now + 8 * 3600000).toISOString().slice(0, 10);
}

function showPage(balance) {
  if (!token) return;
  $('#reportPanel').hidden = balance;
  $('#balancePanel').hidden = !balance;
  $('#reports').setAttribute('aria-pressed', String(!balance));
  $('#balances').setAttribute('aria-pressed', String(balance));
  document.body.className = balance ? 'theme-score-transactions' : 'theme-dashboard';
  if (balance && !$('#day').value) {
    $('#day').value = taipeiToday();
    loadOwners();
  }
}

function signOut(message = '') {
  const previous = token;
  token = '';
  clearTimeout(expiry);
  for (const el of ['nav','.auth-bar','#reportPanel','#balancePanel']) $(el).hidden = true;
  document.body.className = 'theme-dashboard';
  $('#identity').textContent = $('#hint').textContent = $('#day').value = '';
  $('#owner').replaceChildren();
  $('form').reset();
  $('#login').hidden = false;
  $('#error').textContent = message;
  if (previous) fetch(baseUrl + '/auth/v1/logout?scope=local', {
    method:'POST', headers:{apikey, Authorization:'Bearer ' + previous}
  }).catch(() => {});
}

async function loadOwners() {
  const current = token;
  const select = $('#owner');
  select.disabled = true;
  select.replaceChildren(new Option('載入中…', ''));
  $('#retry').hidden = true;
  $('#hint').textContent = '';
  try {
    const res = await fetch(baseUrl + '/rest/v1/account_owners?select=id,display_name&order=display_name', {
      headers:{apikey, Authorization:'Bearer ' + current},
      cache:'no-store', signal:AbortSignal.timeout(12000)
    });
    if (current !== token) return;
    if (res.status === 401) return signOut('登入已失效，請重新登入。');
    if (!res.ok) throw Error();
    const rows = await res.json();
    if (current !== token) return;
    select.replaceChildren(new Option(rows.length ? '請選擇人員' : '尚未設定帳戶所屬人員', ''));
    for (const row of rows) select.add(new Option(row.display_name, row.id));
    select.disabled = !rows.length;
  } catch {
    if (current !== token) return;
    select.replaceChildren(new Option('無法載入人員', ''));
    $('#hint').textContent = '請確認網路連線後再試。';
    $('#retry').hidden = false;
  }
}

$('form').onsubmit = async event => {
  event.preventDefault();
  const submit = $('form button');
  if (submit.disabled) return;
  submit.disabled = true;
  submit.textContent = '登入中…';
  $('#error').textContent = '';
  try {
    const res = await fetch(baseUrl + '/auth/v1/token?grant_type=password', {
      method:'POST', headers:{apikey,'Content-Type':'application/json'},
      body:JSON.stringify({email:$('#email').value.trim(),password:$('#password').value}),
      signal:AbortSignal.timeout(15000)
    });
    if (!res.ok) {
      $('#error').textContent = res.status === 400 ? '帳號或密碼錯誤，或信箱尚未驗證。' :
        res.status === 429 ? '登入次數過多，請稍後再試。' : '登入服務暫時無法使用。';
      return;
    }
    const data = await res.json();
    if (!data.access_token || !data.user?.email || !data.expires_in) throw Error();
    token = data.access_token;
    expiry = setTimeout(() => signOut('登入已逾時，請重新登入。'), data.expires_in * 1000);
    $('#identity').textContent = '目前帳號：' + (data.user.user_metadata?.display_name || data.user.email);
    $('#login').hidden = true;
    $('nav').hidden = $('.auth-bar').hidden = false;
    showPage(false);
  } catch {
    $('#error').textContent = '連線失敗，請稍後再試。';
  } finally {
    $('#password').value = '';
    submit.disabled = false;
    submit.textContent = '登入';
  }
};

$('#reports').onclick = () => showPage(false);
$('#balances').onclick = () => showPage(true);
$('#logout').onclick = () => signOut();
$('#retry').onclick = loadOwners;
window.addEventListener('pagehide', () => signOut());

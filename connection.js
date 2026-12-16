const baseUrl = 'https://liaojnrsyknvebjbsehn.supabase.co';
const apikey = 'sb_publishable_Pt0XVOHUla5RCc1ZMWO3RA_Nmhz3n2U';

async function checkConnection() {
  const button = document.querySelector('button');
  const status = document.querySelector('[role=status]');
  button.disabled = true;
  status.textContent = '正在檢查 Supabase 連線…';
  try {
    const response = await fetch(baseUrl + '/auth/v1/settings', {
      headers: { apikey },
      cache: 'no-store',
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok || !(await response.json()).external) throw new Error();
    status.textContent = 'Supabase Auth 已連線';
  } catch {
    status.textContent = '無法連線，請檢查網路與 Supabase 設定。';
  } finally {
    button.disabled = false;
  }
}

document.querySelector('button').onclick = checkConnection;
checkConnection();

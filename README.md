# 幸運福帳本 Family-Book

使用瀏覽器開啟 index.html。以 Supabase Auth 已驗證的電子郵件及密碼登入。登入狀態只保留在記憶體，重新整理或憑證到期需再次登入。

管理員在 Supabase Authentication 的 Users 建立使用者，在 public.account_owners 設定 user_id（登入者 UUID）及 display_name（帳戶所屬人員）。每個登入者只能讀取自己對應的人員。前端只使用 publishable key。

目前提供報表入口與日期、人員選擇。尚無金額輸入、儲存或報表計算。
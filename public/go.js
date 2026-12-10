// 古いアドレス（pages.dev）で開いた人を、同じページのまま正式なアドレスへ移す
if (location.hostname.endsWith('.pages.dev')) {
  location.replace('https://sello.rinkufujiwara.com' + location.pathname + location.search + location.hash);
}

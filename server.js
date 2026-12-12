const express = require('express');
const crypto = require('crypto');
const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
const PORT = process.env.PORT || 3000;
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;
const MERCHANT_ID = process.env.ECPAY_MERCHANT_ID || '2000132';
const HASH_KEY = process.env.ECPAY_HASH_KEY || '5294y06JbISpM5x9';
const HASH_IV = process.env.ECPAY_HASH_IV || 'v77hoKGq4kWxNNIS';
const ECPAY_URL = 'https://payment-stage.ecpay.com.tw/Cashier/AioCheckOut/V5';
const PRODUCT = { name: '測試', price: 299 };
function genCheckMacValue(params) {
  const sorted = Object.keys(params).sort();
  let raw = `HashKey=${HASH_KEY}`;
  for (const k of sorted) { raw += `&${k}=${params[k]}`; }
  raw += `&HashIV=${HASH_IV}`;
  const encoded = encodeURIComponent(raw).toLowerCase().replace(/%20/g, '+').replace(/%2d/g, '-').replace(/%5f/g, '_').replace(/%2e/g, '.').replace(/%21/g, '!').replace(/%2a/g, '*').replace(/%28/g, '(').replace(/%29/g, ')');
  return crypto.createHash('sha256').update(encoded).digest('hex').toUpperCase();
}
app.post('/api/create-order', (req, res) => {
  const orderId = `TEST${Date.now()}`;
 function formatTradeDate(d) {
  const pad = (n) => String(n).padStart(2, '0');
  const tw = new Date(d.getTime() + 8 * 60 * 60 * 1000);
  return `${tw.getUTCFullYear()}/${pad(tw.getUTCMonth() + 1)}/${pad(tw.getUTCDate())} ${pad(tw.getUTCHours())}:${pad(tw.getUTCMinutes())}:${pad(tw.getUTCSeconds())}`;
}
const tradeDate = formatTradeDate(new Date());
  const params = {
    MerchantID: MERCHANT_ID,
    MerchantTradeNo: orderId,
    MerchantTradeDate: tradeDate,
    PaymentType: 'aio',
    TotalAmount: PRODUCT.price,
    TradeDesc: '測試商品購買',
    ItemName: PRODUCT.name,
    ReturnURL: `${BASE_URL}/api/ecpay-return`,
    OrderResultURL: `${BASE_URL}/success.html`,
    ChoosePayment: 'ALL',
    EncryptType: 1,
  };
  params.CheckMacValue = genCheckMacValue(params);
  let form = `<form id="f" method="POST" action="${ECPAY_URL}">`;
  for (const k in params) { form += `<input type="hidden" name="${k}" value="${params[k]}" />`; }
  form += `</form><script>document.getElementById('f').submit();</script>`;
  res.send(form);
});
app.post('/api/ecpay-return', (req, res) => {
  console.log('綠界回傳:', req.body);
  res.send('1|OK');
});
app.post('/success.html', (req, res) => {
  res.sendFile(__dirname + '/public/success.html');
});
app.listen(PORT, () => console.log(`跑起來了：http://localhost:${PORT}`));

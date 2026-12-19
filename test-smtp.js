const nodemailer = require('nodemailer');
(async () => {
  const t = nodemailer.createTransport({
    host: 'smtp.163.com',
    port: 465,
    secure: true,
    auth: { user: 'nailongguodyrmyy@163.com', pass: 'SSutqM8yhC8c7Umz' },
    connectionTimeout: 20000,
    greetingTimeout: 20000,
    socketTimeout: 30000,
  });
  try {
    await t.verify();
    console.log('VERIFY_OK');
    const info = await t.sendMail({
      from: '"奶龙国奶蛙市第一人民医院" <nailongguodyrmyy@163.com>',
      to: 'leke2024@yeah.net',
      subject: '奶龙国奶蛙市第一人民医院 · 邮箱验证码测试',
      text: '这是一封测试邮件，用于确认院内邮箱发信通道正常。',
    });
    console.log('SENT', info.messageId, info.response);
  } catch (e) {
    console.log('FAIL', e && (e.code || ''), e && e.message);
  }
})();

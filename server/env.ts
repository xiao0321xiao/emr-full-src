// 数据库连接池配置：限制最大连接数，防止共享数据库连接耗尽
// 必须在 Drizzle / postgres.js 初始化之前生效
process.env.PGMAX = '3';
process.env.PGIDLE_TIMEOUT = '30';
process.env.PGCONNECT_TIMEOUT = '10';

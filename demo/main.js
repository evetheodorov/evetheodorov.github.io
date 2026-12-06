/**
 * Demo 子页面脚本（新页面模板）
 * ------------------------------------------------------------
 * 从 assets/config.js 的 demo 配置同步页头、主视觉与页脚文案；
 * 复制创建新页面时，将 data-page 与此处的配置节点名改为新页面名称即可。
 */
(function () {
  var utils = window.SiteUtils;
  if (!utils) return;

  var config = utils.getConfig();
  var demoCfg = config.demo || {};

  var asideEl = document.querySelector('.page-header__aside');
  var headingEl = document.querySelector('.demo-hero__heading');
  var descEl = document.querySelector('.demo-hero__desc');
  var footerMetaEl = document.querySelector('.page-footer__meta');
  var footerAsideEl = document.querySelector('.page-footer__aside');

  if (asideEl && demoCfg.headerTag) asideEl.textContent = demoCfg.headerTag;
  if (headingEl && demoCfg.heading) headingEl.textContent = demoCfg.heading;
  if (descEl && demoCfg.desc) descEl.textContent = demoCfg.desc;
  if (footerMetaEl && demoCfg.footerLeft) footerMetaEl.textContent = demoCfg.footerLeft;
  if (footerAsideEl && demoCfg.footerRight) footerAsideEl.textContent = demoCfg.footerRight;
})();

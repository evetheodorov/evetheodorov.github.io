/**
 * Inspirations 子页面脚本
 * ------------------------------------------------------------
 * 从 assets/config.js 的 inspirations 配置同步页面文案、页脚提示与参考卡片清单
 */
(function () {
  var utils = window.SiteUtils;
  if (!utils) return;

  var config = utils.getConfig();
  var inspCfg = config.inspirations || {};
  var items = Array.isArray(inspCfg.items) ? inspCfg.items : [];

  var asideEl = document.querySelector('.page-header__aside');
  var titleEl = document.querySelector('.page-hero__title');
  var subtitleEl = document.querySelector('.page-hero__subtitle');
  var gridEl = document.querySelector('.inspiration-grid');
  var noticePrefixEl = document.querySelector('.page-footer__notice-prefix');
  var contactLinkEl = document.querySelector('.page-footer__contact-link');
  var noticeSuffixEl = document.querySelector('.page-footer__notice-suffix');

  // 1. 同步头部、Hero 与页脚声明文案
  if (asideEl && inspCfg.headerTag) asideEl.textContent = inspCfg.headerTag;
  if (titleEl && inspCfg.title) titleEl.textContent = inspCfg.title;
  if (subtitleEl && inspCfg.subtitle) subtitleEl.textContent = inspCfg.subtitle;
  if (noticePrefixEl && inspCfg.noticePrefix) noticePrefixEl.textContent = inspCfg.noticePrefix;
  if (noticeSuffixEl && inspCfg.noticeSuffix) noticeSuffixEl.textContent = inspCfg.noticeSuffix;

  if (contactLinkEl && inspCfg.contactEmail) {
    contactLinkEl.textContent = inspCfg.contactEmail;
    contactLinkEl.href = 'mailto:' + inspCfg.contactEmail;
  }

  // 2. 根据 config.js 动态渲染参考站点卡片
  if (gridEl && items.length > 0) {
    gridEl.innerHTML = '';
    items.forEach(function (item, idx) {
      var card = document.createElement('a');
      card.className = 'inspiration-card';
      card.href = utils.isSafeHttpUrl(item.url) ? item.url : '#';
      card.target = '_blank';
      card.rel = 'noopener noreferrer';

      var top = utils.createEl('div', 'inspiration-card__top');
      top.appendChild(
        utils.createEl('span', 'inspiration-card__index', item.index || utils.padZero(idx + 1, 2))
      );
      if (item.appliedTo) {
        top.appendChild(utils.createEl('span', 'inspiration-card__badge', item.appliedTo));
      }

      var headingEl = utils.createEl('h3', 'inspiration-card__heading', item.name || 'Untitled');
      var urlEl = utils.createEl('span', 'inspiration-card__url', item.displayUrl || item.url || '');
      var noteEl = utils.createEl('p', 'inspiration-card__note', item.note || '');

      var foot = utils.createEl('div', 'inspiration-card__foot');
      foot.appendChild(utils.createEl('span', 'inspiration-card__action', 'VISIT'));
      var arrow = utils.createEl('span', 'inspiration-card__arrow', '→');
      arrow.setAttribute('aria-hidden', 'true');
      foot.appendChild(arrow);

      card.appendChild(top);
      card.appendChild(headingEl);
      card.appendChild(urlEl);
      card.appendChild(noteEl);
      card.appendChild(foot);
      gridEl.appendChild(card);
    });
  }
})();

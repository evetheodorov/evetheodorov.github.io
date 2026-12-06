/* ==========================================================================
   1. 整站通用脚本 (Global / Shared Scripts)
   提供配置读取、DOM 工具、页面 SEO 注入与全站通用背景图解析应用能力
   ========================================================================== */

window.SiteUtils = (function () {
  /**
   * 安全获取全局站点配置对象
   */
  function getConfig() {
    return window.SITE_CONFIG || {};
  }

  /**
   * 创建带类名与文本内容的 DOM 元素（使用 textContent 避免 XSS）
   */
  function createEl(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (typeof text === 'string') el.textContent = text;
    return el;
  }

  /**
   * 数字左侧补零，例如 padZero(5, 2) -> "05"
   */
  function padZero(num, length) {
    return String(Math.max(0, Math.floor(num))).padStart(length || 2, '0');
  }

  /**
   * 校验外链是否使用安全的 http(s) 协议
   */
  function isSafeHttpUrl(url) {
    return /^https?:\/\//i.test(String(url || '').trim());
  }

  /**
   * 解析资源路径：支持本地相对路径（如 "assets/bg.jpg"）与网页 URL（如 "https://..."）
   */
  function resolveAssetUrl(rawPath) {
    if (!rawPath) return '';
    var normalized = String(rawPath).trim().replace(/\\/g, '/');
    if (!normalized) return '';

    // 外链、data URI、根路径或已含 ../ 的路径直接使用
    if (/^(https?:|data:|\/\/|\/|\.\.\/)/i.test(normalized)) {
      return normalized;
    }

    var rootPrefix = (document.body && document.body.getAttribute('data-root')) || './';
    return rootPrefix + normalized.replace(/^\.\//, '');
  }

  /**
   * 解析本地日期时间字符串（支持 "YYYY-MM-DD HH:mm:ss" 或 "YYYY-MM-DD HH:mm"）
   */
  function parseLocalDateTime(str) {
    if (!str) return null;
    var match = String(str)
      .trim()
      .match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[T\s](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?$/);
    if (match) {
      return new Date(
        Number(match[1]),
        Number(match[2]) - 1,
        Number(match[3]),
        Number(match[4] || 0),
        Number(match[5] || 0),
        Number(match[6] || 0),
        0
      );
    }
    var fallback = new Date(str);
    return isNaN(fallback.getTime()) ? null : fallback;
  }

  /**
   * 根据 config.js 中的 seo.<pageKey> 更新页面标题与描述
   */
  function applyPageSeo(pageKey) {
    var seoMap = getConfig().seo || {};
    var pageSeo = seoMap[pageKey];
    if (!pageSeo) return;

    if (pageSeo.title) {
      document.title = pageSeo.title;
    }

    if (pageSeo.description) {
      var metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.name = 'description';
        document.head.appendChild(metaDesc);
      }
      metaDesc.setAttribute('content', pageSeo.description);
    }
  }

  /**
   * 根据 config.js 中对应页面的 backgroundImage 配置应用背景图（本地路径或外链）
   */
  function applyPageBackground(pageKey) {
    if (!document.body) return;
    var config = getConfig();
    var pageSection = pageKey === 'home' ? config.site : config[pageKey];
    var rawImage = pageSection && pageSection.backgroundImage ? pageSection.backgroundImage : '';
    var resolved = resolveAssetUrl(rawImage);

    if (resolved) {
      document.body.style.setProperty('--page-bg-image', 'url("' + resolved.replace(/"/g, '\\"') + '")');
      document.body.classList.add('page-body--has-bg');
    } else {
      document.body.style.removeProperty('--page-bg-image');
      document.body.classList.remove('page-body--has-bg');
    }
  }

  return {
    getConfig: getConfig,
    createEl: createEl,
    padZero: padZero,
    isSafeHttpUrl: isSafeHttpUrl,
    resolveAssetUrl: resolveAssetUrl,
    parseLocalDateTime: parseLocalDateTime,
    applyPageSeo: applyPageSeo,
    applyPageBackground: applyPageBackground
  };
})();

/* 自动为任意带 data-page 属性的页面注入 SEO 与可配置背景图 */
(function () {
  if (!document.body) return;
  var pageKey = document.body.getAttribute('data-page');
  if (!pageKey) return;

  window.SiteUtils.applyPageSeo(pageKey);
  window.SiteUtils.applyPageBackground(pageKey);
})();


/* ==========================================================================
   2. 首页脚本 (Homepage Scripts)
   负责：渲染首页文案、跳转清单、实时运行时间以及控制全屏加载遮罩
   ========================================================================== */

(function () {
  if (!document.body || document.body.getAttribute('data-page') !== 'home') {
    return;
  }

  var utils = window.SiteUtils;
  var config = utils.getConfig();
  var site = config.site || {};
  var preloaderCfg = config.preloader || {};
  var links = Array.isArray(config.links) ? config.links : [];

  /**
   * 根据 config.js 同步填充首页头部、Hero、项目列表与页脚文案
   */
  function renderHomepageContent() {
    var topLeftEl = document.querySelector('.page-header__status-text');
    var topRightEl = document.querySelector('.page-header__aside');
    var titleEl = document.querySelector('.page-hero__title');
    var subtitleEl = document.querySelector('.home-hero__subtitle');
    var descEl = document.querySelector('.page-hero__desc');
    var collabPrefixEl = document.querySelector('.page-footer__prefix');
    var collabLinkEl = document.querySelector('.page-footer__collab-link');
    var repoLinkEl = document.querySelector('.page-footer__repo-link');
    var inspLinkEl = document.querySelector('.page-footer__inspirations-link');
    var listEl = document.querySelector('.directory-list');

    if (topLeftEl && site.topLeft) topLeftEl.textContent = site.topLeft;
    if (topRightEl && site.topRight) topRightEl.textContent = site.topRight;
    if (titleEl && site.headline) titleEl.textContent = site.headline;
    if (subtitleEl && site.subtitle) subtitleEl.textContent = site.subtitle;
    if (descEl && site.description) descEl.textContent = site.description;

    if (site.collaborator) {
      if (collabPrefixEl && site.collaborator.prefix) {
        collabPrefixEl.textContent = site.collaborator.prefix;
      }
      if (collabLinkEl) {
        if (site.collaborator.name) collabLinkEl.textContent = site.collaborator.name;
        if (site.collaborator.url) collabLinkEl.href = site.collaborator.url;
      }
      if (repoLinkEl) {
        if (site.collaborator.repoLabel) repoLinkEl.textContent = site.collaborator.repoLabel;
        if (site.collaborator.repoUrl) repoLinkEl.href = site.collaborator.repoUrl;
      }
      if (inspLinkEl) {
        if (site.collaborator.inspirationsLabel) {
          inspLinkEl.textContent = site.collaborator.inspirationsLabel;
        }
        if (site.collaborator.inspirationsHref) {
          inspLinkEl.href = site.collaborator.inspirationsHref;
        }
        if (site.collaborator.inspirationsNewTab === true) {
          inspLinkEl.target = '_blank';
          inspLinkEl.rel = 'noopener noreferrer';
        } else if (site.collaborator.inspirationsNewTab === false) {
          inspLinkEl.removeAttribute('target');
          inspLinkEl.removeAttribute('rel');
        }
      }
    }

    if (listEl && links.length > 0) {
      listEl.innerHTML = '';
      links.forEach(function (item, idx) {
        var anchor = document.createElement('a');
        anchor.className = 'directory-item';
        anchor.href = item.href || '#';
        if (item.newTab) {
          anchor.target = '_blank';
          anchor.rel = 'noopener noreferrer';
        }

        var indexSpan = utils.createEl(
          'span',
          'directory-item__index',
          item.index || utils.padZero(idx + 1, 2)
        );

        var bodyDiv = utils.createEl('div', 'directory-item__body');
        var headingDiv = utils.createEl('div', 'directory-item__heading');
        headingDiv.appendChild(utils.createEl('h3', 'directory-item__title', item.title || 'Untitled'));

        if (item.pathText) {
          headingDiv.appendChild(utils.createEl('span', 'directory-item__path', item.pathText));
        }

        bodyDiv.appendChild(headingDiv);
        bodyDiv.appendChild(utils.createEl('p', 'directory-item__desc', item.description || ''));

        var actionDiv = utils.createEl('div', 'directory-item__action');
        var arrowSpan = utils.createEl('span', 'directory-item__arrow', '→');
        arrowSpan.setAttribute('aria-hidden', 'true');
        actionDiv.appendChild(arrowSpan);

        anchor.appendChild(indexSpan);
        anchor.appendChild(bodyDiv);
        anchor.appendChild(actionDiv);
        listEl.appendChild(anchor);
      });
    }
  }

  /**
   * 实时计算并刷新页脚站点运行时间
   */
  function initSiteUptime() {
    var uptimeEl = document.querySelector('.page-footer__aside');
    var uptimeCfg = site.uptime || {};
    if (!uptimeEl) return;

    if (uptimeCfg.enabled === false) {
      uptimeEl.hidden = true;
      return;
    }

    var startDate = utils.parseLocalDateTime(uptimeCfg.startTime || '2026-12-06 12:30:00');
    if (!startDate) return;
    var prefix = typeof uptimeCfg.prefix === 'string' ? uptimeCfg.prefix : '本站已运行 ';

    function update() {
      var diffMs = Math.max(0, Date.now() - startDate.getTime());
      var totalSec = Math.floor(diffMs / 1000);
      var days = Math.floor(totalSec / 86400);
      var hours = Math.floor((totalSec % 86400) / 3600);
      var minutes = Math.floor((totalSec % 3600) / 60);
      var seconds = totalSec % 60;

      uptimeEl.textContent =
        prefix +
        days +
        ' 天 ' +
        utils.padZero(hours, 2) +
        ' 时 ' +
        utils.padZero(minutes, 2) +
        ' 分 ' +
        utils.padZero(seconds, 2) +
        ' 秒';
    }

    update();
    setInterval(update, 1000);
  }

  /**
   * 控制首页全屏加载遮罩动画进度与掀开退场
   */
  function initPreloader() {
    var preloaderEl = document.querySelector('.preloader');
    if (!preloaderEl) {
      document.body.classList.remove('home-page--loading');
      document.body.classList.add('home-page--ready');
      return;
    }

    var topLeftEl = preloaderEl.querySelector('.preloader__label');
    var skipBtn = preloaderEl.querySelector('.preloader__skip');
    var brandEl = preloaderEl.querySelector('.preloader__brand');
    var msgEl = preloaderEl.querySelector('.preloader__message');
    var percentEl = preloaderEl.querySelector('.preloader__percent');
    var rightHintEl = preloaderEl.querySelector('.preloader__hint');
    var barEl = preloaderEl.querySelector('.preloader__bar');

    if (topLeftEl && preloaderCfg.topLeft) topLeftEl.textContent = preloaderCfg.topLeft;
    if (skipBtn && preloaderCfg.skipText) skipBtn.textContent = preloaderCfg.skipText;
    if (brandEl && preloaderCfg.brand) brandEl.textContent = preloaderCfg.brand;
    if (msgEl && preloaderCfg.message) msgEl.textContent = preloaderCfg.message;
    if (rightHintEl && preloaderCfg.percentRightText) rightHintEl.textContent = preloaderCfg.percentRightText;

    var sessionKey = 'evetheodorov_preloader_shown';
    var alreadyShown = false;
    try {
      alreadyShown = sessionStorage.getItem(sessionKey) === '1';
    } catch (e) {
      alreadyShown = false;
    }

    var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var shouldSkip =
      preloaderCfg.enabled === false ||
      reducedMotion ||
      (preloaderCfg.oncePerSession && alreadyShown);

    if (shouldSkip) {
      preloaderEl.remove();
      document.body.classList.remove('home-page--loading');
      document.body.classList.add('home-page--ready');
      return;
    }

    var minDuration = Number(preloaderCfg.minDurationMs) > 0 ? Number(preloaderCfg.minDurationMs) : 1400;
    var startTime = performance.now();
    var pageLoaded = document.readyState === 'complete';
    var finished = false;
    var rafId = null;

    if (!pageLoaded) {
      window.addEventListener('load', function () {
        pageLoaded = true;
      }, { once: true });
    }

    function finishPreloader() {
      if (finished) return;
      finished = true;
      if (rafId) cancelAnimationFrame(rafId);

      if (percentEl) percentEl.textContent = '100%';
      if (barEl) barEl.style.width = '100%';

      try {
        sessionStorage.setItem(sessionKey, '1');
      } catch (e) {
        // 忽略无痕模式 storage 异常
      }

      setTimeout(function () {
        preloaderEl.classList.add('preloader--done');
        document.body.classList.remove('home-page--loading');
        document.body.classList.add('home-page--ready');

        setTimeout(function () {
          if (preloaderEl.parentNode) {
            preloaderEl.parentNode.removeChild(preloaderEl);
          }
        }, 900);
      }, 220);
    }

    if (skipBtn) {
      skipBtn.addEventListener('click', finishPreloader);
    }

    function tick(now) {
      if (finished) return;
      var elapsed = now - startTime;
      var timeProgress = Math.min(1, elapsed / minDuration);
      var visualProgress = pageLoaded ? timeProgress : Math.min(0.92, timeProgress * 0.92);
      var pct = Math.round(visualProgress * 100);

      if (percentEl) percentEl.textContent = utils.padZero(pct, 2) + '%';
      if (barEl) barEl.style.width = pct + '%';

      if (pageLoaded && elapsed >= minDuration) {
        finishPreloader();
        return;
      }

      if (elapsed >= Math.max(minDuration + 2500, 4500)) {
        finishPreloader();
        return;
      }

      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
  }

  renderHomepageContent();
  initSiteUptime();
  initPreloader();
})();

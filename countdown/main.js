/**
 * Countdown 子页面脚本
 * ------------------------------------------------------------
 * 1. 默认锁定下一个公历新年零点
 * 2. 日期支持 YYYY-MM-DD 输入与日历选择，时间支持直接输入 24 小时制 HH:mm:ss
 * 3. 新年与自定义倒计时均展示实时进度条（<=48 小时以设定时刻为起点，>48 小时以当年元旦为基准起点）
 * 4. 页脚实时展示当前时间（定宽防抖动）与中国传统干支、农历日期
 * 5. 倒计时刚归零瞬间触发礼花与脉冲庆祝动画
 */
(function () {
  var STORAGE_DATE_KEY = 'evetheodorov_countdown_target';
  var STORAGE_START_KEY = 'evetheodorov_countdown_start';
  var STORAGE_LABEL_KEY = 'evetheodorov_countdown_label';
  var SHORT_TIMER_THRESHOLD_MS = 48 * 3600 * 1000;

  var utils = window.SiteUtils;

  // 通过 BEM 类名获取页面元素（仅表单 label 关联保留了 id）
  var els = {
    title: document.querySelector('.countdown-hero__title'),
    board: document.querySelector('.countdown-board'),
    days: document.querySelector('.countdown-unit__value--days'),
    hours: document.querySelector('.countdown-unit__value--hours'),
    minutes: document.querySelector('.countdown-unit__value--minutes'),
    seconds: document.querySelector('.countdown-unit__value--seconds'),
    statusBanner: document.querySelector('.countdown-status'),
    statusMessage: document.querySelector('.countdown-status__message'),
    progressCard: document.querySelector('.countdown-progress'),
    progressLabel: document.querySelector('.countdown-progress__label'),
    progressPercent: document.querySelector('.countdown-progress__percent'),
    progressFill: document.querySelector('.countdown-progress__fill'),
    dateBox: document.querySelector('.countdown-date'),
    dateTextInput: document.querySelector('.countdown-date__input'),
    dateNativeInput: document.querySelector('.countdown-date__native'),
    openCalendarBtn: document.querySelector('.countdown-date__picker-btn'),
    hourInput: document.querySelector('.countdown-time__seg--hour'),
    minuteInput: document.querySelector('.countdown-time__seg--minute'),
    secondInput: document.querySelector('.countdown-time__seg--second'),
    labelInput: document.querySelector('.countdown-field__input'),
    resetBtn: document.querySelector('.countdown-controls__reset'),
    clockTime: document.querySelector('.countdown-clock__time'),
    clockLunar: document.querySelector('.countdown-clock__lunar')
  };

  function pad(num) {
    if (utils && typeof utils.padZero === 'function') {
      return utils.padZero(num, 2);
    }
    return String(Math.max(0, Math.floor(num))).padStart(2, '0');
  }

  /**
   * 获取下一个公历新年零点 Date 对象
   */
  function getNextNewYear(now) {
    var current = now || new Date();
    return new Date(current.getFullYear() + 1, 0, 1, 0, 0, 0, 0);
  }

  /**
   * 格式化日期部分为 YYYY-MM-DD
   */
  function formatDatePart(date) {
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
  }

  /**
   * 格式化完整 24 小时制时间 YYYY-MM-DD HH:mm:ss
   */
  function format24hDateTime(date) {
    return (
      formatDatePart(date) +
      ' ' +
      pad(date.getHours()) +
      ':' +
      pad(date.getMinutes()) +
      ':' +
      pad(date.getSeconds())
    );
  }

  /* -------------------- 中国传统干支与农历计算 -------------------- */

  var GANZHI_STEMS = '甲乙丙丁戊己庚辛壬癸';
  var GANZHI_BRANCHES = '子丑寅卯辰巳午未申酉戌亥';
  var JIEQI_TERM_MINUTES = [
    0, 21208, 42467, 63836, 85337, 107014,
    128867, 150921, 173149, 195551, 218072, 240693,
    263343, 285989, 308563, 331033, 353350, 375494,
    397447, 419210, 440795, 462224, 483532, 504758
  ];
  var JIEQI_BASE_UTC = Date.UTC(1900, 0, 6, 2, 5);
  var MS_PER_TROPICAL_YEAR = 31556925974.7;
  var lunarDayFormatter = null;
  var cachedTraditionalKey = '';
  var cachedTraditionalText = '';

  function getJieqiTimestamp(year, index) {
    return JIEQI_BASE_UTC + MS_PER_TROPICAL_YEAR * (year - 1900) + JIEQI_TERM_MINUTES[index] * 60000;
  }

  function formatLunarDay(dayNum) {
    var digits = '一二三四五六七八九十';
    var n = Number(dayNum);
    if (!isFinite(n) || n < 1 || n > 30) return String(dayNum);
    if (n <= 10) return '初' + digits[n - 1];
    if (n < 20) return '十' + digits[n - 11];
    if (n === 20) return '二十';
    if (n < 30) return '廿' + digits[n - 21];
    return '三十';
  }

  function getLunarMonthAndDay(date) {
    try {
      if (!lunarDayFormatter) {
        lunarDayFormatter = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', {
          month: 'long',
          day: 'numeric'
        });
      }
      var parts = lunarDayFormatter.formatToParts(date);
      var monthStr = '';
      var dayStr = '';
      for (var i = 0; i < parts.length; i++) {
        if (parts[i].type === 'month') monthStr = parts[i].value;
        else if (parts[i].type === 'day') dayStr = parts[i].value;
      }
      if (monthStr && dayStr) {
        return monthStr + formatLunarDay(dayStr);
      }
    } catch (e) {
      // 旧环境不支持 u-ca-chinese 时降级为空
    }
    return '';
  }

  /**
   * 获取指定时刻对应的传统历法描述（如 "丙午年 己亥月 甲寅日 · 十月廿八"）
   */
  function getTraditionalChineseCalendarText(date) {
    var minuteKey =
      formatDatePart(date) + ' ' + pad(date.getHours()) + ':' + pad(date.getMinutes());
    if (minuteKey === cachedTraditionalKey && cachedTraditionalText) {
      return cachedTraditionalText;
    }

    var year = date.getFullYear();
    var nowMs = date.getTime();

    // 1. 干支年（以立春为界）
    var lichunMs = getJieqiTimestamp(year, 2);
    var solarYear = nowMs < lichunMs ? year - 1 : year;
    var yearStem = ((solarYear - 4) % 10 + 10) % 10;
    var yearBranch = ((solarYear - 4) % 12 + 12) % 12;
    var yearGanzhi = GANZHI_STEMS[yearStem] + GANZHI_BRANCHES[yearBranch] + '年';

    // 2. 干支月（按 12 节气切换 + 五虎遁推算月干）
    var jieIndices = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];
    var monthOffset = 10;
    if (nowMs >= getJieqiTimestamp(year, 0) && nowMs < getJieqiTimestamp(year, 22)) {
      for (var k = 0; k < jieIndices.length - 1; k++) {
        if (nowMs >= getJieqiTimestamp(year, jieIndices[k]) && nowMs < getJieqiTimestamp(year, jieIndices[k + 1])) {
          monthOffset = (k + 11) % 12;
          break;
        }
      }
    }
    var yinStem = ((yearStem % 5) * 2 + 2) % 10;
    var monthStem = (yinStem + monthOffset) % 10;
    var monthBranch = (2 + monthOffset) % 12;
    var monthGanzhi = GANZHI_STEMS[monthStem] + GANZHI_BRANCHES[monthBranch] + '月';

    // 3. 干支日（以 2000-01-01 戊午[54] 为基准推算）
    var localUtcDay = Date.UTC(year, date.getMonth(), date.getDate());
    var diffDays = Math.round((localUtcDay - Date.UTC(2000, 0, 1)) / 86400000);
    var dayIdx = ((54 + diffDays) % 60 + 60) % 60;
    var dayGanzhi = GANZHI_STEMS[dayIdx % 10] + GANZHI_BRANCHES[dayIdx % 12] + '日';

    // 4. 农历月日
    var lunarMD = getLunarMonthAndDay(date);
    var result = yearGanzhi + ' ' + monthGanzhi + ' ' + dayGanzhi + (lunarMD ? ' · ' + lunarMD : '');

    cachedTraditionalKey = minuteKey;
    cachedTraditionalText = result;
    return result;
  }

  /* -------------------- 日期与时间解析工具 -------------------- */

  /**
   * 解析 YYYY-MM-DD / YYYY/MM/DD / YYYY.MM.DD 日期字符串
   */
  function parseDatePart(raw) {
    var match = String(raw || '')
      .trim()
      .match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
    if (!match) return null;

    var year = Number(match[1]);
    var month = Number(match[2]);
    var day = Number(match[3]);
    if (month < 1 || month > 12 || day < 1 || day > 31) return null;

    var check = new Date(year, month - 1, day);
    if (
      check.getFullYear() !== year ||
      check.getMonth() !== month - 1 ||
      check.getDate() !== day
    ) {
      return null;
    }
    return { year: year, month: month, day: day };
  }

  function clampInt(raw, max) {
    var digits = String(raw || '').replace(/\D/g, '');
    if (!digits) return 0;
    var val = Number(digits);
    return Math.min(max, Math.max(0, val));
  }

  /* -------------------- 倒计时状态管理 -------------------- */

  var state = {
    isCustom: false,
    targetDate: getNextNewYear(),
    customStartTime: null,
    customLabel: '',
    wasPositive: false
  };

  function loadInitialState() {
    try {
      var savedDate = localStorage.getItem(STORAGE_DATE_KEY);
      var savedStart = localStorage.getItem(STORAGE_START_KEY);
      var savedLabel = localStorage.getItem(STORAGE_LABEL_KEY) || '';
      if (savedDate) {
        var parsed = new Date(savedDate);
        if (!isNaN(parsed.getTime())) {
          state.isCustom = true;
          state.targetDate = parsed;
          state.customLabel = savedLabel;
          var parsedStart = savedStart ? Number(savedStart) : NaN;
          state.customStartTime = isFinite(parsedStart) && parsedStart > 0 ? parsedStart : Date.now();
          return;
        }
      }
    } catch (e) {
      // 忽略存储访问异常
    }
    state.isCustom = false;
    state.targetDate = getNextNewYear();
    state.customStartTime = null;
    state.customLabel = '';
  }

  function saveState() {
    try {
      if (state.isCustom) {
        localStorage.setItem(STORAGE_DATE_KEY, state.targetDate.toISOString());
        localStorage.setItem(STORAGE_START_KEY, String(state.customStartTime || Date.now()));
        localStorage.setItem(STORAGE_LABEL_KEY, state.customLabel);
      } else {
        localStorage.removeItem(STORAGE_DATE_KEY);
        localStorage.removeItem(STORAGE_START_KEY);
        localStorage.removeItem(STORAGE_LABEL_KEY);
      }
    } catch (e) {
      // 忽略存储访问异常
    }
  }

  function syncInputsFromState() {
    var dateStr = formatDatePart(state.targetDate);
    if (els.dateTextInput) els.dateTextInput.value = dateStr;
    if (els.dateNativeInput) els.dateNativeInput.value = dateStr;
    if (els.dateBox) els.dateBox.classList.remove('countdown-date--invalid');
    if (els.hourInput) els.hourInput.value = pad(state.targetDate.getHours());
    if (els.minuteInput) els.minuteInput.value = pad(state.targetDate.getMinutes());
    if (els.secondInput) els.secondInput.value = pad(state.targetDate.getSeconds());
    if (els.labelInput) els.labelInput.value = state.customLabel;
  }

  function updateTitleText() {
    if (!els.title) return;
    var targetYear = state.targetDate.getFullYear();
    if (!state.isCustom) {
      els.title.textContent = targetYear + ' 新年倒计时';
    } else {
      els.title.textContent = state.customLabel.trim() || '自定义倒计时';
    }
  }

  function setText(el, nextText) {
    if (!el || el.textContent === nextText) return;
    el.textContent = nextText;
  }

  /* -------------------- 进度条与每秒渲染 -------------------- */

  /**
   * 计算并更新进度条：
   * - 新年模式：以本年 1 月 1 日为起点计算年度已走过百分比
   * - 自定义短期倒计时（<= 48 小时）：以设定时刻为起点，实时推进 0% -> 100%
   * - 自定义跨天倒计时（> 48 小时）：以本年 1 月 1 日为基准起点展示百分比
   */
  function updateProgressBar(now) {
    if (!els.progressCard) return;

    var ratio = 0;
    var labelText = '';
    var nowMs = now.getTime();

    if (!state.isCustom) {
      var currentYear = now.getFullYear();
      var yearStart = new Date(currentYear, 0, 1, 0, 0, 0, 0).getTime();
      var yearEnd = new Date(currentYear + 1, 0, 1, 0, 0, 0, 0).getTime();
      ratio = Math.min(1, Math.max(0, (nowMs - yearStart) / (yearEnd - yearStart)));
      labelText = currentYear + ' 年度已走过';
    } else {
      var endMs = state.targetDate.getTime();
      var startMs = state.customStartTime || nowMs;
      var spanFromCreation = endMs - startMs;

      if (nowMs >= endMs) {
        ratio = 1;
      } else if (spanFromCreation > 0 && spanFromCreation <= SHORT_TIMER_THRESHOLD_MS) {
        ratio = Math.min(1, Math.max(0, (nowMs - startMs) / spanFromCreation));
      } else {
        var baseYearStart = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0).getTime();
        if (endMs <= baseYearStart) {
          ratio = 1;
        } else {
          ratio = Math.min(1, Math.max(0, (nowMs - baseYearStart) / (endMs - baseYearStart)));
        }
      }

      labelText = state.customLabel.trim() || '当前目标已走过';
    }

    var pctStr = (ratio * 100).toFixed(2) + '%';
    setText(els.progressLabel, labelText);
    setText(els.progressPercent, pctStr);
    if (els.progressFill) {
      els.progressFill.style.width = pctStr;
    }
  }

  /**
   * 倒计时刚归零时的冰蓝礼花粒子与卡片脉冲庆祝动画
   */
  function launchConfettiBurst() {
    var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || !document.body) return;

    var canvas = document.createElement('canvas');
    canvas.className = 'countdown-celebrate-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);

    var ctx = canvas.getContext('2d');
    if (!ctx) {
      canvas.remove();
      return;
    }

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var width = window.innerWidth;
    var height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.scale(dpr, dpr);

    var originX = width * 0.5;
    var originY = height * 0.32;
    if (els.board) {
      var rect = els.board.getBoundingClientRect();
      originX = rect.left + rect.width * 0.5;
      originY = rect.top + rect.height * 0.45;
    }

    var colors = ['#38bdf8', '#7dd3fc', '#bae6fd', '#60a5fa', '#ffffff', '#818cf8'];
    var particles = [];
    for (var i = 0; i < 85; i++) {
      var angle = -Math.PI + Math.random() * Math.PI * 2;
      var speed = 3 + Math.random() * 7.5;
      particles.push({
        x: originX + (Math.random() - 0.5) * 140,
        y: originY + (Math.random() - 0.5) * 30,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.8,
        w: 5 + Math.random() * 6,
        h: 3 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.24,
        color: colors[i % colors.length],
        alpha: 1
      });
    }

    var startMs = performance.now();
    var durationMs = 3200;

    function frame(nowMs) {
      var elapsed = nowMs - startMs;
      ctx.clearRect(0, 0, width, height);

      var alive = false;
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.vx *= 0.988;
        p.vy = p.vy * 0.988 + 0.16;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;

        if (elapsed > durationMs * 0.55) {
          p.alpha = Math.max(0, 1 - (elapsed - durationMs * 0.55) / (durationMs * 0.45));
        }

        if (p.alpha > 0.01 && p.y < height + 40) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      }

      if (alive && elapsed < durationMs) {
        requestAnimationFrame(frame);
      } else if (canvas.parentNode) {
        canvas.parentNode.removeChild(canvas);
      }
    }

    requestAnimationFrame(frame);
  }

  function playArrivalCelebration() {
    if (els.board) {
      els.board.classList.remove('countdown-board--arrived');
      void els.board.offsetWidth;
      els.board.classList.add('countdown-board--arrived');
    }
    if (els.statusBanner) {
      els.statusBanner.classList.remove('countdown-status--arrived');
      void els.statusBanner.offsetWidth;
      els.statusBanner.classList.add('countdown-status--arrived');
    }
    launchConfettiBurst();
  }

  /**
   * 定时刷新倒计时数字、进度条与底部实时时钟
   */
  function renderTick() {
    var now = new Date();
    var diffMs = state.targetDate.getTime() - now.getTime();

    setText(els.clockTime, format24hDateTime(now));
    setText(els.clockLunar, getTraditionalChineseCalendarText(now));

    if (diffMs <= 0) {
      var justArrived = state.wasPositive;
      state.wasPositive = false;

      var elapsedSec = Math.floor(Math.abs(diffMs) / 1000);
      var pastDays = Math.floor(elapsedSec / 86400);
      var pastHours = Math.floor((elapsedSec % 86400) / 3600);
      var pastMinutes = Math.floor((elapsedSec % 3600) / 60);
      var pastSeconds = elapsedSec % 60;

      setText(els.days, '00');
      setText(els.hours, '00');
      setText(els.minutes, '00');
      setText(els.seconds, '00');

      if (els.statusBanner) els.statusBanner.hidden = false;
      if (!state.isCustom) {
        setText(els.statusMessage, '新年快乐！新的征程已经开启！');
      } else {
        setText(
          els.statusMessage,
          '目标时刻已到达（已过去 ' +
            pastDays +
            ' 天 ' +
            pad(pastHours) +
            ' 时 ' +
            pad(pastMinutes) +
            ' 分 ' +
            pad(pastSeconds) +
            ' 秒）'
        );
      }

      if (justArrived) {
        playArrivalCelebration();
      }
    } else {
      state.wasPositive = true;
      if (els.statusBanner) {
        els.statusBanner.hidden = true;
        els.statusBanner.classList.remove('countdown-status--arrived');
      }
      if (els.board) {
        els.board.classList.remove('countdown-board--arrived');
      }

      var totalSeconds = Math.floor(diffMs / 1000);
      var days = Math.floor(totalSeconds / 86400);
      var hours = Math.floor((totalSeconds % 86400) / 3600);
      var minutes = Math.floor((totalSeconds % 3600) / 60);
      var seconds = totalSeconds % 60;

      setText(els.days, days >= 100 ? String(days) : pad(days));
      setText(els.hours, pad(hours));
      setText(els.minutes, pad(minutes));
      setText(els.seconds, pad(seconds));
    }

    updateProgressBar(now);
  }

  /* -------------------- 表单事件绑定 -------------------- */

  function applyTarget(year, month, day, hour, minute, second) {
    var chosen = new Date(year, month - 1, day, hour, minute, second, 0);
    if (isNaN(chosen.getTime())) return;

    state.isCustom = true;
    state.targetDate = chosen;
    state.customStartTime = Date.now();
    saveState();
    updateTitleText();
    renderTick();
  }

  function readCurrentTimeSegments() {
    return {
      hour: clampInt(els.hourInput ? els.hourInput.value : 0, 23),
      minute: clampInt(els.minuteInput ? els.minuteInput.value : 0, 59),
      second: clampInt(els.secondInput ? els.secondInput.value : 0, 59)
    };
  }

  function bindTimeSegment(inputEl, maxVal, nextEl) {
    if (!inputEl) return;

    inputEl.addEventListener('focus', function () {
      inputEl.select();
    });

    inputEl.addEventListener('input', function () {
      var digits = inputEl.value.replace(/\D/g, '').slice(0, 2);
      if (digits !== inputEl.value) {
        inputEl.value = digits;
      }
      if (!digits) return;

      var num = Number(digits);
      if (num > maxVal) {
        num = maxVal;
        inputEl.value = pad(num);
      }

      var dateParts = parseDatePart(els.dateTextInput ? els.dateTextInput.value : '') || {
        year: state.targetDate.getFullYear(),
        month: state.targetDate.getMonth() + 1,
        day: state.targetDate.getDate()
      };
      var t = readCurrentTimeSegments();
      applyTarget(dateParts.year, dateParts.month, dateParts.day, t.hour, t.minute, t.second);

      if (digits.length === 2 && nextEl) {
        nextEl.focus();
        nextEl.select();
      }
    });

    inputEl.addEventListener('blur', function () {
      inputEl.value = pad(clampInt(inputEl.value, maxVal));
    });

    inputEl.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        var current = clampInt(inputEl.value, maxVal);
        var next = e.key === 'ArrowUp' ? (current + 1) % (maxVal + 1) : (current + maxVal) % (maxVal + 1);
        inputEl.value = pad(next);

        var dateParts = parseDatePart(els.dateTextInput ? els.dateTextInput.value : '') || {
          year: state.targetDate.getFullYear(),
          month: state.targetDate.getMonth() + 1,
          day: state.targetDate.getDate()
        };
        var t = readCurrentTimeSegments();
        applyTarget(dateParts.year, dateParts.month, dateParts.day, t.hour, t.minute, t.second);
      }
    });
  }

  function bindEvents() {
    if (els.dateTextInput) {
      els.dateTextInput.addEventListener('input', function () {
        var parsed = parseDatePart(els.dateTextInput.value);
        if (!parsed) return;
        if (els.dateBox) els.dateBox.classList.remove('countdown-date--invalid');
        if (els.dateNativeInput) {
          els.dateNativeInput.value = parsed.year + '-' + pad(parsed.month) + '-' + pad(parsed.day);
        }
        var t = readCurrentTimeSegments();
        applyTarget(parsed.year, parsed.month, parsed.day, t.hour, t.minute, t.second);
      });

      els.dateTextInput.addEventListener('blur', function () {
        var parsed = parseDatePart(els.dateTextInput.value);
        if (!parsed) {
          if (els.dateBox) els.dateBox.classList.add('countdown-date--invalid');
          return;
        }
        if (els.dateBox) els.dateBox.classList.remove('countdown-date--invalid');
        els.dateTextInput.value = parsed.year + '-' + pad(parsed.month) + '-' + pad(parsed.day);
      });
    }

    if (els.openCalendarBtn && els.dateNativeInput) {
      els.openCalendarBtn.addEventListener('click', function () {
        if (typeof els.dateNativeInput.showPicker === 'function') {
          try {
            els.dateNativeInput.showPicker();
            return;
          } catch (e) {
            // 降级触发原生点击
          }
        }
        els.dateNativeInput.focus();
        els.dateNativeInput.click();
      });
    }

    if (els.dateNativeInput) {
      els.dateNativeInput.addEventListener('change', function () {
        var parsed = parseDatePart(els.dateNativeInput.value);
        if (!parsed) return;
        if (els.dateBox) els.dateBox.classList.remove('countdown-date--invalid');
        if (els.dateTextInput) {
          els.dateTextInput.value = parsed.year + '-' + pad(parsed.month) + '-' + pad(parsed.day);
        }
        var t = readCurrentTimeSegments();
        applyTarget(parsed.year, parsed.month, parsed.day, t.hour, t.minute, t.second);
      });
    }

    bindTimeSegment(els.hourInput, 23, els.minuteInput);
    bindTimeSegment(els.minuteInput, 59, els.secondInput);
    bindTimeSegment(els.secondInput, 59, null);

    if (els.labelInput) {
      els.labelInput.addEventListener('input', function () {
        state.customLabel = els.labelInput.value;
        if (!state.isCustom && state.customLabel.trim()) {
          state.isCustom = true;
          state.customStartTime = Date.now();
        }
        saveState();
        updateTitleText();
        renderTick();
      });
    }

    if (els.resetBtn) {
      els.resetBtn.addEventListener('click', function () {
        state.isCustom = false;
        state.targetDate = getNextNewYear();
        state.customStartTime = null;
        state.customLabel = '';
        saveState();
        syncInputsFromState();
        updateTitleText();
        renderTick();
      });
    }
  }

  loadInitialState();
  state.wasPositive = state.targetDate.getTime() > Date.now();
  syncInputsFromState();
  updateTitleText();
  bindEvents();
  renderTick();

  setInterval(renderTick, 250);
})();

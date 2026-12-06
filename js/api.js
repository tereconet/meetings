/**
 * ============================================================================
 * TAMP v1.0 — GAS Transport Layer, dd/mm/yyyy Date Formatter & CSV Exporter
 * ============================================================================
 */
window.TAMP_API = (function () {
  function isBackendConfigured() {
    var url = (window.TAMP_CONFIG && window.TAMP_CONFIG.GAS_WEB_APP_URL) || '';
    return url.indexOf('https://script.google.com/macros/s/') === 0;
  }

  function getClientOriginUrl() {
    var loc = window.location;
    var cleanPath = loc.pathname.replace(/index\.html$/i, '').replace(/\/+$/, '');
    return loc.origin + cleanPath;
  }

  async function call(action, payload, sessionTokenOverride) {
    if (!isBackendConfigured()) {
      throw new Error('Backend URL is not configured yet. Open js/config.js and paste your deployed Google Apps Script /exec URL.');
    }

    var token = sessionTokenOverride !== undefined
      ? sessionTokenOverride
      : (localStorage.getItem(window.TAMP_CONFIG.STORAGE_KEYS.SESSION_TOKEN) || '');

    var bodyObj = {
      action: action,
      payload: payload || {},
      sessionToken: token,
      clientOrigin: getClientOriginUrl()
    };

    // Anti-cache query parameter ensures fresh reads on mobile/desktop browsers
    var endpoint = window.TAMP_CONFIG.GAS_WEB_APP_URL;
    var sep = endpoint.indexOf('?') === -1 ? '?' : '&';
    var urlWithBust = endpoint + sep + '_t=' + Date.now();

    var res = await fetch(urlWithBust, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(bodyObj),
      redirect: 'follow',
      cache: 'no-store'
    });

    if (!res.ok) {
      throw new Error('Network error (' + res.status + ') communicating with TERECONET Meeting Server.');
    }

    var json = await res.json();
    if (!json.ok) {
      var err = new Error((json.error && json.error.message) || 'Request failed.');
      err.code = (json.error && json.error.code) || 'API_ERROR';
      throw err;
    }
    return json.data;
  }

  /**
   * Formats any ISO ('yyyy-mm-dd' or timestamp) or 'dd/mm/yyyy' value strictly to 'dd/mm/yyyy'.
   */
  function formatDDMMYYYY(val) {
    if (!val) return 'TBA';
    var s = String(val).trim();
    if (!s || s === 'TBA') return 'TBA';
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(s)) return s;
    var mIso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (mIso) return mIso[3] + '/' + mIso[2] + '/' + mIso[1];
    var d = new Date(s);
    if (!isNaN(d.getTime())) {
      try {
        var parts = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Ho_Chi_Minh',
          day: '2-digit',
          month: '2-digit',
          year: 'numeric'
        }).formatToParts(d);
        var map = {};
        parts.forEach(function (p) { map[p.type] = p.value; });
        if (map.day && map.month && map.year) return map.day + '/' + map.month + '/' + map.year;
      } catch (e) {}
    }
    return s;
  }

  /**
   * Validates whether a non-empty user date string is valid dd/mm/yyyy (or yyyy-mm-dd).
   */
  function isValidDateInput(val) {
    var s = String(val || '').trim();
    if (!s) return true;
    var dmy = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (dmy) {
      var dd = parseInt(dmy[1], 10);
      var mm = parseInt(dmy[2], 10);
      var yyyy = parseInt(dmy[3], 10);
      if (mm < 1 || mm > 12 || dd < 1 || dd > 31 || yyyy < 2000 || yyyy > 2100) return false;
      var testDate = new Date(yyyy, mm - 1, dd);
      return testDate.getFullYear() === yyyy && (testDate.getMonth() + 1) === mm && testDate.getDate() === dd;
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return true;
    return false;
  }

  function countWords(text) {
    var cleaned = String(text || '').trim();
    if (!cleaned) return 0;
    return cleaned.split(/\s+/).length;
  }

  function downloadCsvFile(filename, headers, rows) {
    function escCsv(val) {
      var str = val === null || val === undefined ? '' : String(val);
      if (/[",\n\r]/.test(str)) {
        return '"' + str.replace(/"/g, '""') + '"';
      }
      return str;
    }
    var lines = [headers.map(escCsv).join(',')];
    rows.forEach(function (r) {
      lines.push(r.map(escCsv).join(','));
    });
    // Prepend UTF-8 BOM so Vietnamese diacritics open cleanly in Microsoft Excel
    var csvContent = '\uFEFF' + lines.join('\r\n');
    var blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 400);
  }

  return {
    isBackendConfigured: isBackendConfigured,
    call: call,
    formatDDMMYYYY: formatDDMMYYYY,
    isValidDateInput: isValidDateInput,
    countWords: countWords,
    downloadCsvFile: downloadCsvFile
  };
})();

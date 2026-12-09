'use strict';

const app = {
  locale: {
    name: 'Internet Explorer',
    current: 'Open Link in Internet Explorer',
    all: 'Open all Tabs in Internet Explorer',
    call: 'Open all Tabs in Internet Explorer (Current window)',
    example: 'example D:\\Internet Explorer\\iexplore.exe'
  },
  id: 'com.add0n.node',
  tag: 'ie',
  multiple: false
};
app.runtime = {
  mac: {
    args: ['-a', 'explorer']
  },
  linux: {
    name: 'explorer'
  },
  windows: {
    name: 'cmd',
    args: ['/s/c', 'start', 'iexplore "%url;"'],
    prgfiles: '%ProgramFiles%\\Internet Explorer\\iexplore.exe'
  }
};
const $ = id => document.getElementById(id);

$('path').placeholder = app.locale.example;
$('l2').textContent = app.runtime.windows.prgfiles;
$('l3').textContent = app.runtime.linux.name;
$('l4').textContent = app.runtime.mac.args[1];

function restore() {
  // Use default value color = 'red' and likesColor = true.
  chrome.storage.local.get({
    'path': '',
    'enabled': false,
    'altKey': true,
    'shiftKey': true,
    'ctrlKey': false,
    'metaKey': false,
    'button': 0,
    'faqs': true,
    'closeme': false,
    'multiple': app.multiple,
    'hosts': [],
    'urls': [],
    'keywords': [],
    'reverse': false,
    'topRedict': false,
    'duplicate': false,
    'custom-script': ''
  }, prefs => {
    $('path').value = prefs.path;
    $('enabled').checked = prefs.enabled;
    $('altKey').checked = prefs.altKey;
    $('shiftKey').checked = prefs.shiftKey;
    $('ctrlKey').checked = prefs.ctrlKey;
    $('metaKey').checked = prefs.metaKey;
    $('button').selectedIndex = prefs.button;
    $('faqs').checked = prefs.faqs;
    $('closeme').checked = prefs.closeme;
    $('multiple').checked = prefs.multiple;
    $('hosts').value = prefs.hosts.join(', ');
    $('urls').value = prefs.urls.join(', ');
    $('keywords').value = prefs.keywords.join(', ');
    $('reverse').checked = prefs.reverse;
    $('topRedict').checked = prefs.topRedict;
    $('duplicate').checked = prefs.duplicate;
    $('custom-script').value = prefs['custom-script'];
  });
}

function save() {
  const hosts = $('hosts').value.split(/\s*,\s*/).map(s => s.replace('http://', '')
    .replace('https://', '')
    .split('/')[0].trim())
    .filter((h, i, l) => h && l.indexOf(h) === i);
  const urls = $('urls').value.split(/\s*,\s*/).filter((h, i, l) => h && l.indexOf(h) === i);

  const keywords = $('keywords').value.split(/\s*,\s*/).filter(w => w);

  chrome.storage.local.set({
    hosts,
    urls,
    keywords,
    'path': $('path').value,
    'enabled': $('enabled').checked,
    'altKey': $('altKey').checked,
    'shiftKey': $('shiftKey').checked,
    'ctrlKey': $('ctrlKey').checked,
    'metaKey': $('metaKey').checked,
    'button': $('button').selectedIndex,
    'faqs': $('faqs').checked,
    'closeme': $('closeme').checked,
    'multiple': $('multiple').checked,
    'reverse': $('reverse').checked,
    'topRedict': $('topRedict').checked,
    'duplicate': $('duplicate').checked,
    'custom-script': $('custom-script').value
  }, () => {
    restore();
    const status = $('status');
    status.textContent = 'Options saved.';
    setTimeout(() => status.textContent = '', 750);
  });
}

document.addEventListener('DOMContentLoaded', restore);
$('save').addEventListener('click', save);
$('windows').onclick = () => chrome.tabs.create({
  url: 'https://www.youtube.com/watch?v=yZAoy8SOd7o'
});
$('linux').onclick = () => chrome.tabs.create({
  url: 'https://www.youtube.com/watch?v=2asPoW2gJ-c'
});
$('support').onclick = () => chrome.tabs.create({
  url: chrome.runtime.getManifest().homepage_url + '&rd=donate'
});
$('preview').onclick = () => chrome.tabs.create({
  url: 'https://www.youtube.com/watch?v=W6hSo5Sx5tk'
});
$('reset').addEventListener('click', e => {
  if (e.detail === 1) {
    const status = $('status');
    window.setTimeout(() => status.textContent = '', 750);
    status.textContent = 'Double-click to reset!';
  }
  else {
    localStorage.clear();
    chrome.storage.local.clear(() => {
      chrome.runtime.reload();
      window.close();
    });
  }
});

// links
for (const a of [...document.querySelectorAll('[data-href]')]) {
  if (a.hasAttribute('href') === false) {
    a.href = chrome.runtime.getManifest().homepage_url + '#' + a.dataset.href;
  }
}

//
if (typeof URLPattern === 'undefined') {
  document.getElementById('usp').classList.add('disabled');
}

// Shortcut capture: reflect the active tab OS hints and test the combination
const clientOS = (() => {
  if (/Mac/.test(navigator.userAgent)) {
    return 'mac';
  }
  if (/Windows/.test(navigator.userAgent)) {
    return 'windows';
  }
  return 'linux';
})();
document.body.dataset.client = clientOS;

{
  const area = document.getElementById('capture-area');
  const result = document.getElementById('capture-result');
  const BUTTONS = ['Left Click', 'Middle Click (wheel)', 'Right Click'];
  const META = clientOS === 'mac' ? '⌘ Cmd (Meta)' : clientOS === 'windows' ? 'Win ⊞ (Meta)' : 'Meta';
  // show the OS-native name of the Meta key in the combination selector
  const metaLabel = document.getElementById('metaKey').closest('label');
  metaLabel.firstChild.textContent = META + ' ';
  const MODIFIERS = [
    ['metaKey', META],
    ['ctrlKey', 'Ctrl'],
    ['altKey', 'Alt'],
    ['shiftKey', 'Shift']
  ];

  function warnings(e) {
    const msgs = [];
    if (clientOS === 'mac') {
      if (e.type === 'contextmenu') {
        msgs.push('⚠ Ctrl + Click on macOS is delivered by the browser as a right-click — it cannot be captured as a click combination. Use Alt instead.');
      }
      else if (e.ctrlKey) {
        msgs.push('⚠ On macOS the browser may deliver this Ctrl + Click as a right-click. Use Alt instead.');
      }
      if (e.metaKey) {
        msgs.push('⚠ Meta on macOS is the ⌘ Cmd key — Cmd + Click is intercepted by the browser (opens a new tab) and may never reach the page.');
      }
    }
    else if (clientOS === 'windows' && e.metaKey) {
      msgs.push('⚠ The Meta key on Windows is the Windows (⊞) key, which is usually intercepted by the operating system.');
    }
    else if (clientOS === 'linux' && e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      msgs.push('⚠ On Linux desktops (GNOME, KDE, …) a plain Alt + Click is used to drag windows. Add another modifier such as Shift.');
    }
    if (e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey) {
      msgs.push('⚠ Shift + Click alone also opens a new window in this browser.');
    }
    return msgs;
  }

  function describe(e) {
    const btn = BUTTONS[e.button] || 'Button ' + e.button;
    const mods = MODIFIERS.filter(([key]) => e[key]).map(([, label]) => label);
    return btn + (mods.length ? ' + ' + mods.join(' + ') : ' (no modifiers)');
  }

  function onDown(e) {
    e.preventDefault();
    const received = describe(e);
    const enabled = document.getElementById('enabled').checked;
    const configButton = Number(document.getElementById('button').value);
    const configMods = {
      altKey: document.getElementById('altKey').checked,
      ctrlKey: document.getElementById('ctrlKey').checked,
      metaKey: document.getElementById('metaKey').checked,
      shiftKey: document.getElementById('shiftKey').checked
    };
    const matches = enabled && e.button === configButton &&
      MODIFIERS.every(([key]) => configMods[key] === e[key]);

    area.dataset.captured = true;
    let html = '<div>Received: <code>' + received + '</code></div>';
    if (matches) {
      result.dataset.type = 'match';
      html += '<div>✓ This combination was received by the browser and matches the configured combination.</div>';
    }
    else {
      result.dataset.type = 'mismatch';
      html += '<div>' + (enabled ? 'This does not match the configured combination above. Click and hold the combo you intend to use.</div>' : 'The combination is not enabled. Check "Enabled" above.</div>');
    }
    const msgs = warnings(e);
    if (msgs.length) {
      html += msgs.map(m => '<div data-kind="warn">' + m + '</div>').join('');
    }
    result.innerHTML = html;
    if (msgs.length) {
      result.dataset.type = msgs.length === 1 ? 'warning' : 'mismatch';
    }
  }

  area.addEventListener('mousedown', onDown);
  area.addEventListener('contextmenu', onDown);
  area.addEventListener('click', e => e.preventDefault());
}

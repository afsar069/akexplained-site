// The CBT engine owns scoring, storage, account checks and navigation.
// Keep the result styles local to this view, away from shared navigation.
window.akTestResult = function (host, options) {
  'use strict';
  const { Q, st, paper, t, grade, clock, esc, account, past, fresh } = options;
  const practice = options.practice;
  const practiceQuestions = practice?.questions || Q;
  const view = host.attachShadow({ mode: 'open' });
  view.innerHTML = `<link rel="stylesheet" href="/assets/result-v3/result.css">
<div class="wrap" id="result">
<section class="title">
<div><h1>Test result</h1><div class="meta"></div></div>
<div class="actions"><button id="pdf" data-i="download">Download PDF</button><button class="primary" id="retry" data-i="retry">Retake test</button></div>
</section>
<section class="summary" aria-label="Score and performance">
<div class="hero">
<svg class="waves" viewBox="0 0 1200 260" preserveAspectRatio="none" aria-hidden="true"></svg>
<div class="dial">
<svg viewBox="0 0 200 200" aria-hidden="true">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fdee9b"/><stop offset=".65" stop-color="#ffc155"/><stop offset="1" stop-color="#ffab3c"/></linearGradient></defs>
<circle cx="100" cy="100" r="88" fill="#002e2d" fill-opacity=".19" stroke="#ffffff27" stroke-width="11"/>
<circle cx="100" cy="100" r="76" fill="none" stroke="#fff" stroke-opacity=".26" stroke-width="4" pathLength="120" stroke-dasharray=".23 1.77"/>
<circle id="arc" cx="100" cy="100" r="88" pathLength="100" transform="rotate(-90 100 100)" stroke="url(#g)" stroke-linecap="round" stroke-width="11" fill="none"/>
</svg>
<div class="score"><strong id="score"></strong><span id="marks"></span></div>
</div>
<div class="message"><div class="eyebrow" data-i="badge">Test completed · <span class="cbt-who"></span></div>
<h2 id="heading"></h2><p id="feedback"></p>
<div class="heroActions"><button id="all">Review answers <i data-i="arrow"></i></button><button id="missed"></button></div>
</div>
<div class="art" aria-hidden="true"><div class="sprinkles"></div><svg viewBox="0 0 350 248" aria-hidden="true" class="prize">
<defs>
 <linearGradient id="gold">
<stop stop-color="#b15105"/>
<stop offset=".065" stop-color="#ffb725"/>
<stop offset=".18" stop-color="#fff3a4"/>
<stop offset=".28" stop-color="#ffdb62"/>
<stop offset=".5" stop-color="#ffb226"/>
<stop offset=".67" stop-color="#ed8305"/>
<stop offset=".83" stop-color="#ffb328"/>
<stop offset=".94" stop-color="#ffe776"/>
<stop offset="1" stop-color="#d56706"/>
</linearGradient>
 <linearGradient id="rim" x2=".05" y2="1">
<stop stop-color="#fffabc"/>
<stop offset=".32" stop-color="#ffdb52"/>
<stop offset=".8" stop-color="#ffb327"/>
<stop offset="1" stop-color="#ca6309"/>
</linearGradient>
 <linearGradient id="base">
<stop stop-color="#081e26"/>
<stop offset=".14" stop-color="#23504b"/>
<stop offset=".4" stop-color="#163937"/>
<stop offset=".8" stop-color="#071f21"/>
<stop offset="1" stop-color="#123331"/>
</linearGradient>
 <linearGradient id="leaf" x2=".8" y2="1">
<stop stop-color="#ffe799"/>
<stop offset=".49" stop-color="#efb644"/>
<stop offset=".5" stop-color="#d68a21"/>
<stop offset="1" stop-color="#9b601c"/>
</linearGradient>
 <linearGradient id="shine" x2="0" y2="1">
<stop stop-color="#fff7a2"/>
<stop offset="1" stop-color="#ffe376"/>
</linearGradient>
 <path id="bud" d="M0 0Q-9-13 0-27Q10-12 0 0" fill="url(#leaf)"/>
 <g id="sprig">
  <path d="M145 211Q54 198 55 110" fill="none" stroke="#c39639" stroke-width="2"/>
  <use href="#bud" transform="translate(56,127) rotate(-5) scale(.93 1.14)"/>
  <use href="#bud" transform="translate(61,145) rotate(-49) scale(1 1.3)"/>
  <use href="#bud" transform="translate(61,146) rotate(25) scale(.9 1.1)"/>
  <use href="#bud" transform="translate(73,166) rotate(-64) scale(1.15 1.42)"/>
  <use href="#bud" transform="translate(73,166) rotate(13) scale(1 1.22)"/>
  <use href="#bud" transform="translate(90,185) rotate(-80) scale(1.13 1.4)"/>
  <use href="#bud" transform="translate(90,185) rotate(-6) scale(1 1.25)"/>
  <use href="#bud" transform="translate(111,199) rotate(-96) scale(1.11 1.39)"/>
  <use href="#bud" transform="translate(112,199) rotate(-20) scale(1 1.18)"/>
  <use href="#bud" transform="translate(133,207) rotate(-107) scale(1 1.26)"/>
  <use href="#bud" transform="translate(134,207) rotate(-36) scale(.9 1.07)"/>
 </g>
 <g id="handle" fill="none" stroke-linecap="round">
  <path d="M123 69C65 45 82 116 135 122" stroke="#ad5403" stroke-width="12"/>
  <path d="M123 66C65 43 82 113 135 119" stroke="url(#rim)" stroke-width="10"/>
  <path d="M119 63C80 49 79 88 111 109" stroke="#fff3ae" stroke-width="2.6"/>
 </g>
 <g id="spark">
<path d="M0-12Q1-1 9 0Q1 1 0 12Q-1 1-9 0Q-1-1 0-12" fill="#fff3a4"/>
</g>
 <radialGradient id="shadow">
<stop stop-color="#001d18" stop-opacity=".75"/>
<stop offset="1" stop-color="#001d18" stop-opacity="0"/>
</radialGradient>
<radialGradient id="halo0">
<stop stop-color="currentColor" stop-opacity=".68"/>
<stop offset="1" stop-color="currentColor" stop-opacity="0"/>
</radialGradient>
</defs>
<ellipse cx="175" cy="226" rx="103" ry="10" fill="url(#shadow)"/>
<g class="laurel">
<use href="#sprig"/>
<use href="#sprig" transform="translate(350 0) scale(-1 1)"/>
</g>
<g class="cup">
<image data-src="/assets/result-v3/trophy.webp" width="222" height="222" x="64" y="13"/>
</g>
<circle class="dust" cx="63.3" cy="185.4" r="1.0" fill="currentColor" style="--t:0.73s;opacity:0.66"/>
<circle class="dust" cx="25.2" cy="71.0" r="1.2" fill="currentColor" style="--t:0.06s;opacity:0.51"/>
<circle class="dust" cx="16.3" cy="127.8" r="1.3" fill="currentColor" style="--t:0.53s;opacity:0.35"/>
<circle class="dust" cx="86.2" cy="149.8" r="1.0" fill="currentColor" style="--t:0.47s;opacity:0.57"/>
<circle class="dust" cx="34.2" cy="142.7" r="1.8" fill="currentColor" style="--t:0.27s;opacity:0.64"/>
<circle class="dust" cx="43.2" cy="117.1" r="1.3" fill="currentColor" style="--t:0.18s;opacity:0.73"/>
<circle class="dust" cx="278.5" cy="99.1" r="1.4" fill="currentColor" style="--t:0.91s;opacity:0.49"/>
<circle class="dust" cx="279.8" cy="182.9" r="1.5" fill="currentColor" style="--t:0.03s;opacity:0.71"/>
<circle class="dust" cx="76.7" cy="37.7" r="1.8" fill="currentColor" style="--t:1.09s;opacity:0.25"/>
<circle class="dust" cx="318.9" cy="33.1" r="1.7" fill="currentColor" style="--t:1.11s;opacity:0.48"/>
<circle class="dust" cx="282.4" cy="106.8" r="0.9" fill="currentColor" style="--t:0.45s;opacity:0.28"/>
<circle class="dust" cx="300.5" cy="102.4" r="0.7" fill="currentColor" style="--t:0.89s;opacity:0.26"/>
<circle class="dust" cx="72.6" cy="82.0" r="1.3" fill="currentColor" style="--t:0.01s;opacity:0.32"/>
<circle class="dust" cx="336.0" cy="129.8" r="1.5" fill="currentColor" style="--t:0.23s;opacity:0.36"/>
<circle class="dust" cx="262.5" cy="158.6" r="1.0" fill="currentColor" style="--t:0.93s;opacity:0.58"/>
<circle class="dust" cx="53.1" cy="44.3" r="1.3" fill="currentColor" style="--t:1.20s;opacity:0.53"/>
<circle class="dust" cx="311.3" cy="67.5" r="0.7" fill="currentColor" style="--t:0.79s;opacity:0.39"/>
<circle class="dust" cx="342.4" cy="182.1" r="1.4" fill="currentColor" style="--t:0.70s;opacity:0.51"/>
<circle class="dust" cx="94.2" cy="28.8" r="0.7" fill="currentColor" style="--t:0.59s;opacity:0.75"/>
<circle class="dust" cx="7.4" cy="148.9" r="1.7" fill="currentColor" style="--t:0.34s;opacity:0.28"/>
<circle class="dust" cx="16.9" cy="28.2" r="1.2" fill="currentColor" style="--t:1.27s;opacity:0.36"/>
<circle class="dust" cx="70.1" cy="124.4" r="1.6" fill="currentColor" style="--t:1.13s;opacity:0.55"/>
<circle class="dust" cx="346.7" cy="184.1" r="0.6" fill="currentColor" style="--t:0.57s;opacity:0.60"/>
<circle class="dust" cx="10.6" cy="111.3" r="1.9" fill="currentColor" style="--t:0.67s;opacity:0.37"/>
<circle class="dust" cx="272.6" cy="99.4" r="1.8" fill="currentColor" style="--t:0.41s;opacity:0.69"/>
<circle class="dust" cx="316.8" cy="57.9" r="0.7" fill="currentColor" style="--t:1.09s;opacity:0.63"/>
<circle class="dust" cx="84.3" cy="39.9" r="1.9" fill="currentColor" style="--t:0.45s;opacity:0.55"/>
<circle class="dust" cx="325.9" cy="63.9" r="0.6" fill="currentColor" style="--t:0.92s;opacity:0.41"/>
<circle class="dust" cx="262.6" cy="158.4" r="1.5" fill="currentColor" style="--t:1.12s;opacity:0.28"/>
<circle class="dust" cx="89.2" cy="35.0" r="0.7" fill="currentColor" style="--t:0.32s;opacity:0.40"/>
<circle class="dust" cx="283.9" cy="145.7" r="1.0" fill="currentColor" style="--t:0.07s;opacity:0.48"/>
<circle class="dust" cx="263.1" cy="34.1" r="1.2" fill="currentColor" style="--t:0.55s;opacity:0.57"/>
<circle class="dust" cx="93.6" cy="195.0" r="0.6" fill="currentColor" style="--t:0.66s;opacity:0.62"/>
<circle class="dust" cx="12.0" cy="44.6" r="0.8" fill="currentColor" style="--t:0.23s;opacity:0.40"/>
<circle class="dust" cx="60.5" cy="107.4" r="1.8" fill="currentColor" style="--t:1.04s;opacity:0.34"/>
<circle class="dust" cx="282.7" cy="56.7" r="1.2" fill="currentColor" style="--t:1.18s;opacity:0.48"/>
<circle class="dust" cx="300.5" cy="41.1" r="1.9" fill="currentColor" style="--t:0.06s;opacity:0.71"/>
<circle class="dust" cx="265.9" cy="33.2" r="1.4" fill="currentColor" style="--t:0.19s;opacity:0.61"/>
<circle class="dust" cx="79.6" cy="76.8" r="1.8" fill="currentColor" style="--t:0.08s;opacity:0.59"/>
<circle class="dust" cx="338.1" cy="107.3" r="0.9" fill="currentColor" style="--t:1.21s;opacity:0.51"/>
<circle class="dust" cx="49.5" cy="30.8" r="1.2" fill="currentColor" style="--t:0.57s;opacity:0.50"/>
<circle class="dust" cx="288.6" cy="66.7" r="1.3" fill="currentColor" style="--t:0.29s;opacity:0.36"/>
<circle class="dust" cx="340.9" cy="171.6" r="1.1" fill="currentColor" style="--t:0.30s;opacity:0.62"/>
<circle class="dust" cx="28.9" cy="140.9" r="1.3" fill="currentColor" style="--t:0.25s;opacity:0.34"/>
<circle class="dust" cx="289.5" cy="76.8" r="0.7" fill="currentColor" style="--t:0.91s;opacity:0.42"/>
<circle class="dust" cx="322.6" cy="52.9" r="0.8" fill="currentColor" style="--t:1.27s;opacity:0.34"/>
<circle class="dust" cx="274.3" cy="61.0" r="1.4" fill="currentColor" style="--t:0.73s;opacity:0.57"/>
<circle class="dust" cx="344.6" cy="162.7" r="1.6" fill="currentColor" style="--t:0.92s;opacity:0.68"/>
<circle class="dust" cx="346.4" cy="60.0" r="1.6" fill="currentColor" style="--t:0.47s;opacity:0.38"/>
<circle class="dust" cx="304.3" cy="51.0" r="1.6" fill="currentColor" style="--t:0.54s;opacity:0.66"/>
<circle class="dust" cx="341.8" cy="129.0" r="1.4" fill="currentColor" style="--t:0.38s;opacity:0.59"/>
<g transform="translate(49 52) scale(0.97)">
<g class="pin" style="--t:0.18s">
<circle r="17" fill="url(#halo0)"/>
<path fill="#ffffff" d="M0-13 Q1-1 10 0Q1 1 0 13 Q-1 1-10 0Q-1-1 0-13"/>
</g>
</g>
<g transform="translate(90 25) scale(0.51)">
<g class="pin" style="--t:0.4s">
<circle r="17" fill="url(#halo0)"/>
<path fill="#ffffff" d="M0-13 Q1-1 10 0Q1 1 0 13 Q-1 1-10 0Q-1-1 0-13"/>
</g>
</g>
<g transform="translate(108 39) scale(1.08)">
<g class="pin" style="--t:0.62s">
<circle r="17" fill="url(#halo0)"/>
<path fill="#ffffff" d="M0-13 Q1-1 10 0Q1 1 0 13 Q-1 1-10 0Q-1-1 0-13"/>
</g>
</g>
<g transform="translate(289 78) scale(1.2)">
<g class="pin" style="--t:0.84s">
<circle r="17" fill="url(#halo0)"/>
<path fill="#ffffff" d="M0-13 Q1-1 10 0Q1 1 0 13 Q-1 1-10 0Q-1-1 0-13"/>
</g>
</g>
<g transform="translate(326 129) scale(0.68)">
<g class="pin" style="--t:1.06s">
<circle r="17" fill="url(#halo0)"/>
<path fill="#ffffff" d="M0-13 Q1-1 10 0Q1 1 0 13 Q-1 1-10 0Q-1-1 0-13"/>
</g>
</g>
<g transform="translate(244 121) scale(0.57)">
<g class="pin" style="--t:1.28s">
<circle r="17" fill="url(#halo0)"/>
<path fill="#ffffff" d="M0-13 Q1-1 10 0Q1 1 0 13 Q-1 1-10 0Q-1-1 0-13"/>
</g>
</g>
<g transform="translate(153 190) scale(0.46)">
<g class="pin" style="--t:1.5s">
<circle r="17" fill="url(#halo0)"/>
<path fill="#ffffff" d="M0-13 Q1-1 10 0Q1 1 0 13 Q-1 1-10 0Q-1-1 0-13"/>
</g>
</g>
</svg>
<svg class="medal" viewBox="0 0 350 248" aria-hidden="true">
<defs>
<radialGradient id="halo1">
<stop stop-color="#a7dcff" stop-opacity=".73"/>
<stop offset="1" stop-color="#8defff" stop-opacity="0"/>
</radialGradient>
<radialGradient id="shadow1">
<stop stop-color="#051835" stop-opacity=".78"/>
<stop offset="1" stop-color="#051835" stop-opacity="0"/>
</radialGradient>
</defs>
<ellipse cx="175" cy="229" rx="76" ry="10" fill="url(#shadow1)"/>
<g class="swing">
<image data-src="/assets/result-v3/medal.webp" x="66" y="14" width="218" height="218"/>
</g>
<circle class="dust" cx="333.7" cy="86.4" r="1.8" fill="currentColor" style="--t:0.91s;opacity:0.63"/>
<circle class="dust" cx="262.8" cy="78.2" r="1.5" fill="currentColor" style="--t:0.11s;opacity:0.30"/>
<circle class="dust" cx="4.9" cy="78.6" r="0.8" fill="currentColor" style="--t:1.28s;opacity:0.40"/>
<circle class="dust" cx="313.4" cy="182.3" r="1.8" fill="currentColor" style="--t:0.91s;opacity:0.67"/>
<circle class="dust" cx="255.5" cy="81.7" r="1.6" fill="currentColor" style="--t:0.57s;opacity:0.75"/>
<circle class="dust" cx="11.2" cy="70.2" r="1.5" fill="currentColor" style="--t:0.61s;opacity:0.37"/>
<circle class="dust" cx="45.9" cy="44.4" r="1.5" fill="currentColor" style="--t:1.17s;opacity:0.74"/>
<circle class="dust" cx="16.5" cy="131.8" r="1.9" fill="currentColor" style="--t:0.65s;opacity:0.70"/>
<circle class="dust" cx="49.1" cy="166.8" r="1.0" fill="currentColor" style="--t:1.13s;opacity:0.63"/>
<circle class="dust" cx="94.4" cy="24.6" r="1.3" fill="currentColor" style="--t:0.54s;opacity:0.75"/>
<circle class="dust" cx="80.1" cy="122.7" r="1.7" fill="currentColor" style="--t:0.34s;opacity:0.66"/>
<circle class="dust" cx="258.1" cy="113.1" r="1.9" fill="currentColor" style="--t:0.10s;opacity:0.35"/>
<circle class="dust" cx="303.6" cy="103.9" r="1.1" fill="currentColor" style="--t:1.08s;opacity:0.47"/>
<circle class="dust" cx="266.1" cy="32.0" r="1.6" fill="currentColor" style="--t:0.09s;opacity:0.58"/>
<circle class="dust" cx="66.7" cy="171.8" r="1.3" fill="currentColor" style="--t:0.90s;opacity:0.70"/>
<circle class="dust" cx="67.3" cy="97.8" r="1.8" fill="currentColor" style="--t:0.15s;opacity:0.27"/>
<circle class="dust" cx="82.8" cy="193.9" r="0.6" fill="currentColor" style="--t:0.91s;opacity:0.68"/>
<circle class="dust" cx="256.5" cy="110.0" r="0.9" fill="currentColor" style="--t:1.19s;opacity:0.76"/>
<circle class="dust" cx="81.3" cy="93.3" r="1.0" fill="currentColor" style="--t:0.20s;opacity:0.68"/>
<circle class="dust" cx="331.0" cy="81.4" r="1.1" fill="currentColor" style="--t:0.06s;opacity:0.51"/>
<circle class="dust" cx="281.2" cy="163.5" r="1.0" fill="currentColor" style="--t:0.50s;opacity:0.66"/>
<circle class="dust" cx="85.9" cy="34.9" r="0.7" fill="currentColor" style="--t:0.83s;opacity:0.69"/>
<circle class="dust" cx="282.1" cy="138.6" r="0.9" fill="currentColor" style="--t:1.03s;opacity:0.67"/>
<circle class="dust" cx="72.1" cy="193.0" r="0.6" fill="currentColor" style="--t:0.74s;opacity:0.32"/>
<circle class="dust" cx="31.0" cy="149.0" r="1.6" fill="currentColor" style="--t:0.97s;opacity:0.52"/>
<circle class="dust" cx="21.1" cy="139.0" r="1.9" fill="currentColor" style="--t:0.64s;opacity:0.63"/>
<circle class="dust" cx="46.7" cy="109.1" r="0.8" fill="currentColor" style="--t:1.24s;opacity:0.40"/>
<circle class="dust" cx="92.2" cy="56.5" r="1.2" fill="currentColor" style="--t:0.94s;opacity:0.47"/>
<circle class="dust" cx="75.1" cy="29.7" r="0.6" fill="currentColor" style="--t:0.26s;opacity:0.27"/>
<circle class="dust" cx="85.1" cy="165.5" r="0.7" fill="currentColor" style="--t:0.96s;opacity:0.74"/>
<circle class="dust" cx="61.8" cy="90.5" r="0.6" fill="currentColor" style="--t:1.24s;opacity:0.70"/>
<circle class="dust" cx="292.4" cy="170.1" r="0.6" fill="currentColor" style="--t:0.63s;opacity:0.39"/>
<circle class="dust" cx="46.6" cy="103.2" r="1.2" fill="currentColor" style="--t:1.24s;opacity:0.69"/>
<circle class="dust" cx="22.2" cy="44.1" r="1.9" fill="currentColor" style="--t:0.88s;opacity:0.51"/>
<circle class="dust" cx="281.7" cy="189.5" r="1.3" fill="currentColor" style="--t:0.74s;opacity:0.61"/>
<circle class="dust" cx="303.6" cy="126.0" r="0.6" fill="currentColor" style="--t:0.29s;opacity:0.43"/>
<circle class="dust" cx="317.2" cy="81.9" r="1.0" fill="currentColor" style="--t:1.22s;opacity:0.66"/>
<g transform="translate(95 49) scale(0.8)">
<g class="pin" style="--t:0.18s">
<circle r="17" fill="url(#halo1)"/>
<path fill="#ffffff" d="M0-13 Q1-1 10 0Q1 1 0 13 Q-1 1-10 0Q-1-1 0-13"/>
</g>
</g>
<g transform="translate(260 93) scale(1.35)">
<g class="pin" style="--t:0.4s">
<circle r="17" fill="url(#halo1)"/>
<path fill="#ffffff" d="M0-13 Q1-1 10 0Q1 1 0 13 Q-1 1-10 0Q-1-1 0-13"/>
</g>
</g>
<g transform="translate(236 135) scale(0.5)">
<g class="pin" style="--t:0.62s">
<circle r="17" fill="url(#halo1)"/>
<path fill="#ffffff" d="M0-13 Q1-1 10 0Q1 1 0 13 Q-1 1-10 0Q-1-1 0-13"/>
</g>
</g>
<g transform="translate(71 137) scale(1.23)">
<g class="pin" style="--t:0.84s">
<circle r="17" fill="url(#halo1)"/>
<path fill="#ffffff" d="M0-13 Q1-1 10 0Q1 1 0 13 Q-1 1-10 0Q-1-1 0-13"/>
</g>
</g>
<g transform="translate(103 176) scale(0.53)">
<g class="pin" style="--t:1.06s">
<circle r="17" fill="url(#halo1)"/>
<path fill="#ffffff" d="M0-13 Q1-1 10 0Q1 1 0 13 Q-1 1-10 0Q-1-1 0-13"/>
</g>
</g>
<g transform="translate(280 162) scale(0.62)">
<g class="pin" style="--t:1.28s">
<circle r="17" fill="url(#halo1)"/>
<path fill="#ffffff" d="M0-13 Q1-1 10 0Q1 1 0 13 Q-1 1-10 0Q-1-1 0-13"/>
</g>
</g>
<g transform="translate(198 30) scale(0.76)">
<g class="pin" style="--t:1.5s">
<circle r="17" fill="url(#halo1)"/>
<path fill="#ffffff" d="M0-13 Q1-1 10 0Q1 1 0 13 Q-1 1-10 0Q-1-1 0-13"/>
</g>
</g>
</svg>
<svg class="broken" viewBox="0 0 350 248" aria-hidden="true">
<defs>
<image id="shield" data-src="/assets/result-v3/badge.webp" x="68" y="2" width="214" height="214"/>
<radialGradient id="halo2">
<stop stop-color="#ffa974" stop-opacity=".67"/>
<stop offset="1" stop-color="#ffa974" stop-opacity="0"/>
</radialGradient>
<radialGradient id="shadow2">
<stop stop-color="#120621" stop-opacity=".9"/>
<stop offset="1" stop-color="#110720" stop-opacity="0"/>
</radialGradient>
<clipPath id="outline">
<path d="M175 20 141 36 100 46 101 94 106 128 120 155 141 177 175 200 209 177 230 155 244 128 249 94 250 46 209 36Z"/>
</clipPath>
<linearGradient id="crackedge">
<stop stop-color="#d88f62"/>
<stop offset=".45" stop-color="#ffdfb6"/>
<stop offset="1" stop-color="#d78853"/>
</linearGradient>
</defs>
<ellipse cx="171" cy="218" rx="128" ry="16" fill="url(#shadow2)"/>
<g class="assembled">
<use href="#shield"/>
<path class="fault" fill="none" stroke-linejoin="round" d="M177 12 166 56 181 64 160 109 186 100 168 146 183 151 166 210" pathLength="100"/>
</g>
<g class="pieces">
<clipPath id="cut0">
<polygon points="65,0 177,0 177,12 166,56 181,64 160,109 186,100 168,146 183,151 151,164 144,150 125,162 114,136 65,144"/>
</clipPath>
<g class="half lhs">
<g clip-path="url(#cut0)">
<use href="#shield"/>
<polygon points="65,0 177,0 177,12 166,56 181,64 160,109 186,100 168,146 183,151 151,164 144,150 125,162 114,136 65,144" stroke="url(#crackedge)" clip-path="url(#outline)" stroke-width="2.25" fill="none"/>
</g>
</g>
<clipPath id="cut1">
<polygon points="177,0 177,12 166,56 181,64 160,109 186,100 168,146 183,151 201,144 203,157 226,137 241,151 284,124 284,0"/>
</clipPath>
<g class="half rhs">
<g clip-path="url(#cut1)">
<use href="#shield"/>
<polygon points="177,0 177,12 166,56 181,64 160,109 186,100 168,146 183,151 201,144 203,157 226,137 241,151 284,124 284,0" stroke="url(#crackedge)" clip-path="url(#outline)" stroke-width="2.25" fill="none"/>
</g>
</g>
<clipPath id="cut2">
<polygon points="65,144 114,136 126,162 104,172"/>
</clipPath>
<g class="shard" data-fx="102.250 153.500 43 212 -143">
<g clip-path="url(#cut2)">
<use href="#shield"/>
<polygon points="65,144 114,136 126,162 104,172" stroke="url(#crackedge)" clip-path="url(#outline)" stroke-width="2.25" fill="none"/>
</g>
</g>
<clipPath id="cut3">
<polygon points="104,172 126,162 133,185"/>
</clipPath>
<g class="shard" data-fx="121.000 173.000 78 226 72">
<g clip-path="url(#cut3)">
<use href="#shield"/>
<polygon points="104,172 126,162 133,185" stroke="url(#crackedge)" clip-path="url(#outline)" stroke-width="2.25" fill="none"/>
</g>
</g>
<clipPath id="cut4">
<polygon points="126,162 144,150 151,164 133,185"/>
</clipPath>
<g class="shard" data-fx="138.500 165.250 105 216 -59">
<g clip-path="url(#cut4)">
<use href="#shield"/>
<polygon points="126,162 144,150 151,164 133,185" stroke="url(#crackedge)" clip-path="url(#outline)" stroke-width="2.25" fill="none"/>
</g>
</g>
<clipPath id="cut5">
<polygon points="133,185 151,164 163,186 164,207"/>
</clipPath>
<g class="shard" data-fx="152.750 185.500 155 220 68">
<g clip-path="url(#cut5)">
<use href="#shield"/>
<polygon points="133,185 151,164 163,186 164,207" stroke="url(#crackedge)" clip-path="url(#outline)" stroke-width="2.25" fill="none"/>
</g>
</g>
<clipPath id="cut6">
<polygon points="151,164 183,151 163,186"/>
</clipPath>
<g class="shard" data-fx="165.667 167.000 124 202 -15">
<g clip-path="url(#cut6)">
<use href="#shield"/>
<polygon points="151,164 183,151 163,186" stroke="url(#crackedge)" clip-path="url(#outline)" stroke-width="2.25" fill="none"/>
</g>
</g>
<clipPath id="cut7">
<polygon points="163,186 183,151 186,172 175,209 164,207"/>
</clipPath>
<g class="shard" data-fx="174.200 185.000 185 224 108">
<g clip-path="url(#cut7)">
<use href="#shield"/>
<polygon points="163,186 183,151 186,172 175,209 164,207" stroke="url(#crackedge)" clip-path="url(#outline)" stroke-width="2.25" fill="none"/>
</g>
</g>
<clipPath id="cut8">
<polygon points="183,151 201,144 203,157 186,172"/>
</clipPath>
<g class="shard" data-fx="193.250 156.000 174 199 -134">
<g clip-path="url(#cut8)">
<use href="#shield"/>
<polygon points="183,151 201,144 203,157 186,172" stroke="url(#crackedge)" clip-path="url(#outline)" stroke-width="2.25" fill="none"/>
</g>
</g>
<clipPath id="cut9">
<polygon points="186,172 203,157 214,194 175,209"/>
</clipPath>
<g class="shard" data-fx="194.500 183.000 204 214 26">
<g clip-path="url(#cut9)">
<use href="#shield"/>
<polygon points="186,172 203,157 214,194 175,209" stroke="url(#crackedge)" clip-path="url(#outline)" stroke-width="2.25" fill="none"/>
</g>
</g>
<clipPath id="cut10">
<polygon points="203,157 226,137 241,151 220,168"/>
</clipPath>
<g class="shard" data-fx="222.500 153.250 236 212 130">
<g clip-path="url(#cut10)">
<use href="#shield"/>
<polygon points="203,157 226,137 241,151 220,168" stroke="url(#crackedge)" clip-path="url(#outline)" stroke-width="2.25" fill="none"/>
</g>
</g>
<clipPath id="cut11">
<polygon points="203,157 220,168 214,194"/>
</clipPath>
<g class="shard" data-fx="212.333 173.000 261 223 35">
<g clip-path="url(#cut11)">
<use href="#shield"/>
<polygon points="203,157 220,168 214,194" stroke="url(#crackedge)" clip-path="url(#outline)" stroke-width="2.25" fill="none"/>
</g>
</g>
<clipPath id="cut12">
<polygon points="241,151 284,124 269,176 220,168"/>
</clipPath>
<g class="shard" data-fx="253.500 154.750 271 210 82">
<g clip-path="url(#cut12)">
<use href="#shield"/>
<polygon points="241,151 284,124 269,176 220,168" stroke="url(#crackedge)" clip-path="url(#outline)" stroke-width="2.25" fill="none"/>
</g>
</g>
<clipPath id="cut13">
<polygon points="220,168 269,176 214,194"/>
</clipPath>
<g class="shard" data-fx="234.333 179.333 215 193 52">
<g clip-path="url(#cut13)">
<use href="#shield"/>
<polygon points="220,168 269,176 214,194" stroke="url(#crackedge)" clip-path="url(#outline)" stroke-width="2.25" fill="none"/>
</g>
</g>
</g>
<circle class="dust" cx="17.9" cy="119.1" r="0.9" fill="currentColor" style="--t:1.31s;opacity:0.67"/>
<circle class="dust" cx="340.2" cy="92.1" r="1.9" fill="currentColor" style="--t:0.97s;opacity:0.52"/>
<circle class="dust" cx="308.9" cy="85.7" r="1.9" fill="currentColor" style="--t:0.53s;opacity:0.75"/>
<circle class="dust" cx="92.4" cy="67.9" r="1.2" fill="currentColor" style="--t:1.08s;opacity:0.32"/>
<circle class="dust" cx="288.8" cy="159.7" r="1.8" fill="currentColor" style="--t:1.01s;opacity:0.32"/>
<circle class="dust" cx="54.7" cy="168.7" r="1.2" fill="currentColor" style="--t:1.20s;opacity:0.75"/>
<circle class="dust" cx="78.9" cy="194.6" r="1.2" fill="currentColor" style="--t:0.02s;opacity:0.45"/>
<circle class="dust" cx="338.9" cy="193.1" r="1.0" fill="currentColor" style="--t:0.64s;opacity:0.74"/>
<circle class="dust" cx="40.8" cy="195.2" r="1.2" fill="currentColor" style="--t:0.68s;opacity:0.46"/>
<circle class="dust" cx="4.6" cy="167.4" r="1.6" fill="currentColor" style="--t:1.32s;opacity:0.72"/>
<circle class="dust" cx="46.8" cy="164.6" r="1.8" fill="currentColor" style="--t:1.10s;opacity:0.67"/>
<circle class="dust" cx="64.9" cy="115.0" r="1.7" fill="currentColor" style="--t:1.14s;opacity:0.44"/>
<circle class="dust" cx="275.7" cy="149.8" r="1.3" fill="currentColor" style="--t:0.28s;opacity:0.75"/>
<circle class="dust" cx="65.3" cy="76.5" r="1.4" fill="currentColor" style="--t:0.59s;opacity:0.33"/>
<circle class="dust" cx="336.6" cy="74.2" r="1.2" fill="currentColor" style="--t:0.19s;opacity:0.57"/>
<circle class="dust" cx="336.4" cy="54.1" r="1.0" fill="currentColor" style="--t:1.16s;opacity:0.62"/>
<circle class="dust" cx="32.7" cy="149.3" r="1.3" fill="currentColor" style="--t:0.66s;opacity:0.74"/>
<circle class="dust" cx="308.3" cy="126.2" r="1.1" fill="currentColor" style="--t:0.59s;opacity:0.43"/>
<g transform="translate(59 129) scale(0.56)">
<g class="pin" style="--t:0.18s">
<circle r="17" fill="url(#halo2)"/>
<path fill="#ffffff" d="M0-13 Q1-1 10 0Q1 1 0 13 Q-1 1-10 0Q-1-1 0-13"/>
</g>
</g>
<g transform="translate(280 70) scale(0.68)">
<g class="pin" style="--t:0.4s">
<circle r="17" fill="url(#halo2)"/>
<path fill="#ffffff" d="M0-13 Q1-1 10 0Q1 1 0 13 Q-1 1-10 0Q-1-1 0-13"/>
</g>
</g>
<g transform="translate(116 184) scale(0.44)">
<g class="pin" style="--t:0.62s">
<circle r="17" fill="url(#halo2)"/>
<path fill="#ffffff" d="M0-13 Q1-1 10 0Q1 1 0 13 Q-1 1-10 0Q-1-1 0-13"/>
</g>
</g>
<g transform="translate(247 173) scale(0.36)">
<g class="pin" style="--t:0.84s">
<circle r="17" fill="url(#halo2)"/>
<path fill="#ffffff" d="M0-13 Q1-1 10 0Q1 1 0 13 Q-1 1-10 0Q-1-1 0-13"/>
</g>
</g>
</svg></div>
<button id="audio" aria-pressed="false" aria-label="Result sound"></button><button id="replay" data-i="play" aria-label="Replay result animation" title="Replay result animation"></button>
</div>
<div id="stats"></div><div id="statInfo" role="status" hidden></div>
</section>
<div id="attempts" hidden></div><div id="note" hidden></div>
<div class="panels">
<section class="card question">
<div class="cardTop"><h2 data-i="grid">Question summary</h2><button id="chart" aria-pressed="false" aria-label="Show answer chart" title="Show answer chart" data-i="pie"></button></div>
<div id="tabs" role="group" aria-label="Filter by answer"></div>
<div id="questionGrid"></div>
<div id="donut" hidden></div>
<div class="hint" id="gridHelp" data-i="pointer">Select a question to see its answer and explanation.</div>
</section>
<section class="card topic"><div class="cardTop"><h2 data-i="bars">Topic breakdown</h2>
<button id="sort" data-i="sort" title="Change topic order">Lowest first</button></div>
<div id="topics"></div></section>
</div>
<section class="card journey"><div class="cardTop"><h2 data-i="flag">Your progress</h2><strong id="next"></strong></div><div id="scale"></div></section>
<section class="card practice">
<div class="cardTop"><h2 data-i="quiz">Practise again</h2><button id="saved">Attempt history <i data-i="arrow"></i></button></div>
<p>Review the questions you missed. Practice does not change your test score.</p>
<div class="practiceBtns"><button data-start="wrong"></button><button data-start="skip"></button><button data-start="both"></button><button id="flash" data-i="book">Flashcards</button></div>
<div id="improvement" hidden></div>
</section>

<div class="panels resource">
<section class="card"><h2 data-i="book">Suggested reading</h2><div id="reading"></div></section>
<section class="card"><h2 data-i="compass">More practice</h2><div id="more"></div></section>
</div>
<div class="account" data-auth-out><div><strong>Keep track of your progress</strong><p>Log in before your next test to save results across devices.</p></div><a href="/login/">Log in</a><a href="/login/">Sign up <i data-i="arrow"></i></a></div>
<div class="account" data-auth-in hidden><div><strong>See all your progress</strong></div><a href="/dashboard/">Open dashboard <i data-i="arrow"></i></a></div>
<div class="bottom"><a data-i="left" id="back"></a><a href="/dashboard/revision/attempt/">View revision history <i data-i="up"></i></a></div>
</div>
<dialog id="viewer" aria-labelledby="dialogTitle"></dialog>
<div id="announce" role="status" class="sr"></div>`;
  const $ = (s) => view.querySelector(s),
    $$ = (s) => [...view.querySelectorAll(s)];
  // Download only the artwork earned by this attempt.
  const artClass = { trophy: 'prize', medal: 'medal', broken: 'broken' }[grade(t.pc).art];
  const image = $('.art .' + artClass + ' image');
  image.setAttribute('href', image.dataset.src);
  const shapes = {
    home: 'M3 10l9-7 9 7v10h-6v-7H9v7H3z',
    book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    quiz: 'M8 5H5v16h14V5h-3 M9 3h6v4H9z M8.5 13l2.5 2.5L16 11',
    dash: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    sound: 'M11 4L6 9H3v6h3l5 5zM15 9q3 3 0 6M18 5q7 7 0 14',
    mute: 'M11 4L6 9H3v6h3l5 5zM16 10l5 5m0-5-5 5',
    sliders: 'M3 7h4m4 0h10M3 17h10m4 0h4 M7 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
    down: 'M6 9l6 6 6-6',
    left: 'M21 12H3m7-7-7 7 7 7',
    arrow: 'M3 12h18m-7-7 7 7-7 7',
    up: 'M6 18 18 6M6 6h12v12',
    download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
    retry: 'M3 11a9 9 0 1 1 2 7M3 4v7h7',
    badge: 'M8 4l4-2 4 2 4 1 1 5 1 3-3 4-2 3-5 1-5-1-2-3-3-4 1-3 1-5zM8 12l3 3 5-6',
    play: 'M3 10a9 9 0 1 1 1 7M3 4v6h6M11 9l4 3-4 3z',
    check: 'M8 12l3 3 5-6',
    cross: 'M9 9l6 6m0-6-6 6',
    minus: 'M8 12h8',
    time: 'M12 7v5l3 2',
    target: 'M15 3a9.5 9.5 0 1 0 6 6M13 7a5 5 0 1 0 4 4M12 12l7-7M16 8V5l4-3v3h3l-4 3z',
    grid: 'M3 3h4v4H3zM10 3h4v4h-4zM17 3h4v4h-4zM3 10h4v4H3zM10 10h4v4h-4zM17 10h4v4h-4zM3 17h4v4H3zM10 17h4v4h-4zM17 17h4v4h-4z',
    bars: 'M4 20v-6h3v6zm7 0V9h3v11zm7 0V4h3v16z',
    sort: 'M3 6h12M3 11h9M3 16h5M18 10v10m-3-3 3 3 3-3',
    pie: 'M10 3a9 9 0 1 0 11 11H10zM14 2v8h8a9 9 0 0 0-8-8Z',
    pointer: 'M6 6l14 6-6 2-2 6zM3 3 2 2M10 4l1-2M4 10l-2 1M15 15l5 5',
    flag: 'M5 22V4q4-3 8-1t8 0v11q-4 2-8 0t-8 1',
    compass: 'M8 16l2-6 6-2-2 6z',
    exit: 'M6 6l12 12M6 18 18 6',
  };
  function icon(k) {
    return (
      '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">' +
      (['check', 'cross', 'minus', 'time', 'compass'].includes(k) ? '<circle cx="12" cy="12" r="9.4"/>' : '') +
      '<path d="' +
      shapes[k] +
      '"/></svg>'
    );
  }
  $$('[data-i]').forEach((e) => e.insertAdjacentHTML('afterbegin', icon(e.dataset.i)));

  const sounds = {
    'low-score': '/assets/audio/quiz/v3/low-score.wav',
    'high-score': '/assets/audio/quiz/v2/03-high-score.wav',
    celebration: '/assets/audio/quiz/v2/06-celebration.wav',
    correct: '/assets/audio/quiz/v2/01-correct.wav',
    incorrect: '/assets/audio/quiz/v2/02-incorrect.wav',
  };
  let filter = 'all',
    ascending = true,
    pie = false,
    audible = true,
    player,
    frame;
  const revisions = options.revisions || [];
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  try {
    audible = localStorage.getItem('ak:result-sound') !== 'off';
  } catch {}
  function topic(q) {
    return (paper.topics && paper.topics[q.topic]) || q.topic || 'General';
  }
  function readMore(q) {
    const target = q.read || (paper.topicRead && paper.topicRead[q.topic]);
    if (!target || !paper.notes || !/^\/(?!\/)/.test(paper.notes)) return '';
    return '<a href="' + esc(paper.notes) + '#' + encodeURIComponent(target) + '">Read the notes →</a>';
  }
  const names = { all: 'All', right: 'Correct', wrong: 'Incorrect', skip: 'Unanswered' };
  const kind = (i) =>
    st.pick[i] === undefined ? 'skip' : st.pick[i] === Q[i].correct_option_id ? 'right' : 'wrong';
  const indices = (by) => Q.map((_, i) => i).filter((i) => by === 'all' || kind(i) === by);
  const duration = (s) => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  function confetti() {
    $('.waves').innerHTML = Array.from(
      { length: 21 },
      (_, i) =>
        '<path d="M-30 ' +
        (127 + i * 7) +
        ' Q120 ' +
        (350 + i * 7) +
        ' 330 ' +
        (261 + i * 6) +
        ' T730 ' +
        (239 + i * 6) +
        ' C940 ' +
        (314 + i * 5) +
        ' 1090 ' +
        (180 - i * 3) +
        ' 1240 ' +
        (20 - i * 7) +
        '" fill="none" stroke="#7bddd1" stroke-width=".9" opacity=".14"/>',
    ).join('');
    $('.sprinkles').innerHTML = [
      [4, 31],
      [18, 14],
      [35, 4],
      [88, 20],
      [93, 40],
      [80, 50],
      [15, 36],
      [67, 80],
      [7, 69],
      [78, 9],
      [28, 62],
      [69, 58],
      [91, 70],
      [24, 22],
      [13, 9],
      [74, 37],
      [2, 52],
      [64, 6],
      [84, 76],
      [38, 76],
    ]
      .map(
        ([x, y], i) =>
          '<i style="left:' +
          x +
          '%;top:' +
          y +
          '%;background:' +
          ['#ffbc40', '#82e3c4', '#fff1a0'][i % 3] +
          ';width:' +
          ((i % 3) + 3) +
          'px;height:' +
          ((i % 7) + 4) +
          'px;transform:rotate(' +
          (31 * i + 20) +
          'deg);animation-delay:' +
          (i % 5) * 0.07 +
          's"></i>',
      )
      .join('');
  }
  function play() {
    player?.pause();
    if (!audible) return;
    const name = grade(t.pc).sound;
    player = new Audio(sounds[name]);
    player.volume = 0.78;
    const cue = player;
    cue.play().catch(() => {
      if (cue === player && audible && player.paused) {
        audible = false;
        audioIcon();
        $('#announce').textContent = 'Select Result sound to play audio.';
      }
    });
  }
  function soundToggle() {
    audible = !audible;
    audioIcon();
    try {
      localStorage.setItem('ak:result-sound', audible ? 'on' : 'off');
    } catch {}
    if (audible) animate(true);
    else player?.pause();
  }
  // Each piece leaves the centre, falls under gravity and loses energy on impact.
  const chips = $$('.shard').map((el, i) => {
    const [x, y, tx, ty, angle] = el.dataset.fx.split(' ').map(Number);
    const dy = ty - y,
      vy = -120 - ((i * 59) % 240),
      gravity = 1580;
    return {
      el,
      x,
      y,
      tx,
      ty,
      dy,
      vy,
      gravity,
      angle,
      delay: ((i * 43) % 140) / 1000,
      land: (Math.sqrt(vy * vy + 2 * gravity * dy) - vy) / gravity,
    };
  });
  function shatter(elapsed) {
    const time = elapsed / 1000;
    const progress = Math.min(1, Math.max(0, (time - 0.47) / 0.34));
    const shift = 1 - Math.pow(1 - progress, 3);
    const show = time >= 0.47;
    $('.pieces').style.visibility = show ? 'visible' : 'hidden';
    $('.assembled').style.visibility = show ? 'hidden' : 'visible';
    $('.fault').style.strokeDashoffset = 100 * (1 - Math.min(1, Math.max(0, (time - 0.17) / 0.3)));
    if (!show) return;
    for (const [n, half] of $$('.half').entries()) {
      const side = n ? 1 : -1;
      half.setAttribute(
        'transform',
        'translate(' +
          side * 17 * shift +
          ' ' +
          (n ? 10 : 5) * shift +
          ') rotate(' +
          side * 7.5 * shift +
          ' 175 104)',
      );
    }
    for (const c of chips) {
      const age = Math.max(0, time - 0.47 - c.delay);
      const f = Math.min(1, age / c.land);
      const spin = Math.min(1, age / (c.land + 0.21));
      const dx = (c.tx - c.x) * (f * 0.89 + 0.11 * spin);
      const after = age - c.land;
      const dy =
        f < 1
          ? c.vy * age + 0.5 * c.gravity * age * age
          : c.dy -
            (after < 0.21
              ? Math.sin((Math.PI * after) / 0.21) * 9
              : after < 0.34
                ? Math.sin((Math.PI * (after - 0.21)) / 0.13) * 2
                : 0);
      c.el.setAttribute(
        'transform',
        'translate(' +
          (c.x + dx) +
          ' ' +
          (c.y + dy) +
          ') scale(' +
          (1 - 0.18 * f) +
          ' ' +
          (1 - 0.44 * f) +
          ') rotate(' +
          spin * c.angle +
          ') translate(' +
          -c.x +
          ' ' +
          -c.y +
          ')',
      );
    }
  }
  const layer = $('.hero');
  layer.addEventListener('pointermove', (ev) => {
    if (reduced.matches || ev.pointerType !== 'mouse') return;
    const r = layer.getBoundingClientRect(),
      u = (ev.clientX - r.left) / r.width,
      v = (ev.clientY - r.top) / r.height;
    layer.style.setProperty('--light-x', 100 * u + '%');
    layer.style.setProperty('--light-y', 100 * v + '%');
    layer.style.setProperty('--roll', (u - 0.5) * 9 + 'deg');
    layer.style.setProperty('--lean', (v - 0.5) * -8 + 'deg');
  });
  layer.addEventListener('pointerleave', () => {
    for (const key of ['--roll', '--lean', '--light-x', '--light-y']) layer.style.removeProperty(key);
  });

  function animate(withSound) {
    const hero = $('.hero'),
      g = grade(t.pc);
    hero.classList.remove('go');
    void hero.offsetWidth;
    hero.classList.add('go');
    hero.dataset.art = g.art;
    const arc = Math.max(0, Math.min(100, t.pc));
    $('#arc').setAttribute('stroke-dasharray', arc + ' ' + (100 - arc));
    $('#arc').style.visibility = arc ? 'visible' : 'hidden';
    cancelAnimationFrame(frame);
    const start = performance.now(),
      goal = t.pc;
    if (withSound) play();
    // Align the fracture with the player's clock during buffering. Continue
    // silently if audio is unavailable, muted or slow to start.
    const cue = withSound && audible && !reduced.matches ? player : null;
    let elapsed = 0,
      previous = start;
    function tick(now) {
      const pct = reduced.matches ? 1 : Math.max(0, Math.min(1, (now - start) / 960));
      $('#score').textContent = (pct === 1 ? goal : Math.round(goal * (1 - (1 - pct) ** 3))) + '%';
      if (g.art === 'broken') {
        if (cue && cue === player && !cue.paused && now - start - elapsed < 1200) {
          elapsed = cue.currentTime * 1000;
        } else {
          elapsed += Math.max(0, now - previous);
        }
        previous = now;
        shatter(reduced.matches ? 2200 : elapsed);
      }
      if (!reduced.matches && (pct < 1 || (g.art === 'broken' && elapsed < 1950)))
        frame = requestAnimationFrame(tick);
    }
    tick(start);
  }

  function render() {
    if (!window.akAdaptiveRelease) $('.bottom a:last-child').remove();
    const back = $('#back');
    back.href = options.back;
    back.append('Back to ' + options.backLabel);
    $('.meta').innerHTML = options.labels.filter(Boolean).map(esc).join('<i></i>');
    $('.cbt-who').textContent = options.name;
    if (options.practiceRound || (account && options.title === 'Revision result'))
      $('.eyebrow').childNodes[1].textContent = ' Revision completed · ';
    $('#score').classList.toggle('long', String(t.pc).length > 4);
    $('.score').classList.toggle('fraction', String(t.pc).includes('.'));
    const g = grade(t.pc),
      next = [75, 90, 100].find((x) => x > t.pc);
    $('#marks').textContent = t.net + ' / ' + Q.length + ' marks';
    $('.score').classList.toggle('full', t.pc === 100);
    $('#heading').textContent = g.name + (t.pc > 45 ? '!' : '');
    const gap = next
      ? +((t.neg ? (next * Q.length) / 100 : Math.ceil((next * Q.length) / 100)) - t.net).toFixed(2)
      : 0;
    const target = Math.floor((t.pc <= 45 ? 0.45 : 0.6) * Q.length) + 1;
    const needed = +(target - t.net).toFixed(2);
    $('#feedback').innerHTML = !t.answered
      ? 'Start with a few questions and read the explanations.'
      : t.pc <= 45
        ? 'Start with one topic. Review the questions you missed.'
        : t.pc <= 60 && t.neg
          ? 'Keep going. Aim for a score above 60%.'
          : t.pc <= 60
            ? '<b>' + needed + ' more mark' + (needed === 1 ? '' : 's') + '</b> for a score above 60%.'
            : !next
              ? 'Every answer was correct. Ready for another set?'
              : (gap <= 5 ? 'Just ' : '') +
                '<b>' +
                gap +
                ' more mark' +
                (gap === 1 ? '' : 's') +
                '</b> to reach ' +
                (gap + t.net > (next * Q.length) / 100 ? 'at least ' : '') +
                next +
                '%.';
    $('#next').textContent =
      t.pc <= 45
        ? 'Next goal · Above 45%'
        : t.pc <= 60
          ? 'Next goal · Above 60%'
          : next
            ? 'Next goal · ' + next + '%'
            : '100% · All milestones reached';
    $('#missed').hidden = !t.wrong && !t.skipped;
    $('#missed').textContent = t.wrong
      ? 'Review ' + t.wrong + ' mistake' + (t.wrong === 1 ? '' : 's')
      : 'Review unanswered';
    const used = Math.max(1, Math.round((st.endedAt - st.startedAt) / 1000)) || 0;
    const stats = [
      ['right', 'check', t.right, 'Correct'],
      ['wrong', 'cross', t.wrong, 'Incorrect'],
      ['skip', 'minus', t.skipped, 'Unanswered'],
      [
        'acc',
        'target',
        t.answered ? t.acc + '%' : '—',
        'Accuracy',
        t.right + ' correct out of ' + t.answered + ' answered',
      ],
      [
        'time',
        'time',
        used ? duration(used) : '—',
        'Time taken',
        clock(used) + ' of ' + clock(Math.round((st.endsAt - st.startedAt) / 1000)),
      ],
    ];
    $('#statInfo').hidden = true;
    $('#stats').innerHTML = stats
      .map(
        ([k, ic, v, n, h]) =>
          '<button data-stat="' +
          k +
          '" style="--delay:' +
          stats.findIndex((x) => x[0] === k) * 0.08 +
          's" class="stat ' +
          k +
          'Stat" aria-controls="statInfo" aria-expanded="false" title="Details · ' +
          (h || n) +
          '"><i>' +
          icon(ic) +
          '</i><span><b>' +
          v +
          '</b><small>' +
          n +
          '</small></span></button>',
      )
      .join('');
    $('#note').hidden = !t.neg;
    $('#note').textContent = t.neg
      ? t.right +
        ' correct − ' +
        t.lost +
        ' penalty (' +
        t.wrong +
        ' incorrect × ' +
        t.neg +
        ')' +
        (t.lost > t.right ? ' · Minimum score 0' : '') +
        ' = ' +
        t.net +
        ' marks.'
      : '';

    if (account && !options.detailed) {
      $('h1').textContent = options.title;
      $('#marks').textContent = t.net + ' / ' + options.max + ' marks';
      $('#feedback').textContent = 'Result saved to your account.';
      $('#note').hidden = true;
      $('#missed').hidden = true;
      $('.actions').remove();
      $$('.panels,.practice,.bottom').forEach((el) => el.remove());
      $('#all').onclick = options.review;
      $('#all').textContent = 'Review answers';
      if (options.notebookReturn) {
        const link = document.createElement('a');
        link.id = 'notebookReturn';
        link.href = options.back;
        link.textContent = 'Back to Mistake Notebook';
        $('.heroActions').classList.add('notebookActions');
        $('.heroActions').prepend(link);
      }
    } else {
      $('#attempts').hidden = !past.banner;
      $('#attempts').innerHTML = past.banner;
      const links = document.createElement('div');
      links.innerHTML = options.suggestions;
      const groups = links.querySelectorAll('section');
      [$('#reading'), $('#more')].forEach((dest, i) => {
        const items = groups[i]?.querySelectorAll('a') || [];
        dest.parentElement.hidden = !items.length;
        for (const a of items) {
          a.insertAdjacentHTML('beforeend', icon('up'));
          dest.append(a);
        }
      });
      if ($('#reading').parentElement.hidden) $('.resource').style.gridTemplateColumns = '1fr';
      if (!t.topics.length || (t.topics.length === 1 && t.topics[0].key === 'other')) {
        $('.topic').hidden = true;
        $('.panels').style.gridTemplateColumns = '1fr';
      }
      $('#flash').disabled = !t.wrong;
      $$('[data-start]').forEach((b) => {
        const k = b.dataset.start,
          n = practice ? practice[k].length : k === 'both' ? t.wrong + t.skipped : indices(k).length;
        b.disabled = !n;
        b.textContent = { wrong: 'Incorrect', skip: 'Unanswered', both: 'Both' }[k] + ' (' + n + ')';
      });
      $('#improvement').hidden = true;

      drawGrid();
      drawTopics();
      if (options.detailed) {
        $('#marks').textContent = t.net + ' / ' + options.max + ' marks';
        $('#feedback').textContent = 'Result saved to your account.';
        $('#all').onclick = () => review(indices('all'));
        $('#missed').onclick = () => review(indices(t.wrong ? 'wrong' : 'skip'));
        $('#saved').onclick = options.history;
        // Saved revision is created by the account controller, never scored locally.
        $$('[data-start]').forEach(button => button.remove());
      }
    }
    if (options.practiceRound && (!account || options.detailed)) {
      $('h1').textContent = 'Practice result';
      $('#retry').remove();
      $('.resource').remove();
      $('.bottom').remove();
      $('#all').onclick = () => review(indices('all'));
      $('#missed').onclick = () => review(indices(t.wrong ? 'wrong' : 'skip'));
      if (!account) {
        $('#saved').textContent = 'Original result';
        $('#saved').onclick = options.original;
        const { wrong, skip, both } = practice;
        $$('[data-start]').forEach(b => {
          const k = b.dataset.start;
          if (!practice[k].length || (k === 'both' && (!wrong.length || !skip.length))) b.remove();
          else if (k === 'wrong') b.textContent = 'Practise wrong questions (' + wrong.length + ')';
          else if (k === 'skip') b.textContent = 'Practise unanswered (' + skip.length + ')';
        });
        if (!t.wrong) $('#flash').remove();
        $('.practice p').textContent = both.length
          ? 'Still to practise in this test · ' + wrong.length + ' incorrect · ' + skip.length + ' unanswered'
          : 'All questions correct. Practice complete.';
        if (both.length && t.pc === 100) $('#feedback').textContent = 'You got this round right. Keep going with the remaining questions.';
      }
    }
    $('#scale').innerHTML =
      '<div class="track"><i style="width:' +
      Math.max(0, t.pc) +
      '%"></i></div>' +
      [0, 45, 60, 100]
        .map((n) => '<div class="tick" style="left:' + n + '%"><i></i><b>' + n + '%</b></div>')
        .join('') +
      '<i class="you" style="left:' +
      Math.max(0, t.pc) +
      '%"></i><div class="scaleWords"><span>Very Poor</span><span>Good work</span><span>Outstanding work</span></div>';

    animate(fresh);
  }
  function drawTopics() {
    $('#sort').innerHTML = icon('sort') + (ascending ? 'Lowest first' : 'Highest first');
    $('#topics').innerHTML = (ascending ? t.topics : [...t.topics].reverse())
      .map((o) => {
        const c = o.right / o.total > 0.6 ? '#15a67f' : o.right / o.total > 0.45 ? '#f3b442' : '#e67863';
        return (
          '<button class="topicRow" data-topic="' +
          esc(o.key) +
          '" title="Review ' +
          esc(o.name) +
          ' · ' +
          o.pc +
          '%"><span>' +
          esc(o.name) +
          '</span><b>' +
          o.right +
          '<span> / ' +
          o.total +
          '</span></b><span class="track"><i style="width:' +
          o.pc +
          '%;--bar:' +
          c +
          '"></i></span></button>'
        );
      })
      .join('');
  }
  function drawGrid() {
    const keys = Object.keys(names);
    $('#tabs').innerHTML = keys
      .map(
        (k) =>
          '<button data-filter="' +
          k +
          '" aria-pressed="' +
          (!pie && k === filter) +
          '" ' +
          (indices(k).length ? '' : 'disabled') +
          '>' +
          (k === 'all' ? '' : '<i class="dot ' + k + '"></i>') +
          names[k] +
          ' ' +
          indices(k).length +
          '</button>',
      )
      .join('');
    $('#questionGrid').hidden = pie;
    $('#donut').hidden = !pie;
    $('#chart').setAttribute('aria-pressed', pie);
    $('#chart').title = pie ? 'Show question numbers' : 'Show answer chart';
    $('#chart').setAttribute('aria-label', $('#chart').title);
    $('#chart').innerHTML = icon(pie ? 'grid' : 'pie');
    $('#gridHelp').innerHTML =
      icon('pointer') +
      (pie
        ? 'Select a category to see its questions.'
        : 'Select a question to see its answer and explanation.');
    if (pie) {
      const deg = 360 / Q.length;
      $('#donut').innerHTML =
        '<div style="background:conic-gradient(#16a474 0 ' +
        deg * t.right +
        'deg,#eb7168 0 ' +
        deg * t.answered +
        'deg,#b2becd 0)"><span><b>' +
        Q.length +
        '</b>questions</span></div><div>' +
        keys
          .slice(1)
          .map(
            (k) =>
              '<button data-filter="' +
              k +
              '" ' +
              (indices(k).length ? '' : 'disabled') +
              '><i class="dot ' +
              k +
              '"></i>' +
              names[k] +
              ' · ' +
              Math.round((100 * indices(k).length) / Q.length) +
              '%</button>',
          )
          .join('') +
        '</div>';
      return;
    }
    $('#questionGrid').innerHTML = indices(filter)
      .map(
        (i) =>
          '<button style="--delay:' +
          ((i % 10) * 0.018 + Math.floor(i / 10) * 0.03) +
          's" class="cell ' +
          kind(i) +
          '" data-q="' +
          i +
          '" aria-label="Question ' +
          (i + 1) +
          ', ' +
          names[kind(i)] +
          '" title="' +
          esc(topic(Q[i])) +
          ' · ' +
          names[kind(i)] +
          '">' +
          (i + 1) +
          '</button>',
      )
      .join('');
  }
  const dialog = $('#viewer');
  let seq,
    index = 0,
    practising = null,
    flashing = false;
  dialog.addEventListener('close', () => {
    host.removeAttribute('data-open');
    practising = null;
    flashing = false;
  });

  function modal(title, content, foot, top = '') {
    host.setAttribute('data-open', '');
    dialog.innerHTML =
      '<div class="head"><h2 id="dialogTitle" tabindex="-1">' +
      esc(title) +
      '</h2>' +
      top +
      '<button class="exit" aria-label="Close">' +
      icon('exit') +
      '</button></div><div class="content">' +
      content +
      '</div><div class="foot">' +
      foot +
      '</div>';
    if (!dialog.open) dialog.showModal();
    $('#dialogTitle').focus({ preventScroll: true });
  }
  function review(list, at = 0, show = false, flash = false) {
    flashing = flash;
    seq = list;
    index = at;
    const i = list[at],
      q = Q[i],
      k = kind(i);
    let body =
      '<div class="state ' +
      k +
      '">' +
      names[k] +
      '</div> &nbsp; ' +
      esc(topic(q)) +
      options.passage(q) +
      '<h3>' +
      esc(q.question) +
      '</h3>' +
      options.note(q);
    const top = flash
      ? '<p class="hint">Flashcards · Recall the answer before revealing it.</p>'
      : '<div class="reviewFilters">' +
        Object.keys(names)
          .map(
            (k) =>
              '<button data-review="' +
              k +
              '" aria-pressed="' +
              (indices(k).join() === list.join()) +
              '" ' +
              (!indices(k).length ? 'disabled' : '') +
              '>' +
              names[k] +
              ' ' +
              indices(k).length +
              '</button>',
          )
          .join('') +
        '</div>';
    body = top + body;
    if (flash && !show) body += '<button id="reveal">Show the answer</button>';
    else {
      body += q.options
        .map((x, n) => {
          const correct = q.correct_option_id === n,
            chosen = st.pick[i] === n;
          return (
            '<div class="opt ' +
            (correct ? 'right' : chosen ? 'wrong' : '') +
            '"><b>' +
            String.fromCharCode(65 + n) +
            '.</b><span>' +
            esc(x) +
            '</span><small>' +
            (correct ? (chosen ? 'Your answer ✓' : 'Correct answer') : chosen ? 'Your answer' : '') +
            '</small></div>'
          );
        })
        .join('');
      body +=
        '<div class="explain"><strong>Explanation</strong><p>' +
        esc(q.explanation || 'No explanation provided.') +
        '</p>' +
        readMore(q) +
        '</div>';
      if (!flash && t.wrong)
        body += '<button class="revlink" id="startCards">Flashcards · ' + t.wrong + ' incorrect</button>';
    }
    modal(
      'Question ' + (i + 1),
      body,
      '<button class="control" id="prev" ' +
        (!at ? 'disabled' : '') +
        '>Previous</button><span>' +
        (at + 1) +
        ' of ' +
        list.length +
        '</span><button class="control primary" id="nextQ">' +
        (at + 1 === list.length ? 'Done' : 'Next question') +
        '</button>',
    );
  }

  function leave() {
    dialog.close();
  }
  dialog.oncancel = (e) => {
    e.preventDefault();
    leave();
  };
  dialog.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) {
      if (e.target === dialog) {
        const r = dialog.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) leave();
      }
      return;
    }
    const id = b.id;
    if (b.classList.contains('exit') || id === 'cancel') return leave();
    if (practising) return doPractice(b);
    if (id === 'startCards') return review(indices('wrong'), 0, false, true);
    if (id === 'reveal') return review(seq, index, true, true);
    if (b.dataset.review) return review(indices(b.dataset.review));
    if (id === 'prev') review(seq, index - 1, false, flashing);
    if (id === 'nextQ') {
      if (index + 1 === seq.length) dialog.close();
      else review(seq, index + 1, false, flashing);
    }
  };
  $('#audio').onclick = soundToggle;

  function audioIcon() {
    const a = $('#audio');
    a.innerHTML = icon(audible ? 'sound' : 'mute');
    a.setAttribute('aria-pressed', audible);
    a.title = audible ? 'Mute result sound' : 'Play result sound and enable audio';
  }
  audioIcon();
  $('#replay').onclick = () => animate(true);
  $('#all').onclick = () => options.review();
  $('#missed').onclick = () => (t.wrong ? options.review(true) : review(indices('skip')));
  $('#retry').onclick = options.retry;
  $('#pdf').onclick = options.pdf;
  $('#sort').onclick = () => {
    ascending = !ascending;
    drawTopics();
  };
  $('#chart').onclick = () => {
    pie = !pie;
    filter = 'all';
    drawGrid();
  };
  $('.question').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.q !== undefined) {
      const list = indices(filter);
      review(list, list.indexOf(+b.dataset.q));
    }
    if (b.dataset.filter) {
      filter = b.dataset.filter;
      pie = false;
      drawGrid();
      $('#tabs [aria-pressed=true]').focus({ preventScroll: true });
      $('#announce').textContent = indices(filter).length + ' questions. ' + names[filter];
    }
  });
  $('#stats').onclick = (e) => {
    const tile = e.target.closest('[data-stat]');
    if (!tile) return;
    const k = tile.dataset.stat,
      info = $('#statInfo');
    const opening = tile.getAttribute('aria-expanded') === 'false';
    $$('.stat').forEach((o) => o.setAttribute('aria-expanded', o === tile && opening));
    info.hidden = !opening;
    if (!opening) return;
    const used = Math.max(1, Math.round((st.endedAt - st.startedAt) / 1000)) || 0;
    const msg = {
      right: t.right + ' correct out of ' + Q.length + ' questions. Each correct answer earns one mark.',
      wrong:
        t.wrong +
        ' incorrect out of ' +
        Q.length +
        ' questions. ' +
        (t.neg ? 'You lost ' + t.lost + ' marks.' : 'No marks were deducted.'),
      skip: t.skipped + ' unanswered out of ' + Q.length + ' questions. No marks were deducted.',
      acc: t.answered
        ? t.right +
          ' correct ÷ ' +
          t.answered +
          ' answered = ' +
          t.acc +
          '% accuracy. Unanswered questions are excluded.'
        : 'Accuracy is available once you answer a question.',
      time:
        clock(used).trim() +
        ' used out of ' +
        clock(Math.round((st.endsAt - st.startedAt) / 1000)).trim() +
        '.',
    };
    info.textContent =
      account && names[k]
        ? { right: t.right, wrong: t.wrong, skip: t.skipped }[k] +
          ' ' +
          names[k].toLowerCase() +
          ' out of ' +
          Q.length +
          ' questions.'
        : msg[k];
    if ((!account || options.detailed) && names[k] && indices(k).length) {
      const link = document.createElement('button');
      link.textContent = 'Review ' + names[k].toLowerCase() + ' →';
      link.onclick = () => review(indices(k));
      info.append(link);
    }
  };
  $('#topics').onclick = (e) => {
    const b = e.target.closest('[data-topic]');
    if (b) review(indices('all').filter((i) => (Q[i].topic || 'other') === b.dataset.topic));
  };
  $('#flash').onclick = () => review(indices('wrong'), 0, false, true);
  function practiceCard() {
    if (options.checkpoint?.(practising) === false) return;
    const { ids, pos, pick } = practising,
      i = ids[pos],
      q = practiceQuestions[i],
      shown = pick[i] !== undefined;
    const body =
      '<div class="hint">Question ' +
      (i + 1) +
      ' · ' +
      esc(topic(q)) +
      '</div>' +
      options.passage(q) +
      '<h3>' +
      esc(q.question) +
      '</h3>' +
      options.note(q) +
      q.options
        .map((o, n) => {
          const correct = q.correct_option_id === n,
            chosen = pick[i] === n;
          return (
            '<button data-opt="' +
            n +
            '" class="opt ' +
            (shown ? (correct ? 'right' : chosen ? 'wrong' : '') : '') +
            '" ' +
            (shown ? 'aria-disabled="true"' : '') +
            '><b>' +
            String.fromCharCode(65 + n) +
            '.</b><span>' +
            esc(o) +
            '</span><small>' +
            (shown ? (correct ? (chosen ? 'Correct ✓' : 'Correct answer') : chosen ? 'Your answer' : '') : '') +
            '</small></button>'
          );
        })
        .join('') +
      (shown
        ? '<div class="explain"><strong>Explanation</strong><p>' +
          esc(q.explanation || 'No explanation provided.') +
          '</p>' +
          readMore(q) +
          '</div>'
        : '');
    modal(
      'Revision · ' + (pos + 1) + ' of ' + ids.length,
      body,
      '<button id="practicePrev" class="control" ' +
        (!pos ? 'disabled' : '') +
        '>Previous</button><button id="practiceNext" class="control primary" ' +
        (!shown ? 'disabled' : '') +
        '>' +
        (pos + 1 === ids.length ? 'Submit practice' : 'Next') +
        '</button>',
    );
  }
  function doPractice(b) {
    const { ids, pos, pick } = practising,
      i = ids[pos];
    if (b.dataset.opt !== undefined && pick[i] === undefined) {
      pick[i] = +b.dataset.opt;
      if (audible) {
        player?.pause();
        player = new Audio(sounds[practiceQuestions[i].correct_option_id === pick[i] ? 'correct' : 'incorrect']);
        player.volume = 0.72;
        player.play().catch(() => {});
      }
      practiceCard();
    } else if (b.id === 'practicePrev') {
      practising.pos--;
      practiceCard();
    } else if (b.id === 'practiceNext') {
      if (pos < ids.length - 1) {
        practising.pos++;
        practiceCard();
        return;
      }
      const answers = {};
      ids.forEach((id, i) => { answers[i] = pick[id]; });
      const startedAt = practising.startedAt;
      practising = null;
      leave();
      player?.pause();
      options.finishPractice(ids.map(id => practiceQuestions[id]), answers, startedAt);
    }
  }
  $$('[data-start]').forEach(
    (btn) =>
      (btn.onclick = () => {
        const k = btn.dataset.start;
        practising = practice.round || {
          startedAt: Date.now(),
          ids: practice[k],
          pick: {},
          pos: 0,
        };
        practiceCard();
      }),
  );

  $('#saved').onclick = () => {
    const attempts = past.entries || [];
    const tests = attempts
      .map(
        (a) =>
          '<p>' +
          esc(new Date(a.at).toLocaleString()) +
          ' · ' +
          esc(a.score) +
          ' / ' +
          esc(a.total) +
          ' correct</p>',
      )
      .join('');
    modal(
      'Attempt history',
      '<p>Test scores in this browser for this set and level.</p>' +
        (tests || '<p>No local scores for this test.</p>') +
        '<h3>Revision on this page</h3>' +
        (revisions.map((r) => '<p>' + esc(r.msg) + '</p>').join('') || '<p>No completed revisions yet.</p>') +
        '<a class="revlink" href="/dashboard/">Open dashboard ↗</a>',
      '<button class="control" id="cancel">Back to result</button>',
    );
  };
  const entrance = new IntersectionObserver(
    (items) =>
      items.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('inview');
          entrance.unobserve(e.target);
        }
      }),
    { threshold: 0.035 },
  );
  $$('.card,.account').forEach((el) => entrance.observe(el));
  confetti();
  for (let i = 0; i < 38; i++) {
    const f = document.createElement('i'),
      x = (i % 2 ? 1 : -1) * (72 + Math.sin(i * 3.72) * 66);
    f.className = 'flare';
    f.style.cssText =
      '--dx:' +
      x +
      'px;--dy:' +
      (-34 - ((i * 11) % 100)) +
      'px;--end:' +
      x * 1.4 +
      'px;--delay:' +
      (0.52 + (i % 6) * 0.038) +
      's;background:' +
      ['#ffbb40', '#86f6be', '#ffdd9d', '#fff5b7', '#fc8b64'][i % 5];
    $('.art').append(f);
  }

  render();
  if (options.resumePractice) {
    practising=options.resumePractice;
    queueMicrotask(practiceCard);
  }
  return view;
};

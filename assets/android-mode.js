/* Play Store presentation only. Chrome sends the launching Android package as
 * the referrer. A PWA's display-mode, Android user agent, installed-app list,
 * URL parameter, shared localStorage or cookie is NOT an app identity.
 * Keep the identity in this tab's sessionStorage for internal navigation and
 * OAuth returns; a separate browser/PWA tab retains its normal presentation.
 * This is a visual preference, never an access/payment/security check.
 */
(function () {
  'use strict';
  var key = 'ak:android-package';
  var pkg = 'com.akexplained.app';
  var launched = false;
  try {
    var ref = new URL(document.referrer);
    launched = ref.protocol === 'android-app:' && ref.hostname === pkg && !ref.port && !ref.username && !ref.password;
  } catch (e) { /* Empty or malformed referrer: never guess from the device. */ }
  var remembered = false;
  try {
    if (launched) sessionStorage.setItem(key, pkg);
    remembered = sessionStorage.getItem(key) === pkg;
  } catch (e) { /* Storage blocked: the launching page still works. */ }
  if (launched || remembered) document.documentElement.classList.add('ak-android');
})();

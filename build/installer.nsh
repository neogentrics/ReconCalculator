; Extra installer steps (electron-builder includes this file into the NSIS installer).
;
; RT Calculator was called Recon Calculator before 1.1.0. It has its own app id and its own install folder, so it installs
; as a new app and does not replace the old one. The first screen says so, so that nobody finds two copies by surprise.
; (The old app is left alone: Windows lists it under its old name, and uninstalling it keeps its history and settings,
; which RT Calculator copies once, offline, the first time it starts.)
!macro customWelcomePage
  !define MUI_WELCOMEPAGE_TITLE "Install RT Calculator"
  ; Short on purpose: the text box on this page is about six lines tall, and the warning comes first.
  !define MUI_WELCOMEPAGE_TEXT "RT Calculator was called Recon Calculator before 1.1.0. If Recon Calculator is installed, uninstall it first (Settings, Apps): RT Calculator installs in a new folder and does not replace it.$\r$\n$\r$\nYour history and settings are copied once, offline, when RT Calculator first starts."
  !insertmacro MUI_PAGE_WELCOME
!macroend

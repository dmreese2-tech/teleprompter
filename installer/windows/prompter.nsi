; Upstage Prompter: Windows installer (NSIS 3)
; Build on any computer with NSIS: run installer/build.sh, which stages the
; files and calls makensis with STAGE pointing at them.

Unicode true
ManifestDPIAware true
!include "MUI2.nsh"
!include "LogicLib.nsh"

!ifndef VERSION
  !define VERSION "1.1.0"
!endif
!ifndef STAGE
  !define STAGE "stage"
!endif
!ifndef OUTFILE
  !define OUTFILE "Upstage-Prompter-Setup-${VERSION}.exe"
!endif

!define APP     "Upstage Prompter"
!define EXE     "UpstagePrompter.exe"
!define UNINST  "Software\Microsoft\Windows\CurrentVersion\Uninstall\UpstagePrompter"
!define RUNKEY  "Software\Microsoft\Windows\CurrentVersion\Run"
!define FWRULE  "Upstage Prompter"

Name "${APP}"
OutFile "${OUTFILE}"
; Installs for the person signed in, so it needs no administrator rights.
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\Programs\${APP}"
InstallDirRegKey HKCU "Software\Upstage Systems\Prompter" "InstallDir"
SetCompressor /SOLID lzma
BrandingText "Upstage Systems"

VIProductVersion "${VERSION}.0"
VIAddVersionKey "ProductName" "${APP}"
VIAddVersionKey "CompanyName" "Upstage Systems"
VIAddVersionKey "FileDescription" "${APP} setup"
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "ProductVersion" "${VERSION}"
VIAddVersionKey "LegalCopyright" "Upstage Systems"

!define MUI_ICON "tray\icon.ico"
!define MUI_UNICON "tray\icon.ico"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "Install ${APP}"
!define MUI_WELCOMEPAGE_TEXT "This puts the Prompter server on this computer, so an iPad and a phone on the same Wi-Fi can run the teleprompter with no internet.$\r$\n$\r$\nIt runs quietly with an icon by the clock. Click the icon for the iPad address.$\r$\n$\r$\nIf the server is already running, setup stops it first."
!define MUI_COMPONENTSPAGE_SMALLDESC
!define MUI_FINISHPAGE_RUN "$INSTDIR\${EXE}"
!define MUI_FINISHPAGE_RUN_TEXT "Start ${APP} now"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

Function StopRunning
  ${If} ${FileExists} "$INSTDIR\${EXE}"
    DetailPrint "Stopping the Prompter server if it's running"
    nsExec::Exec '"$INSTDIR\${EXE}" --stop'
    Pop $0
    Sleep 800
  ${EndIf}
FunctionEnd

Section "${APP} (required)" SecMain
  SectionIn RO
  SetOutPath "$INSTDIR"
  Call StopRunning
  ; Replace the app files cleanly on an update; scripts and settings live
  ; in your AppData folder and are kept.
  RMDir /r "$INSTDIR\app"
  File "${STAGE}\${EXE}"
  SetOutPath "$INSTDIR\runtime"
  File "${STAGE}\runtime\node.exe"
  File "${STAGE}\runtime\NODE-LICENSE.txt"
  SetOutPath "$INSTDIR\app"
  File /r "${STAGE}\app\*.*"
  SetOutPath "$INSTDIR"

  WriteUninstaller "$INSTDIR\Uninstall.exe"
  WriteRegStr HKCU "Software\Upstage Systems\Prompter" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "${UNINST}" "DisplayName" "${APP}"
  WriteRegStr HKCU "${UNINST}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UNINST}" "Publisher" "Upstage Systems"
  WriteRegStr HKCU "${UNINST}" "DisplayIcon" "$INSTDIR\${EXE}"
  WriteRegStr HKCU "${UNINST}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNINST}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegStr HKCU "${UNINST}" "QuietUninstallString" '"$INSTDIR\Uninstall.exe" /S'
  WriteRegDWORD HKCU "${UNINST}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINST}" "NoRepair" 1

  CreateDirectory "$SMPROGRAMS\${APP}"
  CreateShortcut "$SMPROGRAMS\${APP}\Start ${APP}.lnk" "$INSTDIR\${EXE}" "" "$INSTDIR\${EXE}" 0
  CreateShortcut "$SMPROGRAMS\${APP}\Stop ${APP}.lnk" "$INSTDIR\${EXE}" "--stop" "$INSTDIR\${EXE}" 0
  CreateShortcut "$SMPROGRAMS\${APP}\Uninstall ${APP}.lnk" "$INSTDIR\Uninstall.exe"

  ; Check ports against other Upstage apps and record the ones the
  ; Prompter will use, so later apps stay off them.
  DetailPrint "Checking ports against other Upstage apps"
  nsExec::ExecToStack '"$INSTDIR\runtime\node.exe" "$INSTDIR\app\server\prompter-server.js" --check-ports --register'
  Pop $0
  Pop $1
  DetailPrint "$1"
  Push $1
  Push "Note:"
  Call StrContains
  Pop $3
  ${If} $3 != ""
    MessageBox MB_ICONINFORMATION|MB_OK "Ports$\r$\n$\r$\n$1$\r$\nThe Prompter picked free ports, and the server page shows the address to use." /SD IDOK
  ${EndIf}
SectionEnd

Section "Desktop shortcuts to start and stop it" SecDesktop
  CreateShortcut "$DESKTOP\Start ${APP}.lnk" "$INSTDIR\${EXE}" "" "$INSTDIR\${EXE}" 0
  CreateShortcut "$DESKTOP\Stop ${APP}.lnk" "$INSTDIR\${EXE}" "--stop" "$INSTDIR\${EXE}" 0
SectionEnd

Section "Start when I sign in to Windows" SecStartup
  WriteRegStr HKCU "${RUNKEY}" "${APP}" '"$INSTDIR\${EXE}" --quiet'
SectionEnd

Section "Let iPads and phones reach it (Windows Firewall)" SecFirewall
  ; This one step needs administrator rights, so Windows asks once.
  DetailPrint "Adding a Windows Firewall rule for private networks"
  ExecShellWait "runas" "$SYSDIR\cmd.exe" '/c netsh advfirewall firewall delete rule name="${FWRULE}" & netsh advfirewall firewall add rule name="${FWRULE}" dir=in action=allow program="$INSTDIR\runtime\node.exe" profile=private,domain enable=yes' SW_HIDE
  WriteRegDWORD HKCU "Software\Upstage Systems\Prompter" "FirewallRule" 1
SectionEnd

LangString DESC_Main ${LANG_ENGLISH} "The Prompter server, the pages for the iPad and phone, and the icon by the clock."
LangString DESC_Desktop ${LANG_ENGLISH} "Start and Stop icons on the desktop."
LangString DESC_Startup ${LANG_ENGLISH} "Start the server quietly each time you sign in, so it's ready at the booth."
LangString DESC_Firewall ${LANG_ENGLISH} "Allow the iPad and phone to connect on private and work networks. Windows asks for administrator approval once."
!insertmacro MUI_FUNCTION_DESCRIPTION_BEGIN
  !insertmacro MUI_DESCRIPTION_TEXT ${SecMain} $(DESC_Main)
  !insertmacro MUI_DESCRIPTION_TEXT ${SecDesktop} $(DESC_Desktop)
  !insertmacro MUI_DESCRIPTION_TEXT ${SecStartup} $(DESC_Startup)
  !insertmacro MUI_DESCRIPTION_TEXT ${SecFirewall} $(DESC_Firewall)
!insertmacro MUI_FUNCTION_DESCRIPTION_END

; Returns the needle if the haystack contains it, or "" if not.
Function StrContains
  Exch $R1 ; needle
  Exch
  Exch $R2 ; haystack
  Push $R3
  Push $R4
  Push $R5
  StrLen $R3 $R1
  StrCpy $R4 0
  StrCpy $R5 ""
  loop:
    StrCpy $R0 $R2 $R3 $R4
    StrCmp $R0 "" done
    StrCmp $R0 $R1 found
    IntOp $R4 $R4 + 1
    Goto loop
  found:
    StrCpy $R5 $R1
  done:
  StrCpy $R1 $R5
  Pop $R5
  Pop $R4
  Pop $R3
  Pop $R2
  Exch $R1
FunctionEnd

Section "Uninstall"
  nsExec::Exec '"$INSTDIR\${EXE}" --stop'
  Pop $0
  Sleep 800
  nsExec::Exec '"$INSTDIR\runtime\node.exe" "$INSTDIR\app\server\prompter-server.js" --unregister'
  Pop $0
  ReadRegDWORD $1 HKCU "Software\Upstage Systems\Prompter" "FirewallRule"
  ${If} $1 == 1
    ExecShellWait "runas" "$SYSDIR\cmd.exe" '/c netsh advfirewall firewall delete rule name="${FWRULE}"' SW_HIDE
  ${EndIf}
  Delete "$DESKTOP\Start ${APP}.lnk"
  Delete "$DESKTOP\Stop ${APP}.lnk"
  RMDir /r "$SMPROGRAMS\${APP}"
  DeleteRegValue HKCU "${RUNKEY}" "${APP}"
  DeleteRegKey HKCU "${UNINST}"
  DeleteRegKey HKCU "Software\Upstage Systems\Prompter"
  DeleteRegKey /ifempty HKCU "Software\Upstage Systems"
  RMDir /r "$INSTDIR\app"
  RMDir /r "$INSTDIR\runtime"
  Delete "$INSTDIR\${EXE}"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
SectionEnd

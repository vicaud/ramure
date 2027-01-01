Unicode true
!include MUI2.nsh
Name "Mapi"
OutFile "Mapi-Installation.exe"
InstallDir "$LOCALAPPDATA\Programs\Ramure"
RequestExecutionLevel user
SetCompressor /SOLID lzma
BrandingText " "
!define MUI_ICON icon.ico
!define MUI_UNICON icon.ico
!define MUI_FINISHPAGE_RUN "$INSTDIR\Ramure.exe"
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE English
!insertmacro MUI_LANGUAGE French
LangString FERMER ${LANG_ENGLISH} "Close Mapi before continuing."
LangString FERMER ${LANG_FRENCH} "Ferme Mapi avant de continuer."
!define K "Software\Microsoft\Windows\CurrentVersion\Uninstall\Ramure"
Function .onInit
 retry:
 IfFileExists "$INSTDIR\Ramure.exe" 0 ok
 ClearErrors
 FileOpen $0 "$INSTDIR\Ramure.exe" a
 IfErrors 0 free
 MessageBox MB_RETRYCANCEL $(FERMER) IDRETRY retry
 Abort
 free:
 FileClose $0
 ok:
FunctionEnd
Section
 SetOutPath $INSTDIR
 File /r "out/Ramure-win32-x64/*"
 WriteUninstaller "$INSTDIR\Desinstaller.exe"
 Delete "$SMPROGRAMS\Ramure.lnk"
 Delete "$DESKTOP\Ramure.lnk"
 CreateShortcut "$SMPROGRAMS\Mapi.lnk" "$INSTDIR\Ramure.exe"
 CreateShortcut "$DESKTOP\Mapi.lnk" "$INSTDIR\Ramure.exe"
 WriteRegStr HKCU "${K}" DisplayName Mapi
 WriteRegStr HKCU "${K}" DisplayVersion 3.2.1
 WriteRegStr HKCU "${K}" DisplayIcon "$INSTDIR\Ramure.exe"
 WriteRegStr HKCU "${K}" UninstallString '"$INSTDIR\Desinstaller.exe"'
SectionEnd
Section Uninstall
 IfFileExists "$INSTDIR\Ramure.exe" 0 +2
 RMDir /r "$INSTDIR"
 Delete "$SMPROGRAMS\Mapi.lnk"
 Delete "$DESKTOP\Mapi.lnk"
 DeleteRegKey HKCU "${K}"
SectionEnd

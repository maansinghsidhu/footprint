@echo off
rem Start the Firebase emulators.
rem
rem The emulators need Java 21 or newer, and this machine has a Java 17
rem on the PATH first, so the path is put right here rather than leaving it
rem to be found by accident.
set JAVA_HOME=D:\Java\jdk21
set PATH=%JAVA_HOME%\bin;%PATH%

if "%GOOGLE_APPLICATION_CREDENTIALS%"=="" (
  set GOOGLE_APPLICATION_CREDENTIALS=C:\Users\maani\Downloads\maani-apps-firebase-adminsdk-fbsvc.json
)

call npx firebase emulators:start --only auth,firestore,hosting --project maani-apps

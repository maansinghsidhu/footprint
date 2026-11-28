@echo off
rem Build the Android app.
rem
rem The build needs Java 21 and the Android SDK, and this machine has a
rem Java 17 first on the path, so the right one is put in front before the
rem build starts.
set JAVA_HOME=D:\Java\jdk21
set ANDROID_HOME=D:\Android\Sdk
set ANDROID_SDK_ROOT=D:\Android\Sdk
set GRADLE_USER_HOME=D:\gradle-cache
set PATH=%JAVA_HOME%\bin;%PATH%

cd /d %~dp0..\android
call gradlew.bat %* --no-daemon --console=plain
echo EXITCODE=%ERRORLEVEL%

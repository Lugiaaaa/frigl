; Inno Setup script for packaging FRIGL on a Windows build machine.
; Requires a pre-built companion binary or Node runtime and FRIGL.rbxmx plugin.

[Setup]
AppName=FRIGL
AppVersion=0.1.0-dev
DefaultDirName={localappdata}\FRIGL
DefaultGroupName=FRIGL
OutputBaseFilename=FRIGL-Setup-dev
Compression=lzma2
SolidCompression=yes
PrivilegesRequired=lowest

[Files]
Source: "..\companion\*"; DestDir: "{app}\companion"; Flags: recursesubdirs ignoreversion
Source: "..\shared\*"; DestDir: "{app}\shared"; Flags: recursesubdirs ignoreversion
Source: "..\roblox-plugin\*"; DestDir: "{app}\roblox-plugin"; Flags: recursesubdirs ignoreversion

[Icons]
Name: "{group}\FRIGL Companion"; Filename: "{app}\companion\dist\index.js"

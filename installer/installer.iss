; 奶龙国奶蛙市第一人民医院 · 心理测评 —— 安装包脚本
; 编译：ISCC.exe installer.iss

[Setup]
AppId={{7C4B1E62-9D35-4F18-8A27-3E5B90C1D64A}
AppName=奶龙国奶蛙市第一人民医院
AppVerName=奶龙国奶蛙市第一人民医院 · 心理测评
AppVersion=2.4.2
AppPublisher=奶龙国奶蛙市第一人民医院
AppPublisherURL=http://127.0.0.1:5080/hospital
DefaultDirName={code:GetDefaultDir}
DefaultGroupName=奶龙国奶蛙市第一人民医院
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
OutputDir=D:\EMR\installer
OutputBaseFilename=NailongGuoEMR_2.4.2_setup
SetupIconFile=D:\EMR\app-shell\app.ico
UninstallDisplayIcon={app}\NailongguoHospital.exe
UninstallDisplayName=奶龙国奶蛙市第一人民医院 · 心理测评
Compression=lzma2/normal
SolidCompression=yes
WizardStyle=modern
WizardSmallImageFile=D:\EMR\installer\wizard-small.png
UsePreviousAppDir=no
AppMutex=Global\EMR_PsychAssistant_Launcher
CloseApplications=yes
RestartApplications=no
AllowNoIcons=yes
MinVersion=6.1

[Languages]
Name: "chinesesimplified"; MessagesFile: "ChineseSimplified.isl"

[Messages]
SetupAppTitle=安装
SetupWindowTitle=安装 - %1
UninstallAppTitle=卸载
UninstallAppFullTitle=%1 卸载
WelcomeLabel1=欢迎使用 [name] 安装向导
WelcomeLabel2=现在将安装 [name/ver] 到您的电脑中。%n%n推荐您在继续安装前关闭所有其它应用程序。
SelectDirDesc=您想将 [name] 安装在哪里？
SelectDirLabel3=安装程序将安装 [name] 到下列文件夹中。
SelectDirBrowseLabel=点击“下一步”继续。如果您想选择其它文件夹，点击“浏览”。
DiskSpaceGBLabel=至少需要有 [gb] GB 的可用磁盘空间。
DiskSpaceMBLabel=至少需要有 [mb] MB 的可用磁盘空间。
WizardReady=准备安装
ReadyLabel1=安装程序现在准备开始安装 [name] 到您的电脑中。
ReadyLabel2a=点击“安装”继续此安装程序。如果您想要回顾或修改设置，请点击“上一步”。
ReadyMemoDir=目标位置：
ReadyMemoGroup=开始菜单文件夹：
ReadyMemoTasks=附加任务：
WizardInstalling=正在安装
InstallingLabel=安装程序正在安装 [name] 到您的电脑中，请稍等。文件较多，需要几分钟。
FinishedHeadingLabel=[name] 安装完成
FinishedLabelNoIcons=安装程序已在您的电脑中安装了 [name]。
FinishedLabel=安装程序已在您的电脑中安装了 [name]。此应用程序可以通过安装的快捷方式运行。
ClickFinish=点击“完成”退出安装程序。
StatusExtractFiles=正在解压缩文件...
StatusCreateDirs=正在创建目录...
StatusCreateIcons=正在创建快捷方式...
StatusSavingUninstall=正在保存卸载信息...
StatusRunProgram=正在完成安装...
ButtonBack=< 上一步(&B)
ButtonNext=下一步(&N) >
ButtonInstall=安装(&I)
ButtonCancel=取消
ButtonFinish=完成(&F)
ButtonBrowse=浏览(&B)...
ConfirmUninstall=您确认想要完全删除 %1 及它的所有组件吗？
UninstalledAll=%1 已顺利地从您的电脑中删除。
UninstalledMost=%1 卸载完成。%n%n有一些内容无法被删除。您可以手动删除它们。
ErrorCreatingDir=安装程序不能创建目录“%1”。
SetupAppRunningError=安装程序发现 %1 当前正在运行。%n%n请先在托盘图标右键选择“停止服务并退出”，然后点击“确定”继续，或按“取消”退出。
SetupAlreadyRunning=安装程序正在运行。
UninstallAppRunningError=卸载程序发现 %1 当前正在运行。%n%n请先在托盘图标右键选择“停止服务并退出”，然后点击“确定”继续，或按“取消”退出。

[Tasks]
Name: "desktopicon"; Description: "创建桌面快捷方式"; GroupDescription: "附加任务："; Flags: checkedonce

[Dirs]
Name: "{app}\data\local-api"
Name: "{app}\data\docs"
Name: "{app}\data\患者病历文书数据库"
Name: "{app}\data\sync"
Name: "{app}\logs"

[Files]
Source: "D:\EMR\NailongguoHospital.exe"; DestDir: "{app}"; Flags: ignoreversion
; 原生窗口（WebView2）：窗口内无浏览器工具栏与下载管理器
Source: "D:\EMR\viewer.exe"; DestDir: "{app}"; DestName: "viewer.exe"; Flags: ignoreversion
Source: "D:\EMR\Microsoft.Web.WebView2.Core.dll"; DestDir: "{app}"; Flags: ignoreversion
Source: "D:\EMR\Microsoft.Web.WebView2.WinForms.dll"; DestDir: "{app}"; Flags: ignoreversion
Source: "D:\EMR\WebView2Loader.dll"; DestDir: "{app}"; Flags: ignoreversion
Source: "D:\EMR\app.ico"; DestDir: "{app}"; Flags: ignoreversion
Source: "D:\EMR\node\node.exe"; DestDir: "{app}\node"; Flags: ignoreversion
Source: "D:\EMR\app-shell\server.js"; DestDir: "{app}\app-shell"; Flags: ignoreversion
Source: "D:\EMR\app-shell\app.ico"; DestDir: "{app}\app-shell"; Flags: ignoreversion
Source: "D:\EMR\app-shell\说明.md"; DestDir: "{app}\app-shell"; Flags: ignoreversion
Source: "D:\EMR\app-shell\GitHub自动更新说明.md"; DestDir: "{app}\app-shell"; Flags: ignoreversion
; 强制自动更新四件套：版本号、更新配置、登录后守卫脚本、静默更新执行脚本
Source: "D:\EMR\app-shell\version.txt"; DestDir: "{app}\app-shell"; Flags: ignoreversion
Source: "D:\EMR\app-shell\update.json"; DestDir: "{app}\app-shell"; Flags: ignoreversion
Source: "D:\EMR\app-shell\github-token.txt"; DestDir: "{app}\app-shell"; Flags: ignoreversion
Source: "D:\EMR\app-shell\windows-roots.pem"; DestDir: "{app}\app-shell"; Flags: ignoreversion
Source: "D:\EMR\app-shell\update-guard.js"; DestDir: "{app}\app-shell"; Flags: ignoreversion
Source: "D:\EMR\app-shell\apply-update.cmd"; DestDir: "{app}\app-shell"; Flags: ignoreversion
; 更新装完后的「重启程序」按钮脚本
Source: "D:\EMR\app-shell\restart-app.cmd"; DestDir: "{app}\app-shell"; Flags: ignoreversion
; 更新统一走 GitHub Release，旧内网更新服务已移除
Source: "D:\EMR\app-shell\web\*"; DestDir: "{app}\app-shell\web"; Flags: ignoreversion recursesubdirs createallsubdirs
Source: "D:\EMR\local-api\*"; DestDir: "{app}\local-api"; Excludes: "*.log,*.bak*,node_modules\*,server.src.js,sync.js,*.map,fix-*.js,gen-*.js,merge-*.js,migrate-*.js,push-*.js,sanitize-*.js,seed-*.js,build-email-seed.js,clean-test-patients.js"; Flags: ignoreversion recursesubdirs createallsubdirs
; 旧 HM 编辑器已下线（2026-12-13 删除，备份在 D:\EMR\_archive），不再随包分发
Source: "D:\EMR\data\signatures\*"; DestDir: "{app}\data\signatures"; Flags: onlyifdoesntexist recursesubdirs createallsubdirs
; 人员花名册与字典类基础数据：新机器上要有工号才能登录，因此随包带一份
; 注意：只在目标机没有该文件时写入，升级时绝不覆盖各机器已有的花名册/签名/字典/设置
Source: "D:\EMR\data\local-api\his_doctors.json"; DestDir: "{app}\data\local-api"; Flags: onlyifdoesntexist
Source: "D:\EMR\data\local-api\his_nurses.json"; DestDir: "{app}\data\local-api"; Flags: onlyifdoesntexist
Source: "D:\EMR\data\local-api\his_departments.json"; DestDir: "{app}\data\local-api"; Flags: onlyifdoesntexist
Source: "D:\EMR\data\local-api\his_signatures.json"; DestDir: "{app}\data\local-api"; Flags: onlyifdoesntexist
Source: "D:\EMR\data\local-api\his_hospital_certificates.json"; DestDir: "{app}\data\local-api"; Flags: onlyifdoesntexist
Source: "D:\EMR\data\local-api\dict_icd.json"; DestDir: "{app}\data\local-api"; Flags: onlyifdoesntexist
Source: "D:\EMR\data\local-api\pcas-code.json"; DestDir: "{app}\data\local-api"; Flags: onlyifdoesntexist
Source: "D:\EMR\data\local-api\surgery_catalog.json"; DestDir: "{app}\data\local-api"; Flags: onlyifdoesntexist
Source: "D:\EMR\data\local-api\pharmacy_drugs.json"; DestDir: "{app}\data\local-api"; Flags: onlyifdoesntexist
Source: "D:\EMR\data\local-api\settings.json"; DestDir: "{app}\data\local-api"; Flags: onlyifdoesntexist

; 临床业务数据不随包发布：新机器从云端同步，避免把开发机测试患者带入安装包
Source: "D:\EMR\data\local-api\admin_assessment_codes.json"; DestDir: "{app}\data\local-api"; Flags: onlyifdoesntexist
Source: "D:\EMR\data\local-api\emr_templates.json"; DestDir: "{app}\data\local-api"; Flags: onlyifdoesntexist
Source: "D:\EMR\data\local-api\clinic_custom_diagnoses.json"; DestDir: "{app}\data\local-api"; Flags: onlyifdoesntexist
Source: "D:\EMR\data\local-api\assessment_scales.json"; DestDir: "{app}\data\local-api"; Flags: onlyifdoesntexist
Source: "D:\EMR\data\local-api\admin_assessment-codes.json"; DestDir: "{app}\data\local-api"; Flags: onlyifdoesntexist
Source: "D:\EMR\data\local-api\sync_icd-online.json"; DestDir: "{app}\data\local-api"; Flags: onlyifdoesntexist
Source: "D:\EMR\data\local-api\email.json"; DestDir: "{app}\data\local-api"; Flags: onlyifdoesntexist
Source: "D:\EMR\data\local-api\ai_search.json"; DestDir: "{app}\data\local-api"; Flags: onlyifdoesntexist
[Icons]
Name: "{group}\奶龙国奶蛙市第一人民医院"; Filename: "{app}\NailongguoHospital.exe"; WorkingDir: "{app}"
Name: "{group}\使用说明"; Filename: "{app}\app-shell\说明.md"
Name: "{group}\卸载 奶龙国奶蛙市第一人民医院"; Filename: "{uninstallexe}"
Name: "{autodesktop}\奶龙国奶蛙市第一人民医院"; Filename: "{app}\NailongguoHospital.exe"; WorkingDir: "{app}"; Tasks: desktopicon

[Run]
Filename: "{app}\NailongguoHospital.exe"; WorkingDir: "{app}"; Description: "立即打开 奶龙国奶蛙市第一人民医院"; Flags: nowait postinstall

[UninstallDelete]
Type: filesandordirs; Name: "{app}\logs"

[Code]
function GetDefaultDir(Param: String): String;
begin
  if FileExists('D:\Nailongguo First People''s Hospital System\NailongguoHospital.exe') then
    Result := 'D:\Nailongguo First People''s Hospital System'
  else
    Result := ExpandConstant('{localappdata}\奶龙国奶蛙市第一人民医院');
end;
